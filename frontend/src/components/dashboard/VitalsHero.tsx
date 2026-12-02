import type { FC } from 'react';
import { Footprints, Heart, Moon } from 'lucide-react';
import VitalCard from './VitalCard';
import { useTextScale } from '../../design/textScale';

const STEPS = 8542;
const STEP_GOAL = 10000;
const RING_CIRCUMFERENCE = 2 * Math.PI * 15.5;

const VitalsHero: FC = () => {
    const t = useTextScale();
    const percent = Math.min(100, Math.round((STEPS / STEP_GOAL) * 100));

    return (
        <section className="space-y-3">
            {/* Today's step goal: the headline number of the page */}
            <div className="relative overflow-hidden rounded-card surface-card ring-1 ring-inset ring-ink-200/80 p-5 flex items-center gap-5">
                <div
                    className="pointer-events-none absolute -right-12 -top-12 w-40 h-40 rounded-full bg-gradient-to-br from-brand-100/75 to-transparent"
                    aria-hidden="true"
                />
                <div className="relative w-24 h-24 shrink-0" aria-label={`今日步数目标完成 ${percent}%`}>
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
                            strokeDasharray={`${(percent / 100) * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <Footprints size={17} className="text-brand-700" />
                        <span className={`mt-0.5 font-semibold text-brand-800 tabular-nums ${t.body}`}>{percent}%</span>
                    </div>
                </div>
                <div className="relative min-w-0 flex-1">
                    <div className={`font-semibold text-brand-800 ${t.caption}`}>今日步数</div>
                    <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className={`font-semibold tracking-tight text-ink-900 tabular-nums ${t.headline}`}>
                            {STEPS.toLocaleString('zh-CN')}
                        </span>
                        <span className={`text-ink-600 ${t.body}`}>步</span>
                    </div>
                    <div className={`mt-1.5 inline-flex items-center rounded-full bg-brand-50/80 px-2.5 py-0.5 text-brand-800 ring-1 ring-inset ring-brand-200/70 tabular-nums ${t.caption}`}>
                        目标 {STEP_GOAL.toLocaleString('zh-CN')} · 还差 {(STEP_GOAL - STEPS).toLocaleString('zh-CN')} 步
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <VitalCard
                    title="静息心率"
                    tone="danger"
                    icon={Heart}
                    value="72"
                    unit="次/分"
                    status="正常水平"
                />
                <VitalCard
                    title="昨晚睡眠"
                    tone="info"
                    icon={Moon}
                    value="7.5"
                    unit="小时"
                    status="深睡 2.5 小时"
                />
            </div>
        </section>
    );
};

export default VitalsHero;
