import type { ElementType, FC } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import type { HabitGoal } from '../../types';
import { useTextScale } from '../../design/textScale';
import {
    PulseWaveDuotoneIcon,
    StepsDuotoneIcon,
    WaterDropDuotoneIcon,
} from '../icons/CustomIcons';

const TONES: Record<HabitGoal['tone'], { bar: string; icon: string; Icon: ElementType<{ size?: number | string; className?: string }> }> = {
    info: { bar: 'bg-info-500', icon: 'bg-info-50 text-info-600 ring-1 ring-inset ring-info-200/75', Icon: WaterDropDuotoneIcon },
    brand: { bar: 'bg-brand-600', icon: 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/75', Icon: StepsDuotoneIcon },
    danger: { bar: 'bg-danger-400', icon: 'bg-danger-50 text-danger-500 ring-1 ring-inset ring-danger-200/75', Icon: PulseWaveDuotoneIcon },
};

interface HabitRowProps {
    habit: HabitGoal;
    onToggle?: () => void;
}

const HabitRow: FC<HabitRowProps> = ({ habit, onToggle }) => {
    const t = useTextScale();
    const tone = TONES[habit.tone];
    const complete = habit.progress >= 100;
    const Icon = complete ? CheckCircle2 : tone.Icon;

    return (
        <button
            type="button"
            onClick={onToggle}
            aria-pressed={complete}
            className={`w-full text-left rounded-card surface-card p-4 flex items-center gap-3.5 ring-1 ring-inset active:scale-[0.99] transition duration-fast ${complete
                ? 'ring-brand-300/90 bg-brand-50/30'
                : 'ring-ink-200/80 hover:ring-brand-200'}`}
        >
            <span
                className={`w-10 h-10 rounded-control flex items-center justify-center shrink-0 transition-colors duration-base ${complete
                    ? 'bg-success-50 text-success-600 ring-1 ring-inset ring-success-100'
                    : tone.icon}`}
            >
                <Icon size={20} />
            </span>
            <div className="flex-1 min-w-0">
                <div className="mb-2 flex items-center justify-between gap-2">
                    <span className={`font-semibold truncate ${complete ? 'text-brand-900' : 'text-ink-900'} ${t.body}`}>
                        {habit.title}
                    </span>
                    <span className={`shrink-0 inline-flex items-center gap-1 tabular-nums ${complete ? 'font-semibold text-brand-800' : habit.progress > 0 ? 'text-ink-700' : 'text-ink-500'} ${t.caption}`}>
                        {complete && <Check size={12} strokeWidth={3} className="text-success-600" />}
                        {habit.current}
                    </span>
                </div>
                <div
                    className="h-2 w-full rounded-full bg-ink-100 ring-1 ring-inset ring-ink-200/50 overflow-hidden"
                    role="progressbar"
                    aria-valuenow={habit.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${habit.title} 完成度`}
                >
                    <div
                        className={`h-full rounded-full transition-[width] duration-slow ${complete ? 'bg-brand-600' : tone.bar}`}
                        style={{ width: `${Math.max(habit.progress, complete ? 100 : 4)}%` }}
                    />
                </div>
            </div>
        </button>
    );
};

export default HabitRow;
