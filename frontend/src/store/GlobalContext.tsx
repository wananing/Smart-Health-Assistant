// @refresh reset
import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';
import type { ChatMode, ChatMessage, ChatCardPayload, ThreadId } from '../types';
import { USER_NAME } from '../data/mockData';
import { hasVoiceConsent, primeVoiceCall, releaseVoiceCall } from '../services/voiceService';
import { isDemoMode } from '../services/demoService';

/** What a finished voice call hands back to the text chat */
export interface VoiceCallRecord {
    /** Final captions and cards from the call, plus the summary card */
    messages: ChatMessage[];
    /** The call's server-side thread, kept so the user can continue in text */
    threadId: ThreadId | null;
    /** Mode to continue in (clinic, or the specialist a handoff went to) */
    mode: ChatMode;
}

// Per-mode config used to auto-generate Welcome and Exit cards
const MODE_CARD_CONFIG: Record<string, { title: string; description: string; exitTitle: string }> = {
    clinic: {
        title: '🩺 AI 辅助诊室已开启',
        description: '您好！我是您的专属线上医生助手。请告诉我您主要哪里不舒服？大概持续多久了？',
        exitTitle: '已结束本次问诊',
    },
    insurance: {
        title: '🏦 医保服务大厅已开启',
        description: '可以帮您查询医保余额、消费记录、缴费明细等，请问需要什么帮助？',
        exitTitle: '医保咨询已结束',
    },
    pharmacy: {
        title: '💊 药管家模式已开启',
        description: '您可以上传药盒图片，或直接告诉我药品名称，我来帮您查询药效、注意事项和附近药店。',
        exitTitle: '药管家服务已结束',
    },
    report: {
        title: '📋 报告解读模式已开启',
        description: '请发送您的检查报告图片，或直接描述检查指标数值，我来为您进行 AI 解读。',
        exitTitle: '报告解读已结束',
    },
};

interface GlobalState {
    isElderMode: boolean;
    setIsElderMode: (val: boolean | ((prev: boolean) => boolean)) => void;

    chatMode: ChatMode;
    setChatMode: (mode: ChatMode) => void;
    /** Enter a mode and inject a Welcome Card into the chat */
    enterChatMode: (mode: ChatMode) => void;
    /** Exit current mode and inject an Exit Card into the chat */
    exitChatMode: () => void;

    messages: ChatMessage[];
    setMessages: (msgs: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => void;

    /**
     * Server-side LangGraph conversation id. `null` until the backend issues one
     * through the `session` SSE event; once set, only the newest user message is
     * sent and the checkpointer supplies the history.
     */
    threadId: ThreadId | null;
    setThreadId: (id: ThreadId | null) => void;
    /** Drop the server-side conversation and start a brand new thread. */
    resetThread: () => void;

    isVoiceCallOpen: boolean;
    /**
     * Open the voice clinic call. Call it synchronously from a click handler:
     * once the user has consented it unlocks audio and requests the mic in the
     * same gesture, which mobile browsers require.
     */
    openVoiceCall: () => void;
    /** Close the call screen; with a record, merge the call into the chat. */
    closeVoiceCall: (record?: VoiceCallRecord) => void;
}

const GlobalContext = createContext<GlobalState | undefined>(undefined);

export const GlobalProvider = ({ children }: { children: ReactNode }) => {
    const [isElderMode, setIsElderMode] = useState(false);
    const [chatMode, setChatMode] = useState<ChatMode>('general');
    const chatModeRef = useRef<ChatMode>('general');

    const [messages, setMessages] = useState<ChatMessage[]>(() => [
        {
            id: 'msg-1',
            role: 'assistant',
            text: `你好，${USER_NAME}！我是大健康智能助手，愿你时刻好心情。今天有什么我可以帮你的吗？`,
            timestamp: Date.now()
        }
    ]);

    const [threadId, setThreadId] = useState<ThreadId | null>(null);

    const [isVoiceCallOpen, setIsVoiceCallOpen] = useState(false);

    const resetThread = useCallback(() => setThreadId(null), []);

    const openVoiceCall = useCallback(() => {
        // Without consent the call screen shows the notice first, and its
        // "agree" tap is the gesture that primes audio instead.
        if (!isDemoMode() && hasVoiceConsent()) primeVoiceCall();
        setIsVoiceCallOpen(true);
    }, []);

    const closeVoiceCall = useCallback((record?: VoiceCallRecord) => {
        releaseVoiceCall();
        setIsVoiceCallOpen(false);
        if (!record) return;
        if (record.messages.length > 0) {
            setMessages(prev => [...prev, ...record.messages]);
        }
        if (record.threadId) setThreadId(record.threadId);
        // Continue in the call's mode without a welcome card: the call transcript is the context.
        chatModeRef.current = record.mode;
        setChatMode(record.mode);
    }, []);

    const enterChatMode = useCallback((mode: ChatMode) => {
        if (mode === 'general' || mode === 'dashboard') {
            setChatMode(mode);
            chatModeRef.current = mode;
            return;
        }

        // Use ref to prevent duplicate triggers (Strict Mode safe)
        if (chatModeRef.current === mode) return;

        chatModeRef.current = mode;
        setChatMode(mode);

        const config = MODE_CARD_CONFIG[mode];
        if (config) {
            const welcomeCard: ChatCardPayload = {
                type: 'mode_welcome',
                mode,
                title: config.title,
                description: config.description,
            };

            setMessages(msgs => {
                const newMsgs = [...msgs];
                if (newMsgs.length > 0) {
                    const lastMsg = newMsgs[newMsgs.length - 1];
                    // If the last message is actively being generated by the assistant,
                    // attach the welcome card directly to it so it renders above the text bubble.
                    if (lastMsg.role === 'assistant' && lastMsg.isGenerating) {
                        return [
                            ...newMsgs.slice(0, -1),
                            {
                                ...lastMsg,
                                cards: [...(lastMsg.cards || []), welcomeCard]
                            }
                        ];
                    }
                }

                // Fallback: append as a separate message
                return [
                    ...newMsgs,
                    {
                        id: `system-welcome-${mode}-${Date.now()}`,
                        role: 'assistant',
                        text: '',
                        timestamp: Date.now(),
                        cards: [welcomeCard],
                    }
                ];
            });
        }
    }, []);

    const exitChatMode = useCallback(() => {
        const mode = chatModeRef.current;
        // Leaving a specialized mode ends the server-side conversation too, so
        // the next message starts a fresh checkpointer thread.
        setThreadId(null);
        if (mode === 'general' || mode === 'dashboard') return;

        chatModeRef.current = 'general';
        setChatMode('general');

        const config = MODE_CARD_CONFIG[mode];
        if (config) {
            const exitCard: ChatCardPayload = {
                type: 'mode_exit',
                mode,
                title: config.exitTitle,
            };

            setMessages(msgs => {
                const newMsgs = [...msgs];
                if (newMsgs.length > 0) {
                    const lastMsg = newMsgs[newMsgs.length - 1];
                    // If the last message is actively being generated by the assistant,
                    // attach the exit card directly to it.
                    if (lastMsg.role === 'assistant' && lastMsg.isGenerating) {
                        return [
                            ...newMsgs.slice(0, -1),
                            {
                                ...lastMsg,
                                cards: [...(lastMsg.cards || []), exitCard]
                            }
                        ];
                    }
                }

                // Fallback: append as a separate message
                return [
                    ...newMsgs,
                    {
                        id: `system-exit-${mode}-${Date.now()}`,
                        role: 'assistant',
                        text: '',
                        timestamp: Date.now(),
                        cards: [exitCard]
                    }
                ];
            });
        }
    }, []);

    return (
        <GlobalContext.Provider value={{
            isElderMode, setIsElderMode,
            chatMode, setChatMode, enterChatMode, exitChatMode,
            messages, setMessages,
            threadId, setThreadId, resetThread,
            isVoiceCallOpen, openVoiceCall, closeVoiceCall
        }}>
            {children}
        </GlobalContext.Provider>
    );
};

// The hook lives beside its provider on purpose; every consumer imports both from here.
// eslint-disable-next-line react-refresh/only-export-components
export const useGlobalStore = () => {
    const context = useContext(GlobalContext);
    if (context === undefined) {
        throw new Error('useGlobalStore must be used within a GlobalProvider');
    }
    return context;
};
