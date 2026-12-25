"""
Telnyx speech: streaming ASR and TTS over WebSockets, one ``TELNYX_API_KEY``.

Reference:
  https://developers.telnyx.com/docs/voice/stt/websocket-streaming
  https://developers.telnyx.com/docs/voice/stt/websocket-streaming/parameters
  https://developers.telnyx.com/docs/voice/tts/websocket-streaming
  https://developers.telnyx.com/docs/voice/tts/providers/telnyx/qwen3

ASR uses the Deepgram engine on the Telnyx endpoint (``nova-3``, ``zh``): raw
PCM16 goes up as binary frames; interim and final transcripts come back with a
confidence score. ``speech_final`` (after ``endpointing`` ms of silence) or
``utterance_end`` is the server-side endpoint. A turn committed by the
"说完了" button sends ``Finalize`` and keeps the connection; ``KeepAlive``
covers the stretches without audio.

TTS: one connection per sentence, ``audio_format=linear16``. The voice must be
one that returns raw PCM (the default does; KokoroTTS voices return MP3). A
generator closed early (barge-in) closes its connection. There is no speed
control for the default voice, so elder mode does not slow it down.
Qwen3TTS voices reject sample rates above 24000, so those are refused up front.

Keys, audio and transcripts are never logged.
"""
from __future__ import annotations

import asyncio
import base64
import json
import time
from typing import Any, AsyncIterator
from urllib.parse import urlencode

import websockets
from websockets.exceptions import ConnectionClosed

from voice.asr import AsrCapabilities, AsrEvent, SpeechProviderError
from voice.providers import SpeechConfigurationError
from voice.providers.volcengine import RECV_TIMEOUT, Connect, _connect
from voice.tts import TtsCapabilities

_CLOSED = object()


def _headers(settings: Any) -> dict[str, str]:
    return {"Authorization": f"Bearer {settings.api_key}"}


def _url(endpoint: str, params: dict[str, Any]) -> str:
    return f"{endpoint}{'&' if '?' in endpoint else '?'}{urlencode(params)}"


# ─── ASR ──────────────────────────────────────────────────────────────────────

class TelnyxAsrStream:
    KEEPALIVE_AFTER = 5.0         # seconds without audio before a KeepAlive
    FLUSH_TIMEOUT = 1.2           # inside the gateway's own flush budget

    def __init__(self, ws: Any) -> None:
        self._ws = ws
        self._queue: asyncio.Queue = asyncio.Queue()
        self._flush_future: asyncio.Future | None = None
        self._utterance_open = False   # speech started, no endpoint yet
        self._interim = False          # text heard but not yet final
        self._delivered = False        # at least one final went out
        self._sent_audio = False
        self._closed = False
        self._last_sent = time.monotonic()
        self._reader = asyncio.create_task(self._read())
        self._keepalive = asyncio.create_task(self._keep_alive())

    async def _send(self, message: bytes | str) -> None:
        try:
            await self._ws.send(message)
        except ConnectionClosed as exc:
            raise SpeechProviderError("ASR connection closed") from exc
        self._last_sent = time.monotonic()

    async def send_audio(self, pcm: bytes) -> None:
        if self._closed or not pcm:
            return
        await self._send(pcm)
        self._sent_audio = True

    async def _keep_alive(self) -> None:
        while not self._closed:
            await asyncio.sleep(1.0)
            if time.monotonic() - self._last_sent < self.KEEPALIVE_AFTER:
                continue
            try:
                await self._send(json.dumps({"type": "KeepAlive"}))
            except SpeechProviderError:
                return  # the reader reports the drop

    async def flush(self) -> AsrEvent | None:
        """Finalise what the server still holds; the session stays open."""
        if self._closed or not self._sent_audio or (self._delivered and not self._interim):
            return None
        self._flush_future = asyncio.get_running_loop().create_future()
        try:
            await self._send(json.dumps({"type": "Finalize"}))
            event = await asyncio.wait_for(self._flush_future, self.FLUSH_TIMEOUT)
        except (asyncio.TimeoutError, SpeechProviderError):
            event = None
        finally:
            self._flush_future = None
        self._utterance_open = self._interim = False
        return event

    def _endpoint(self) -> None:
        if self._utterance_open:
            self._utterance_open = False
            self._queue.put_nowait(AsrEvent("silence"))

    def _handle(self, frame: dict) -> None:
        flush = self._flush_future
        if frame.get("utterance_end"):
            if flush is None:
                self._endpoint()
            return
        text = str(frame.get("transcript") or "")
        confidence = frame.get("confidence")
        if frame.get("is_final"):
            self._interim = False
            event = AsrEvent("final", text, confidence) if text else None
            if event is not None:
                self._delivered = True
            if flush is not None and not flush.done():
                flush.set_result(event)
                return
            if event is not None:
                if not self._utterance_open:
                    self._utterance_open = True
                    self._queue.put_nowait(AsrEvent("speech_start"))
                self._queue.put_nowait(event)
            if frame.get("speech_final"):
                self._endpoint()
        elif text and flush is None:
            self._interim = True
            if not self._utterance_open:
                self._utterance_open = True
                self._queue.put_nowait(AsrEvent("speech_start"))
            self._queue.put_nowait(AsrEvent("partial", text))

    async def _read(self) -> None:
        try:
            async for message in self._ws:
                try:
                    frame = json.loads(message)
                except ValueError:
                    continue
                if not isinstance(frame, dict):
                    continue
                if frame.get("errors"):
                    break
                self._handle(frame)
        except ConnectionClosed:
            pass
        if self._flush_future is not None and not self._flush_future.done():
            self._flush_future.set_result(None)
        if not self._closed:
            self._queue.put_nowait(SpeechProviderError("ASR connection closed"))

    async def events(self) -> AsyncIterator[AsrEvent]:
        while True:
            item = await self._queue.get()
            if item is _CLOSED:
                return
            if isinstance(item, Exception):
                raise item
            yield item

    async def close(self) -> None:
        self._closed = True
        self._keepalive.cancel()
        self._reader.cancel()
        try:
            await self._ws.send(json.dumps({"type": "CloseStream"}))
            await self._ws.close()
        except Exception:
            pass
        self._queue.put_nowait(_CLOSED)


class TelnyxAsrProvider:
    name = "telnyx"
    mode = "stream"
    ENGINE = "Deepgram"
    LANGUAGE = "zh"

    def __init__(self, settings: Any, *, connect: Connect | None = None) -> None:
        self.settings = settings
        self.connect = connect or websockets.connect
        self.capabilities = AsrCapabilities(
            partials=True,
            endpoint_events=True,
            hotwords=False,
            confidence=True,
            silence_lag=settings.end_window_ms / 1000,
        )

    async def open_stream(self, *, sample_rate: int, hotwords: tuple[str, ...] = ()) -> TelnyxAsrStream:
        url = _url(self.settings.endpoint, {
            "transcription_engine": self.ENGINE,
            "model": self.settings.model,
            "language": self.LANGUAGE,
            "input_format": "linear16",
            "sample_rate": sample_rate,
            "interim_results": "true",
            "endpointing": self.settings.end_window_ms,
        })
        return TelnyxAsrStream(await _connect(self.connect, url, _headers(self.settings), "ASR"))


# ─── TTS ──────────────────────────────────────────────────────────────────────

class TelnyxTtsProvider:
    name = "telnyx"

    def __init__(self, settings: Any, *, connect: Connect | None = None) -> None:
        if settings.voice.startswith("Telnyx.Qwen3TTS.") and settings.sample_rate > 24_000:
            raise SpeechConfigurationError("Telnyx Qwen3TTS voices need TTS_SAMPLE_RATE of 24000 or lower")
        self.settings = settings
        self.connect = connect or websockets.connect
        self.capabilities = TtsCapabilities(
            speed_control=False, sentence_duration=False, sample_rate=settings.sample_rate
        )

    async def synthesize(self, text: str, *, speed: float = 1.0) -> AsyncIterator[bytes]:
        url = _url(self.settings.endpoint, {
            "voice": self.settings.voice,
            "audio_format": "linear16",
            "sample_rate": self.capabilities.sample_rate,
        })
        init: dict[str, Any] = {"text": " "}
        if self.settings.voice.startswith("Telnyx.Qwen3TTS."):
            init["voice_settings"] = {"language_boost": "Chinese"}
        ws = await _connect(self.connect, url, _headers(self.settings), "TTS")
        try:
            try:
                for message in (init, {"text": text}, {"text": ""}):
                    await ws.send(json.dumps(message))
                while True:
                    frame = json.loads(await asyncio.wait_for(ws.recv(), RECV_TIMEOUT))
                    if frame.get("error") or frame.get("errors"):
                        raise SpeechProviderError("TTS request rejected", error_class="fatal")
                    if frame.get("audio"):
                        yield base64.b64decode(frame["audio"])
                    if frame.get("isFinal"):
                        return
            except asyncio.TimeoutError as exc:
                raise SpeechProviderError("TTS response timeout") from exc
            except ConnectionClosed as exc:
                raise SpeechProviderError("TTS connection closed") from exc
        finally:
            try:
                await ws.close()
            except Exception:
                pass

    async def aclose(self) -> None:
        return None


def create_telnyx_asr(settings: Any) -> TelnyxAsrProvider:
    return TelnyxAsrProvider(settings)


def create_telnyx_tts(settings: Any) -> TelnyxTtsProvider:
    return TelnyxTtsProvider(settings)
