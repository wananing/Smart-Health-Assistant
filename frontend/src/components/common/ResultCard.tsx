import type { ElementType, FC, ReactNode } from 'react';
import { Check } from 'lucide-react';
import { useTextScale } from '../../design/textScale';

/**
 * Building blocks shared by every result card in the chat, reading as high-precision
 * Apple Health monochrome stationery: pure white surface, subtle domain top hairline,
 * multi-accent duotone icon tile, recessed stat tiles, and clean neutral footnotes.
 */

export type Tone = 'brand' | 'royal' | 'vital' | 'info' | 'success' | 'warning' | 'danger' | 'neutral';
export type CardIconComponent = ElementType<{ size?: number | string; className?: string }>;

const BADGE_TONES: Record<Tone, string> = {
    brand: 'bg-brand-50 text-brand-800 ring-brand-200',
    royal: 'bg-royal-50 text-royal-800 ring-royal-200',
    vital: 'bg-vital-50 text-vital-800 ring-vital-200',
    info: 'bg-info-50 text-info-800 ring-info-200',
    success: 'bg-ink-50 text-ink-800 ring-ink-200',
    warning: 'bg-warning-50 text-warning-800 ring-warning-200',
    danger: 'bg-danger-50 text-danger-700 ring-danger-200',
    neutral: 'bg-ink-50 text-ink-700 ring-ink-200',
};

const ICON_TONES: Record<Tone, string> = {
    brand: 'bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-200/75',
    royal: 'bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-200/75',
    vital: 'bg-vital-50 text-vital-600 ring-1 ring-inset ring-vital-200/75',
    info: 'bg-info-50 text-info-600 ring-1 ring-inset ring-info-200/75',
    success: 'bg-ink-50 text-ink-700 ring-1 ring-inset ring-ink-200/80',
    warning: 'bg-warning-50 text-warning-700 ring-1 ring-inset ring-warning-200/80',
    danger: 'bg-danger-50 text-danger-600 ring-1 ring-inset ring-danger-200/80',
    neutral: 'bg-ink-100 text-ink-600 ring-1 ring-inset ring-ink-200/80',
};

const ACCENT_BAR_TONES: Record<Tone, string> = {
    brand: 'from-brand-500/75 via-brand-400/35 to-transparent',
    royal: 'from-royal-600/80 via-royal-400/35 to-transparent',
    vital: 'from-vital-500/80 via-vital-300/35 to-transparent',
    info: 'from-info-500/75 via-info-300/35 to-transparent',
    success: 'from-ink-400/60 via-ink-200/30 to-transparent',
    warning: 'from-warning-500/85 via-warning-300/40 to-transparent',
    danger: 'from-danger-500/90 via-danger-300/45 to-transparent',
    neutral: 'from-ink-300/80 via-ink-200/40 to-transparent',
};

interface ResultCardProps {
    icon: CardIconComponent;
    title: ReactNode;
    /** Right side of the header: a badge or a short caption. */
    meta?: ReactNode;
    tone?: Tone;
    /** Outline the whole card in danger red (emergencies). */
    alert?: boolean;
    dataCard?: string;
    children?: ReactNode;
}

export const ResultCard: FC<ResultCardProps> = ({ icon: Icon, title, meta, tone = 'brand', alert = false, dataCard, children }) => {
    const t = useTextScale();
    return (
        <section
            data-card={dataCard}
            className={`relative rounded-card surface-card overflow-hidden font-cn animate-rise motion-reduce:animate-none ${alert
                ? 'ring-2 ring-inset ring-danger-300'
                : 'ring-1 ring-inset ring-ink-200/80'}`}
        >
            <div className={`h-1 w-full bg-gradient-to-r ${alert ? ACCENT_BAR_TONES.danger : ACCENT_BAR_TONES[tone]}`} aria-hidden="true" />
            <header className="flex items-center gap-2.5 px-4 pt-3.5 pb-3">
                <span className={`w-9 h-9 rounded-control flex items-center justify-center shrink-0 ${ICON_TONES[tone]}`}>
                    <Icon size={18} />
                </span>
                <h3 className={`flex-1 min-w-0 truncate font-display font-semibold text-ink-900 ${t.callout}`}>{title}</h3>
                {meta && <div className="shrink-0">{meta}</div>}
            </header>
            {children && <div className="px-4 pb-4 space-y-3">{children}</div>}
        </section>
    );
};

export const Badge: FC<{ tone?: Tone; children: ReactNode }> = ({ tone = 'neutral', children }) => {
    const t = useTextScale();
    return (
        <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 font-semibold ring-1 ring-inset ${t.caption} ${BADGE_TONES[tone]}`}>
            {tone === 'success' && <Check size={12} strokeWidth={3} className="text-success-600" />}
            {children}
        </span>
    );
};

const VALUE_TONES: Record<Tone, string> = {
    brand: 'text-brand-700',
    royal: 'text-royal-700',
    vital: 'text-vital-700',
    info: 'text-info-700',
    success: 'text-ink-900',
    warning: 'text-warning-700',
    danger: 'text-danger-700',
    neutral: 'text-ink-900',
};

/** A labelled number in a soft recessed tile; use in a grid. */
export const Stat: FC<{ label: string; value: ReactNode; sub?: ReactNode; tone?: Tone }> = ({ label, value, sub, tone = 'neutral' }) => {
    const t = useTextScale();
    return (
        <div className="min-w-0 rounded-control bg-ink-50/90 ring-1 ring-inset ring-ink-200/70 px-3 py-2.5">
            <div className={`text-ink-500 ${t.caption}`}>{label}</div>
            <div className={`mt-0.5 font-semibold tabular-nums truncate ${t.callout} ${VALUE_TONES[tone]}`}>{value}</div>
            {sub && <div className={`mt-0.5 text-ink-500 truncate ${t.caption}`}>{sub}</div>}
        </div>
    );
};

/** Small section heading inside a card. */
export const SectionLabel: FC<{ children: ReactNode }> = ({ children }) => {
    const t = useTextScale();
    return (
        <div className={`mb-1.5 flex items-center gap-1.5 font-semibold text-ink-600 ${t.caption}`}>
            <span className="w-1 h-3 rounded-full bg-ink-400 shrink-0" aria-hidden="true" />
            <span>{children}</span>
        </div>
    );
};

/** A soft footnote: tips, disclaimers. */
export const Note: FC<{ icon?: CardIconComponent; children: ReactNode }> = ({ icon: Icon, children }) => {
    const t = useTextScale();
    return (
        <p className={`flex gap-2 rounded-control bg-ink-50/90 ring-1 ring-inset ring-ink-200/70 px-3 py-2.5 text-ink-700 ${t.caption}`}>
            {Icon && <Icon size={14} className="mt-0.5 shrink-0 text-ink-500" />}
            <span>{children}</span>
        </p>
    );
};
