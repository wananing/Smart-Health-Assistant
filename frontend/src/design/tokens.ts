/**
 * Design tokens: "晶透翡翠 · 现代旗舰医疗" (Luminous Emerald & Optical Porcelain).
 *
 * Single source of truth for `tailwind.config.ts` and runtime light effects
 * (`VoiceOrb`, `VoiceCallScreen`). Semantic token keys remain 100% compatible.
 */

/** Jewel Emerald-Jade (晶透翡翠): modern clinical precision, trust & vitality. */
const brand = {
    50: '#ecfdf6',
    100: '#d1f7e7',
    200: '#a5ecd0',
    300: '#6adbb2',
    400: '#32c191',
    500: '#12a375',
    600: '#0b845e',
    700: '#086a4c',
    800: '#07543d',
    900: '#053f2e',
} as const;

/** Optical Porcelain & Deep Obsidian Ink (冷瓷白与曜石墨): 500+ passes WCAG AA on white. */
const ink = {
    50: '#f4f6f9',
    100: '#ebeef3',
    200: '#dde3ec',
    300: '#c3cddb',
    400: '#92a1b3',
    500: '#5e6e82',
    600: '#455466',
    700: '#2b3847',
    800: '#17212b',
    900: '#0b1219',
} as const;

/** Iris Violet-Indigo (鸢尾靛): reserved for "the assistant is thinking". */
const accent = {
    50: '#f4f3ff',
    100: '#ebe9fe',
    200: '#d9d5fe',
    300: '#bcb4fd',
    400: '#988afb',
    500: '#7864f6',
    600: '#6348ea',
    700: '#5236d5',
    800: '#442db0',
} as const;

/** Glacial Azure (冰川蓝): system information & assistant speaking state. */
const info = {
    50: '#f0f8ff',
    100: '#dff0fe',
    200: '#b9e1fe',
    300: '#7ccafd',
    400: '#38aef8',
    500: '#0e93e9',
    600: '#0275c7',
    700: '#035da1',
    800: '#074f85',
} as const;

/** Mint Emerald (翠竹绿): checkmarks and active status dots only. */
const success = {
    50: '#ecfdf5',
    100: '#d1fae5',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
    800: '#065f46',
} as const;

/** Luminous Amber Gold (流光琥珀): attention, pending confirmation, abnormal labs. */
const warning = {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
} as const;

/** Ruby Crimson (绯红): hang-up, emergency red flags, and errors. */
const danger = {
    50: '#fff1f2',
    100: '#ffe4e6',
    200: '#fecdd3',
    300: '#fda4af',
    400: '#fb7185',
    500: '#f43f5e',
    600: '#e11d48',
    700: '#be123c',
    800: '#9f1239',
} as const;

export const colors = { brand, ink, accent, info, success, warning, danger } as const;

/**
 * Type scale (size / line height) tuned for modern high-DPI mobile screens.
 * Elder mode moves text one step up.
 */
export const fontSize = {
    caption: ['12px', { lineHeight: '17px' }],
    body: ['14px', { lineHeight: '21px' }],
    callout: ['15.5px', { lineHeight: '24px' }],
    title: ['18px', { lineHeight: '26px' }],
    headline: ['22px', { lineHeight: '29px' }],
    display: ['30px', { lineHeight: '36px' }],
} satisfies Record<string, [string, { lineHeight: string }]>;

/**
 * Crisp modern UI sans-serif + precision display stack (no dated serif fallback).
 */
export const fontFamily = {
    cn: [
        '-apple-system',
        'BlinkMacSystemFont',
        '"SF Pro Text"',
        '"PingFang SC"',
        '"HarmonyOS Sans SC"',
        '"Noto Sans SC"',
        '"Noto Sans CJK SC"',
        '"Microsoft YaHei"',
        'system-ui',
        'sans-serif',
    ],
    display: [
        '-apple-system',
        'BlinkMacSystemFont',
        '"SF Pro Display"',
        '"PingFang SC"',
        '"HarmonyOS Sans SC"',
        '"Noto Sans SC"',
        '"Noto Sans CJK SC"',
        'system-ui',
        'sans-serif',
    ],
};

/** card: 22px iOS squircle feel; control: 14px inner tiles; device: 48px iPhone 16 Pro bezel. */
export const borderRadius = {
    card: '22px',
    control: '14px',
    device: '48px',
} as const;

/**
 * Ultra-clean flagship elevation: feather-light ambient diffusion + crisp 1px rim,
 * avoiding heavy muddy shadows.
 */
export const boxShadow = {
    raised: '0 1px 2px rgba(11, 18, 25, 0.03), 0 6px 20px -8px rgba(11, 28, 38, 0.07)',
    floating: '0 4px 16px rgba(11, 18, 25, 0.06), 0 24px 52px -14px rgba(11, 28, 38, 0.18)',
    docked: '0 -1px 0 rgba(11, 18, 25, 0.04), 0 -12px 32px -12px rgba(11, 28, 38, 0.08)',
} as const;

export const transitionDuration = {
    fast: '150ms',
    base: '220ms',
    slow: '320ms',
} as const;
