import type { FC } from 'react';
import VitalCard from './VitalCard';
import { useTextScale } from '../../design/textScale';
import {
    MoonSleepDuotoneIcon,
    PulseWaveDuotoneIcon,
    StepsDuotoneIcon,
} from '../icons/CustomIcons';

const STEPS = 8542;
const STEP_GOAL = 10000;
const RING_CIRCUMFERENCE = 2 * Math.PI * 15.5;

const WEEKLY_STEPS = [
    { day: '一', steps: 6820 },
    { day: '二', steps: 9150 },
    { day: '三', steps: 7430 },
    { day: '四', steps: 10420 },
    { day: '五', steps: 8960 },
    { day: '六', steps: 6310 },
    { day: '日', steps: STEPS, today: true },
];

const VitalsHero: FC = () => {
    const t = useTextScale();
    const percent = Math.min(100, Math.round((STEPS / STEP_GOAL) * 100));
    const maxStep = Math.max(STEP_GOAL, ...WEEKLY_STEPS.map(d => d.steps));

    return (
        <section className="space-y-3">
            {/* Today's step goal + 7-day trend bar chart (Apple Health Activity Coral-Orange) */}
            <div className="relative overflow-hidden rounded-card surface-card ring-1 ring-inset ring-ink-200/80 p-5">
                <div
                    className="pointer-events-none absolute -right-12 -top-12 w-44 h-44 rounded-full bg-gradient-to-br from-vital-100/60 to-transparent"
                    aria-hidden="true"
                />
                <div className="relative flex items-center gap-4">
                    <div className="relative w-24 h-24 shrink-0" aria-label={`今日步数目标完成 ${percent}%`}>
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <defs>
                                <linearGradient id="dashboardRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#FB923C" />
                                    <stop offset="100%" stopColor="#EA580C" />
                                </linearGradient>
                            </defs>
                            <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.2" className="stroke-vital-100" />
                            <circle
                                cx="18"
                                cy="18"
                                r="15.5"
                                fill="none"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                stroke="url(#dashboardRingGrad)"
                                strokeDasharray={`${(percent / 100) * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <StepsDuotoneIcon size={18} className="text-vital-600" />
                            <span className={`mt-0.5 font-semibold text-vital-700 tabular-nums ${t.body}`}>{percent}%</span>
                        </div>
                    </div>
                    <div className="relative min-w-0 flex-1">
                        <div className={`font-semibold text-ink-600 ${t.caption}`}>今日步数</div>
                        <div className="mt-0.5 flex items-baseline gap-1.5">
                            <span className="text-display font-semibold tracking-tight text-ink-900 tabular-nums">
                                {STEPS.toLocaleString('zh-CN')}
                            </span>
                            <span className={`text-ink-500 ${t.body}`}>步</span>
                        </div>
                        <div className={`mt-1.5 inline-flex items-center rounded-full bg-vital-50 px-2.5 py-0.5 text-vital-800 ring-1 ring-inset ring-vital-200/75 tabular-nums ${t.caption}`}>
                            目标 {STEP_GOAL.toLocaleString('zh-CN')} · 还差 {(STEP_GOAL - STEPS).toLocaleString('zh-CN')} 步
                        </div>
                    </div>
                </div>

                {/* 7-day weekly bar chart */}
                <div className="relative mt-4 pt-3.5 border-t border-ink-100">
                    <div className={`mb-2 flex items-center justify-between text-ink-500 ${t.caption}`}>
                        <span className="font-medium text-ink-700">近 7 日步数趋势</span>
                        <span className="tabular-nums">日均 8,233 步</span>
                    </div>
                    <div className="grid grid-cols-7 gap-2 items-end h-16 pt-1">
                        {WEEKLY_STEPS.map((item) => {
                            const heightPct = Math.max(18, Math.round((item.steps / maxStep) * 100));
                            const metGoal = item.steps >= 8000;
                            return (
                                <div key={item.day} className="flex flex-col items-center gap-1 h-full justify-end">
                                    <div className="w-full flex-1 flex items-end justify-center">
                                        <div
                                            style={{ height: `${heightPct}%` }}
                                            className={`w-3.5 rounded-t-md transition-all duration-slow ${item.today
                                                ? 'bg-gradient-to-t from-vital-600 to-vital-400 shadow-sm'
                                                : metGoal
                                                    ? 'bg-vital-300/90'
                                                    : 'bg-ink-200/90'}`}
                                        />
                                    </div>
                                    <span className={`text-caption leading-none tabular-nums ${item.today ? 'font-semibold text-vital-700' : 'text-ink-500'}`}>
                                        {item.day}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <VitalCard
                    title="静息心率"
                    tone="danger"
                    icon={PulseWaveDuotoneIcon}
                    value="72"
                    unit="次/分"
                    status="节律平稳"
                    chart={
                        <div>
                            <svg viewBox="0 0 140 34" className="w-full h-8 overflow-visible" aria-hidden="true">
                                <defs>
                                    <linearGradient id="hrSparkFill" x1="0%" y1="0%" x2="0%" y2="100%">
                                        <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.22" />
                                        <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
                                    </linearGradient>
                                </defs>
                                <path
                                    d="M2,23 C18,22 28,16 44,18 C60,20 72,8 88,13 C104,18 118,14 134,15 L134,33 L2,33 Z"
                                    fill="url(#hrSparkFill)"
                                />
                                <path
                                    d="M2,23 C18,22 28,16 44,18 C60,20 72,8 88,13 C104,18 118,14 134,15"
                                    fill="none"
                                    stroke="#F43F5E"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                                <circle cx="134" cy="15" r="3" fill="#E11D48" />
                                <circle cx="134" cy="15" r="5.5" fill="#F43F5E" fillOpacity="0.22" />
                            </svg>
                            <div className="mt-0.5 flex justify-between text-caption text-ink-500 tabular-nums">
                                <span>00:00</span>
                                <span>64–86</span>
                            </div>
                        </div>
                    }
                />
                <VitalCard
                    title="昨晚睡眠"
                    tone="info"
                    icon={MoonSleepDuotoneIcon}
                    value="7.5"
                    unit="小时"
                    status="深睡 2.5 小时"
                    chart={
                        <div>
                            <div className="h-2.5 w-full rounded-full bg-ink-100 overflow-hidden flex gap-0.5 p-0.5 ring-1 ring-inset ring-ink-200/50" aria-hidden="true">
                                <span className="h-full w-[33%] rounded-l-full bg-info-700" />
                                <span className="h-full w-[51%] bg-info-400" />
                                <span className="h-full w-[16%] rounded-r-full bg-accent-400" />
                            </div>
                            <div className="mt-2 flex items-center justify-between text-caption text-ink-500 tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-info-700" />深睡 33%
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-accent-400" />REM 16%
                                </span>
                            </div>
                        </div>
                    }
                />
            </div>
        </section>
    );
};

export default VitalsHero;
