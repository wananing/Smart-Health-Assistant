import type { ElementType, FC, ReactNode } from 'react';
import { Check } from 'lucide-react';
import { useTextScale } from '../../design/textScale';

type Tone = 'danger' | 'info';

interface VitalCardProps {
    title: string;
    tone: Tone;
    icon: ElementType<{ size?: number | string; className?: string }>;
    value: string;
    unit: string;
    status: string;
    chart?: ReactNode;
}

const ICON_TONES: Record<Tone, string> = {
    danger: 'bg-danger-50 text-danger-500 ring-1 ring-inset ring-danger-200/75',
    info: 'bg-info-50 text-info-600 ring-1 ring-inset ring-info-200/75',
};

const VitalCard: FC<VitalCardProps> = ({ title, tone, icon: Icon, value, unit, status, chart }) => {
    const t = useTextScale();

    return (
        <div className="rounded-card surface-card ring-1 ring-inset ring-ink-200/75 p-4 flex flex-col justify-between">
            <div>
                <div className="flex items-center justify-between gap-2">
                    <span className={`font-medium text-ink-600 ${t.body}`}>{title}</span>
                    <span className={`w-8 h-8 rounded-control flex items-center justify-center shrink-0 ${ICON_TONES[tone]}`}>
                        <Icon size={17} />
                    </span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1">
                    <span className={`font-semibold tracking-tight text-ink-900 tabular-nums ${t.headline}`}>{value}</span>
                    <span className={`text-ink-500 ${t.caption}`}>{unit}</span>
                </div>
            </div>
            {chart && <div className="mt-2.5">{chart}</div>}
            <div className={`mt-2.5 self-start inline-flex items-center gap-1 rounded-full bg-ink-50 px-2.5 py-0.5 font-semibold text-ink-700 ring-1 ring-inset ring-ink-200/80 ${t.caption}`}>
                <Check size={12} strokeWidth={3} className="text-success-600 shrink-0" />
                <span>{status}</span>
            </div>
        </div>
    );
};

export default VitalCard;
