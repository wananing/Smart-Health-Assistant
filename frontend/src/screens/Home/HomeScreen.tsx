import { ChevronRight, Flame, Moon, Phone, Sparkles } from 'lucide-react';
import { useGlobalStore } from '../../store/GlobalContext';
import GlobalChatView from '../../components/chat/GlobalChatView';
import ChatModeHeader from '../../components/chat/ChatModeHeader';
import SuggestionScroller from '../../components/chat/SuggestionScroller';
import { isDemoMode } from '../../services/demoService';

const STEP_GOAL_PERCENT = 85;
const RING_CIRCUMFERENCE = 2 * Math.PI * 16;

const HomeScreen = () => {
    const { isElderMode, setIsElderMode, chatMode, setChatMode, messages, openVoiceCall } = useGlobalStore();
    const isIdle = messages.length <= 1 && chatMode === 'general';
    const demoActive = isDemoMode();

    const sendStarter = (text: string) => {
        window.dispatchEvent(new CustomEvent('chat:send', { detail: text }));
    };

    return (
        <div className="flex flex-col h-full overflow-hidden relative font-cn bg-sanctuary">
            {/* Header: tactile celadon seal mark, live status, and elder-mode switch */}
            <header className="shrink-0 z-20 flex items-center justify-between gap-3 px-5 pt-[max(env(safe-area-inset-top),0.875rem)] pb-3 bg-ink-50/75 backdrop-blur-md border-b border-ink-200/60">
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        className={`relative rounded-control bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-white font-display font-semibold shadow-raised ring-1 ring-inset ring-white/25 shrink-0 ${isElderMode ? 'w-12 h-12 text-headline' : 'w-10 h-10 text-title'}`}
                        aria-hidden="true"
                    >
                        健
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success-500 ring-2 ring-ink-50" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <h1 className={`font-display font-semibold tracking-tight text-ink-900 truncate ${isElderMode ? 'text-title' : 'text-callout'}`}>
                                大健康 AI 助手
                            </h1>
                            {demoActive && (
                                <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-caption font-semibold text-brand-800 ring-1 ring-inset ring-brand-200">
                                    演示
                                </span>
                            )}
                        </div>
                        <p className={`flex items-center gap-1.5 whitespace-nowrap text-ink-600 ${isElderMode ? 'text-body' : 'text-caption'}`}>
                            <span className="truncate">在线 · 全科健康伴侣</span>
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setIsElderMode(!isElderMode)}
                    role="switch"
                    aria-checked={isElderMode}
                    className={`shrink-0 flex items-center gap-2 rounded-full pl-3.5 pr-1.5 font-semibold shadow-raised ring-1 ring-inset active:scale-[0.98] transition duration-fast ${isElderMode
                        ? 'h-11 text-callout bg-brand-50 text-brand-900 ring-brand-200'
                        : 'h-9 text-body bg-white/95 text-ink-800 ring-ink-200/90 hover:ring-brand-200'}`}
                >
                    长辈模式
                    <span className={`relative rounded-full transition-colors duration-base ${isElderMode ? 'w-11 h-6 bg-brand-700' : 'w-9 h-5 bg-ink-300'}`}>
                        <span className={`absolute top-0.5 left-0.5 rounded-full bg-white shadow-raised transition-transform duration-base ${isElderMode ? 'w-5 h-5 translate-x-5' : 'w-4 h-4'}`} />
                    </span>
                </button>
            </header>

            {/* Active specialist mode banner stays pinned right below header */}
            <ChatModeHeader />

            {/* Unified scrollable feed: hero banners scroll naturally with chat, preventing viewport crush in elder mode */}
            <div className={`flex-1 overflow-y-auto overscroll-contain min-h-0 ${isElderMode ? 'pb-40' : 'pb-36'}`}>
                {/* Elder mode: prominent voice clinic callout */}
                {isElderMode && (
                    <div className="px-4 pt-3.5 pb-1">
                        <button
                            onClick={openVoiceCall}
                            className="relative overflow-hidden w-full flex items-center gap-4 px-5 py-4 rounded-card bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 text-left text-white shadow-floating ring-1 ring-inset ring-white/20 active:scale-[0.98] transition duration-fast"
                        >
                            <span className="pointer-events-none absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" aria-hidden="true" />
                            <span className="relative w-14 h-14 rounded-full bg-white/15 ring-1 ring-inset ring-white/30 flex items-center justify-center shrink-0">
                                <span className="absolute inset-0 rounded-full bg-white/20 animate-breathe motion-reduce:animate-none" />
                                <Phone size={26} fill="currentColor" strokeWidth={0} className="relative" />
                            </span>
                            <span className="relative flex-1 min-w-0">
                                <span className="block font-display font-semibold text-headline">语音问诊</span>
                                <span className="block text-brand-50 text-callout mt-0.5">像打电话一样说症状，随时开口</span>
                            </span>
                            <ChevronRight size={24} className="relative shrink-0 text-brand-100" />
                        </button>
                    </div>
                )}

                {/* Today's health summary card, shown before the conversation unfolds */}
                {isIdle && (
                    <div className="px-4 pt-3.5 pb-2 animate-rise motion-reduce:animate-none">
                        <button
                            onClick={() => setChatMode('dashboard')}
                            className="group relative overflow-hidden w-full text-left rounded-card surface-card ring-1 ring-inset ring-ink-200/80 hover:ring-brand-200 p-4 active:scale-[0.99] transition duration-base"
                        >
                            <div
                                className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-gradient-to-br from-brand-100/70 to-transparent"
                                aria-hidden="true"
                            />
                            <div className={`relative flex items-center justify-between text-ink-600 ${isElderMode ? 'text-callout' : 'text-caption'}`}>
                                <span className="inline-flex items-center gap-1.5 font-semibold text-brand-800">
                                    <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                                    今日健康概览
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-ink-500 group-hover:text-brand-700 transition-colors duration-fast">
                                    查看详情
                                    <ChevronRight size={15} className="transition-transform duration-fast group-hover:translate-x-0.5" />
                                </span>
                            </div>

                            <div className="relative mt-2.5 flex items-center gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-baseline gap-1.5">
                                        <span className={`font-semibold tracking-tight text-ink-900 tabular-nums ${isElderMode ? 'text-display' : 'text-display'}`}>
                                            8,542
                                        </span>
                                        <span className={`text-ink-600 ${isElderMode ? 'text-callout' : 'text-body'}`}>步 · 活力良好</span>
                                    </div>
                                    <div className="mt-2.5 flex flex-wrap gap-2">
                                        <span className={`inline-flex items-center gap-1.5 rounded-full bg-warning-50/90 px-2.5 py-0.5 text-ink-800 ring-1 ring-inset ring-warning-200/70 whitespace-nowrap ${isElderMode ? 'text-body' : 'text-caption'}`}>
                                            <Flame size={13} className="text-warning-600 shrink-0" />
                                            <span className="tabular-nums">320 千卡</span>
                                        </span>
                                        <span className={`inline-flex items-center gap-1.5 rounded-full bg-info-50/90 px-2.5 py-0.5 text-ink-800 ring-1 ring-inset ring-info-200/70 whitespace-nowrap ${isElderMode ? 'text-body' : 'text-caption'}`}>
                                            <Moon size={13} className="text-info-600 shrink-0" />
                                            <span className="tabular-nums">睡眠 7.5 小时</span>
                                        </span>
                                    </div>
                                </div>

                                <div className="relative w-16 h-16 shrink-0" aria-label={`今日步数目标完成 ${STEP_GOAL_PERCENT}%`}>
                                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                                        <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.2" className="stroke-brand-100" />
                                        <circle
                                            cx="18"
                                            cy="18"
                                            r="15.5"
                                            fill="none"
                                            strokeWidth="3.2"
                                            strokeLinecap="round"
                                            className="stroke-brand-600"
                                            strokeDasharray={`${(STEP_GOAL_PERCENT / 100) * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                                        <span className="text-body font-semibold text-brand-800 tabular-nums">{STEP_GOAL_PERCENT}%</span>
                                    </div>
                                </div>
                            </div>
                        </button>
                    </div>
                )}

                {isIdle && (
                    <div className="pt-1.5 pb-1">
                        <p className={`px-5 pb-1.5 flex items-center gap-1.5 text-ink-600 ${isElderMode ? 'text-body' : 'text-caption'}`}>
                            <Sparkles size={13} className="text-brand-600 shrink-0" />
                            <span>可以这样问我</span>
                        </p>
                        <SuggestionScroller onSend={sendStarter} />
                    </div>
                )}

                {/* Chat history */}
                <GlobalChatView />
            </div>
        </div>
    );
};

export default HomeScreen;
