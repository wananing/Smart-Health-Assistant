"""Deterministic tests for the Telnyx speech adapter (voice/providers/telnyx.py)."""
import asyncio
import base64
import json
import unittest
from urllib.parse import parse_qs, urlsplit

from voice.asr import SpeechProviderError
from voice.providers import create_asr_provider, create_tts_provider, resolve_speech_settings
from voice.providers.telnyx import TelnyxAsrProvider, TelnyxTtsProvider

_EOF = object()


class FakeSocket:
    """Records what the adapter sends; replays the frames a test pushes."""

    def __init__(self, frames=()):
        self.sent = []
        self.closed = False
        self._inbox: asyncio.Queue = asyncio.Queue()
        self.on_send = None
        for frame in frames:
            self.push(frame)

    def push(self, frame):
        self._inbox.put_nowait(json.dumps(frame))

    def drop(self):
        self._inbox.put_nowait(_EOF)

    async def send(self, message):
        self.sent.append(message)
        if self.on_send:
            self.on_send(message)

    async def recv(self):
        return await self._inbox.get()

    def __aiter__(self):
        return self

    async def __anext__(self):
        item = await self._inbox.get()
        if item is _EOF:
            raise StopAsyncIteration
        return item

    async def close(self):
        self.closed = True


def _connector(socket, calls):
    async def connect(url, **kwargs):
        calls.append((url, kwargs))
        return socket

    return connect


def _settings(purpose, **env):
    env = {f"{purpose.upper()}_PROVIDER": "telnyx", "TELNYX_API_KEY": "secret-key", **env}
    return resolve_speech_settings(env, purpose=purpose)


def _result(text, *, final=False, speech_final=False, confidence=0.99):
    return {"transcript": text, "is_final": final, "speech_final": speech_final, "confidence": confidence}


class TelnyxSettingsTests(unittest.TestCase):
    def test_defaults_and_secret_stays_out_of_repr(self):
        asr = _settings("asr")
        self.assertEqual(asr.endpoint, "wss://api.telnyx.com/v2/speech-to-text/transcription")
        self.assertEqual(asr.model, "nova-3")
        self.assertNotIn("secret-key", repr(asr))
        tts = _settings("tts")
        self.assertEqual(tts.endpoint, "wss://api.telnyx.com/v2/text-to-speech/speech")
        self.assertEqual(tts.voice, "Telnyx.Qwen3TTS.Delta")
        self.assertEqual(_settings("tts", TELNYX_TTS_VOICE="v").voice, "v")
        self.assertIsInstance(create_asr_provider(asr), TelnyxAsrProvider)
        self.assertIsInstance(create_tts_provider(tts), TelnyxTtsProvider)

    def test_sample_rate_above_the_voice_limit_is_a_configuration_error(self):
        with self.assertRaisesRegex(ValueError, "TTS_SAMPLE_RATE"):
            create_tts_provider(_settings("tts", TTS_SAMPLE_RATE="48000"))
        other = _settings("tts", TTS_SAMPLE_RATE="48000", TELNYX_TTS_VOICE="other.voice")
        self.assertEqual(create_tts_provider(other).capabilities.sample_rate, 48_000)

    def test_volcengine_env_names_do_not_leak_into_telnyx(self):
        asr = _settings("asr", ASR_URL="wss://openspeech.bytedance.com/x", ASR_MODEL_NAME="bigmodel")
        self.assertEqual((asr.model, urlsplit(asr.endpoint).netloc), ("nova-3", "api.telnyx.com"))

    def test_missing_key_names_the_env_variable(self):
        with self.assertRaisesRegex(ValueError, "TELNYX_API_KEY"):
            resolve_speech_settings({"ASR_PROVIDER": "telnyx"}, purpose="asr")


class TelnyxAsrTests(unittest.IsolatedAsyncioTestCase):
    async def _open(self, **env):
        socket, calls = FakeSocket(), []
        provider = TelnyxAsrProvider(_settings("asr", **env), connect=_connector(socket, calls))
        stream = await provider.open_stream(sample_rate=16000)
        self.addAsyncCleanup(stream.close)
        return provider, stream, socket, calls

    async def _events(self, stream, count):
        source = stream.events()
        return [await asyncio.wait_for(anext(source), 1) for _ in range(count)]

    async def test_connect_url_auth_and_capabilities(self):
        provider, _, _, calls = await self._open(ASR_END_WINDOW_MS="800")
        url, kwargs = calls[0]
        query = {key: value[0] for key, value in parse_qs(urlsplit(url).query).items()}
        self.assertEqual(query, {
            "transcription_engine": "Deepgram", "model": "nova-3", "language": "zh",
            "input_format": "linear16", "sample_rate": "16000",
            "interim_results": "true", "endpointing": "800",
        })
        self.assertEqual(kwargs["additional_headers"], {"Authorization": "Bearer secret-key"})
        self.assertAlmostEqual(provider.capabilities.silence_lag, 0.8)
        self.assertTrue(provider.capabilities.partials and provider.capabilities.confidence)

    async def test_interim_final_and_endpoint_become_gateway_events(self):
        _, stream, socket, _ = await self._open()
        await stream.send_audio(b"\x00\x00" * 320)
        self.assertEqual(socket.sent, [b"\x00\x00" * 320])
        socket.push(_result("", confidence=0.0))
        socket.push(_result("头疼"))
        socket.push(_result("头疼三天了", final=True, speech_final=True))
        socket.push({"utterance_end": True, "transcript": "", "is_final": True})
        socket.push(_result("还有点恶心"))
        events = await self._events(stream, 6)
        self.assertEqual(
            [(e.kind, e.text) for e in events],
            [("speech_start", ""), ("partial", "头疼"), ("final", "头疼三天了"), ("silence", ""),
             ("speech_start", ""), ("partial", "还有点恶心")],
        )
        self.assertEqual(events[2].confidence, 0.99)

    async def test_utterance_end_is_an_endpoint_when_speech_final_never_came(self):
        _, stream, socket, _ = await self._open()
        socket.push(_result("头疼", final=True))
        socket.push({"utterance_end": True, "transcript": "", "is_final": True})
        events = await self._events(stream, 3)
        self.assertEqual([e.kind for e in events], ["speech_start", "final", "silence"])

    async def test_flush_finalizes_pending_speech(self):
        _, stream, socket, _ = await self._open()
        await stream.send_audio(b"\x00\x00")
        socket.push(_result("头疼"))
        await self._events(stream, 2)

        def answer(message):
            if isinstance(message, str) and "Finalize" in message:
                socket.push(_result("头疼三天了", final=True))

        socket.on_send = answer
        event = await stream.flush()
        self.assertEqual((event.kind, event.text), ("final", "头疼三天了"))
        self.assertIn(json.dumps({"type": "Finalize"}), socket.sent)
        # Nothing is left: the next commit does not wait for the server.
        socket.sent.clear()
        self.assertIsNone(await stream.flush())
        self.assertEqual(socket.sent, [])

    async def test_flush_without_audio_or_reply_returns_none(self):
        _, stream, _, _ = await self._open()
        self.assertIsNone(await stream.flush())
        await stream.send_audio(b"\x00\x00")
        stream.FLUSH_TIMEOUT = 0.01
        self.assertIsNone(await stream.flush())

    async def test_error_frame_and_drop_surface_as_provider_errors(self):
        for frame in ({"errors": [{"code": "10009"}]}, None):
            with self.subTest(frame=frame):
                _, stream, socket, _ = await self._open()
                socket.push(frame) if frame else socket.drop()
                with self.assertRaises(SpeechProviderError):
                    await self._events(stream, 1)

    async def test_close_ends_the_stream(self):
        _, stream, socket, _ = await self._open()
        await stream.close()
        self.assertEqual(socket.sent, [json.dumps({"type": "CloseStream"})])
        self.assertTrue(socket.closed)
        self.assertEqual([e async for e in stream.events()], [])

    async def test_keepalive_is_sent_while_no_audio_flows(self):
        _, stream, socket, _ = await self._open()
        stream.KEEPALIVE_AFTER = 0.0
        await asyncio.sleep(1.1)
        self.assertIn(json.dumps({"type": "KeepAlive"}), socket.sent)


class TelnyxTtsTests(unittest.IsolatedAsyncioTestCase):
    def _provider(self, frames, **env):
        socket, calls = FakeSocket(frames), []
        provider = TelnyxTtsProvider(_settings("tts", **env), connect=_connector(socket, calls))
        return provider, socket, calls

    async def test_sentence_frames_and_pcm_chunks(self):
        audio = base64.b64encode(b"\x01\x02").decode()
        provider, socket, calls = self._provider([
            {"audio": audio, "isFinal": False, "text": None},
            {"audio": None, "isFinal": False, "text": "您好。"},
            {"audio": None, "isFinal": True, "text": ""},
        ])
        chunks = [chunk async for chunk in provider.synthesize("您好。", speed=0.85)]
        self.assertEqual(chunks, [b"\x01\x02"])
        query = parse_qs(urlsplit(calls[0][0]).query)
        self.assertEqual(query["voice"], ["Telnyx.Qwen3TTS.Delta"])
        self.assertEqual(query["audio_format"], ["linear16"])
        self.assertEqual(query["sample_rate"], ["24000"])
        self.assertEqual([json.loads(message) for message in socket.sent], [
            {"text": " ", "voice_settings": {"language_boost": "Chinese"}},
            {"text": "您好。"},
            {"text": ""},
        ])
        self.assertTrue(socket.closed)
        self.assertFalse(provider.capabilities.speed_control)

    async def test_error_frame_is_fatal_and_closes(self):
        provider, socket, _ = self._provider([{"error": "Unknown error"}], TTS_VOICE="other.voice")
        with self.assertRaises(SpeechProviderError) as caught:
            async for _ in provider.synthesize("您好。"):
                pass
        self.assertEqual(caught.exception.error_class, "fatal")
        self.assertEqual(json.loads(socket.sent[0]), {"text": " "})
        self.assertTrue(socket.closed)

    async def test_barge_in_closes_the_connection(self):
        audio = base64.b64encode(b"\x01\x02").decode()
        provider, socket, _ = self._provider([{"audio": audio, "isFinal": False}])
        source = provider.synthesize("您好。")
        self.assertEqual(await anext(source), b"\x01\x02")
        await source.aclose()
        self.assertTrue(socket.closed)


if __name__ == "__main__":
    unittest.main()
