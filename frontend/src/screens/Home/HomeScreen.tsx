import { ChevronRight, Flame, Heart, Moon, Phone, Sparkles } from 'lucide-react';
import { useGlobalStore } from '../../store/GlobalContext';
import GlobalChatView from '../../components/chat/GlobalChatView';
import ChatModeHeader from '../../components/chat/ChatModeHeader';
import SuggestionScroller from '../../components/chat/SuggestionScroller';
import { isDemoMode } from '../../services/demoService';
import brandAvatar from '../../assets/icons/brand-avatar.webp';
import clinic3dIcon from '../../assets/icons/clinic-3d.webp';
import insurance3dIcon from '../../assets/icons/insurance-3d.webp';
import report3dIcon from '../../assets/icons/report-3d.webp';
import pharmacy3dIcon from '../../assets/icons/pharmacy-3d.webp';

const STEP_GOAL_PERCENT = 85;
const RING_CIRCUMFERENCE = 2 * Math.PI * 15.5;
const WEEKLY_STEP_BARS = [62, 88, 74, 100, 91, 68, 85];

const HomeScreen = () => {
    const { isElderMode, setIsElderMode, chatMode, setChatMode, enterChatMode, messages, openVoiceCall } = useGlobalStore();
    const isIdle = messages.length <= 1 && chatMode === 'general';
    const demoActive = isDemoMode();

    const sendStarter = (text: string) => {
        window.dispatchEvent(new CustomEvent('chat:send', { detail: text }));
    };

    const quickServices = [
        {
            id: 'bento-clinic',
            title: '症状预问诊',
            subtitle: '智能分诊科室',
            icon: clinic3dIcon,
            onClick: () => enterChatMode('clinic'),
        },
        {
            id: 'bento-insurance',
            title: '医保电子凭证',
            subtitle: '余额与刷码明细',
            icon: insurance3dIcon,
            onClick: () => sendStarter('帮我查一下医保余额'),
        },
        {
            id: 'bento-report',
            title: '化验单解读',
            subtitle: '异常指标分析',
            icon: report3dIcon,
            onClick: () => sendStarter('帮我解读血常规与血糖指标'),
        },
        {
            id: 'bento-pharmacy',
            title: '安全用药查询',
            subtitle: '用法与附近药房',
            icon: pharmacy3dIcon,
            onClick: () => sendStarter('布洛芬缓释胶囊怎么吃'),
        },
    ];

    return (
        <div className="flex flex-col h-full overflow-hidden relative font-cn bg-sanctuary">
            {/* Header: bespoke 3D emerald emblem, live status, and elder-mode switch */}
            <header className="shrink-0 z-20 flex items-center justify-between gap-3 px-4 pt-[max(env(safe-area-inset-top),0.875rem)] pb-3 surface-glass border-b border-ink-200/60">
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        className={`relative shrink-0 ${isElderMode ? 'w-12 h-12' : 'w-10 h-10'}`}
                        aria-hidden="true"
                    >
                        <img
                            src={brandAvatar}
                            alt=""
                            className="w-full h-full rounded-control object-cover shadow-raised ring-1 ring-ink-900/10 select-none"
                        />
                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success-500 ring-2 ring-white" />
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
                        <p className={`flex items-center gap-1.5 whitespace-nowrap text-ink-500 ${isElderMode ? 'text-body' : 'text-caption'}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" aria-hidden="true" />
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

            {/* Unified scrollable feed: hero cards scroll naturally with chat */}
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
                            className="group relative overflow-hidden w-full text-left rounded-card surface-card ring-1 ring-inset ring-ink-200/75 hover:ring-brand-300/80 p-4 active:scale-[0.99] transition duration-base"
                        >
                            <div
                                className="pointer-events-none absolute -right-12 -top-12 w-40 h-40 rounded-full bg-gradient-to-br from-brand-100/60 to-transparent"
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

                            <div className="relative mt-2 flex items-center gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-baseline gap-1.5">
                                        <span className="text-display font-semibold tracking-tight text-ink-900 tabular-nums">
                                            8,542
                                        </span>
                                        <span className={`text-ink-500 font-medium ${isElderMode ? 'text-callout' : 'text-body'}`}>步 · 活力良好</span>
                                    </div>
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                        <span className={`inline-flex items-center gap-1 rounded-full bg-warning-50/90 px-2.5 py-0.5 text-ink-800 ring-1 ring-inset ring-warning-200/70 whitespace-nowrap ${isElderMode ? 'text-body' : 'text-caption'}`}>
                                            <Flame size={12} className="text-warning-600 shrink-0" />
                                            <span className="tabular-nums font-medium">320 千卡</span>
                                        </span>
                                        <span className={`inline-flex items-center gap-1 rounded-full bg-info-50/90 px-2.5 py-0.5 text-ink-800 ring-1 ring-inset ring-info-200/70 whitespace-nowrap ${isElderMode ? 'text-body' : 'text-caption'}`}>
                                            <Moon size={12} className="text-info-600 shrink-0" />
                                            <span className="tabular-nums font-medium">7.5h 睡眠</span>
                                        </span>
                                        <span className={`inline-flex items-center gap-1 rounded-full bg-danger-50/80 px-2.5 py-0.5 text-ink-800 ring-1 ring-inset ring-danger-200/70 whitespace-nowrap ${isElderMode ? 'text-body' : 'text-caption'}`}>
                                            <Heart size={11} className="text-danger-500 shrink-0" />
                                            <span className="tabular-nums font-medium">72 bpm</span>
                                        </span>
                                    </div>
                                </div>

                                <div className="relative w-16 h-16 shrink-0" aria-label={`今日步数目标完成 ${STEP_GOAL_PERCENT}%`}>
                                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                                        <defs>
                                            <linearGradient id="homeStepRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#12A174" />
                                                <stop offset="100%" stopColor="#086A4C" />
                                            </linearGradient>
                                        </defs>
                                        <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.2" className="stroke-brand-100" />
                                        <circle
                                            cx="18"
                                            cy="18"
                                            r="15.5"
                                            fill="none"
                                            strokeWidth="3.2"
                                            strokeLinecap="round"
                                            stroke="url(#homeStepRingGrad)"
                                            strokeDasharray={`${(STEP_GOAL_PERCENT / 100) * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                                        <span className="text-body font-semibold text-brand-800 tabular-nums">{STEP_GOAL_PERCENT}%</span>
                                    </div>
                                </div>
                            </div>

                            {/* 7-day miniature activity trend bar strip */}
                            <div className="relative mt-3 pt-2.5 border-t border-ink-100 flex items-center justify-between gap-3">
                                <span className={`text-ink-500 tabular-nums ${isElderMode ? 'text-body' : 'text-caption'}`}>
                                    近 7 日活动趋势 · <strong className="font-semibold text-brand-800">5 天达标</strong>
                                </span>
                                <svg width="78" height="18" viewBox="0 0 78 18" className="shrink-0" aria-hidden="true">
                                    {WEEKLY_STEP_BARS.map((pct, idx) => {
                                        const barH = Math.max(4, Math.round((pct / 100) * 16));
                                        const isToday = idx === WEEKLY_STEP_BARS.length - 1;
                                        return (
                                            <rect
                                                key={idx}
                                                x={idx * 11.5}
                                                y={18 - barH}
                                                width="6.5"
                                                height={barH}
                                                rx="2.5"
                                                className={isToday ? 'fill-brand-600' : pct >= 80 ? 'fill-brand-300' : 'fill-ink-200'}
                                            />
                                        );
                                    })}
                                </svg>
                            </div>
                        </button>
                    </div>
                )}

                {/* 2x2 Flagship Bento Quick-Service Matrix with bespoke 3D frosted-glass icons */}
                {isIdle && (
                    <div className={`px-4 pt-0.5 pb-2 grid gap-2.5 animate-rise motion-reduce:animate-none ${isElderMode ? 'grid-cols-1' : 'grid-cols-2'}`}>
                        {quickServices.map((service) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={service.onClick}
                                className="group flex items-center gap-2.5 rounded-card surface-card p-3 text-left ring-1 ring-inset ring-ink-200/75 hover:ring-brand-300/80 active:scale-[0.98] transition duration-fast"
                            >
                                <img
                                    src={service.icon}
                                    alt=""
                                    className={`${isElderMode ? 'w-12 h-12' : 'w-11 h-11'} shrink-0 object-contain mix-blend-multiply select-none transition-transform duration-base group-hover:scale-105`}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className={`font-display font-semibold text-ink-900 truncate group-hover:text-brand-800 transition-colors duration-fast ${isElderMode ? 'text-callout' : 'text-body'}`}>
                                        {service.title}
                                    </div>
                                    <div className={`text-ink-500 truncate mt-0.5 ${isElderMode ? 'text-body' : 'text-caption'}`}>
                                        {service.subtitle}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {isIdle && (
                    <div className="pt-1 pb-0.5">
                        <p className={`px-5 pb-1.5 flex items-center gap-1.5 text-ink-500 ${isElderMode ? 'text-body' : 'text-caption'}`}>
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
