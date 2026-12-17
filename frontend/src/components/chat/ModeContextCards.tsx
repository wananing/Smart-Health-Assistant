import type { FC } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { ChatCardPayload } from '../../types';
import { useGlobalStore } from '../../store/GlobalContext';

// Quick-start topics per mode. The mode's name and exit live in ChatModeHeader,
// so the welcome card only carries the introduction and these chips.
const MODE_CHIPS: Record<string, string[]> = {
    clinic: ['头晕头痛', '胃肠不适', '咳嗽发烧', '睡眠问题'],
    insurance: ['查医保余额', '消费明细', '缴费记录', '异地就医'],
    pharmacy: ['查药品说明', '扫描药盒', '附近药店', '药品相互作用'],
    report: ['血常规解读', '肝功能指标', '血糖分析', '影像报告'],
};

const EXIT_MODES = new Set(['clinic', 'insurance', 'pharmacy', 'report']);

// ─── Welcome Card ────────────────────────────────────────────────────────────

interface WelcomeCardProps {
    payload: Extract<ChatCardPayload, { type: 'mode_welcome' }>;
}

const MODE_STYLES: Record<string, { glow: string; spark: string; chip: string; arrow: string }> = {
    clinic: {
        glow: 'from-brand-100/65 to-transparent',
        spark: 'text-brand-600',
        chip: 'bg-brand-50/75 text-brand-800 ring-brand-200/80 hover:bg-brand-100/80',
        arrow: 'text-brand-600/70 group-hover:text-brand-800',
    },
    insurance: {
        glow: 'from-royal-100/65 to-transparent',
        spark: 'text-royal-600',
        chip: 'bg-royal-50/75 text-royal-800 ring-royal-200/80 hover:bg-royal-100/80',
        arrow: 'text-royal-600/70 group-hover:text-royal-800',
    },
    pharmacy: {
        glow: 'from-vital-100/65 to-transparent',
        spark: 'text-vital-600',
        chip: 'bg-vital-50/75 text-vital-800 ring-vital-200/80 hover:bg-vital-100/80',
        arrow: 'text-vital-600/70 group-hover:text-vital-800',
    },
    report: {
        glow: 'from-info-100/65 to-transparent',
        spark: 'text-info-600',
        chip: 'bg-info-50/75 text-info-800 ring-info-200/80 hover:bg-info-100/80',
        arrow: 'text-info-600/70 group-hover:text-info-800',
    },
};

export const ModeWelcomeCard: FC<WelcomeCardProps> = ({ payload }) => {
    const { isElderMode } = useGlobalStore();
    const chips = MODE_CHIPS[payload.mode];
    if (!chips) return null;
    const style = MODE_STYLES[payload.mode] ?? MODE_STYLES.clinic;

    const handleChip = (chip: string) => {
        window.dispatchEvent(new CustomEvent('chat:send', { detail: chip }));
    };

    return (
        <div className="relative overflow-hidden rounded-card surface-card ring-1 ring-inset ring-ink-200/80 p-4 animate-rise motion-reduce:animate-none">
            <div
                className={`pointer-events-none absolute -right-10 -top-10 w-32 h-32 rounded-full bg-gradient-to-br ${style.glow}`}
                aria-hidden="true"
            />
            <p className={`relative text-ink-800 ${isElderMode ? 'text-title' : 'text-callout'}`}>{payload.description}</p>
            <p className={`relative mt-3.5 mb-2 flex items-center gap-1.5 text-ink-600 ${isElderMode ? 'text-body' : 'text-caption'}`}>
                <Sparkles size={13} className={`${style.spark} shrink-0`} />
                <span>常用咨询快捷指令</span>
            </p>
            <div className="relative flex flex-wrap gap-2">
                {chips.map((chip) => (
                    <button
                        key={chip}
                        onClick={() => handleChip(chip)}
                        className={`group inline-flex items-center gap-1 rounded-full pl-3.5 pr-2.5 ring-1 ring-inset active:scale-[0.98] transition duration-fast ${style.chip} ${isElderMode ? 'h-11 text-callout' : 'h-9 text-body'}`}
                    >
                        <span>{chip}</span>
                        <ArrowUpRight size={13} className={`${style.arrow} transition-colors duration-fast shrink-0`} />
                    </button>
                ))}
            </div>
        </div>
    );
};

// ─── Exit Card ───────────────────────────────────────────────────────────────

interface ExitCardProps {
    payload: Extract<ChatCardPayload, { type: 'mode_exit' }>;
}

export const ModeExitCard: FC<ExitCardProps> = ({ payload }) => {
    const { isElderMode } = useGlobalStore();
    if (!EXIT_MODES.has(payload.mode)) return null;

    return (
        <div className="flex flex-col items-center py-2 w-full animate-rise motion-reduce:animate-none">
            <div className="flex items-center gap-3 w-full">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent to-ink-200" />
                <span className={`rounded-full bg-white/95 px-3.5 py-1 text-ink-600 shadow-raised ring-1 ring-inset ring-ink-200/80 ${isElderMode ? 'text-body' : 'text-caption'}`}>
                    {payload.title}
                </span>
                <div className="flex-1 h-px bg-gradient-to-l from-transparent to-ink-200" />
            </div>
            {payload.summary && (
                <p className={`mt-1.5 text-center text-ink-500 ${isElderMode ? 'text-body' : 'text-caption'}`}>{payload.summary}</p>
            )}
        </div>
    );
};
