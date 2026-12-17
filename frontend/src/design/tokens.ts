/**
 * Design tokens: "钛白曜石 · 语义多彩" (Apple Health Monochrome & Domain Multi-Accent).
 *
 * Single source of truth for `tailwind.config.ts` and runtime light effects
 * (`VoiceOrb`, `VoiceCallScreen`).
 *
 * Core principle:
 * - 85% neutral monochrome canvas (`ink`: Apple alabaster #F5F6F8, pure white cards,
 *   and deep spatial obsidian #101318 / #181C24 for primary buttons & bubbles).
 * - Distinct semantic domain accents instead of single-hue saturation:
 *   - `brand` (Indigo-Sapphire): AI clinical triage & active voice listening orb
 *   - `royal` (Official Sapphire Blue): National Medical Insurance e-credential & policy
 *   - `vital` (Coral-Orange): Activity steps, calories & medication safety
 *   - `info` (Ocean Sky Blue): Lab reports, sleep & hydration
 *   - `accent` (Amethyst Violet): AI reasoning / thinking state & REM sleep
 *   - `danger` (Rose Crimson): Heart-rate vitals, hang-up & emergency alerts
 *   - `success` (Mint): Strictly reserved for tiny checkmarks and online status dots
 */

/** AI Clinical Indigo (星云蓝靛): pre-consultation domain & active voice listening orb. */
const brand = {
    50: '#eef2ff',
    100: '#e0e7ff',
    200: '#c7d2fe',
    300: '#a5b4fc',
    400: '#818cf8',
    500: '#6366f1',
    600: '#4f46e5',
    700: '#4338ca',
    800: '#3730a3',
    900: '#312e81',
} as const;

/** Titanium Alabaster & Spatial Obsidian (钛白与曜石墨): 85% canvas & primary monochrome chrome. */
const ink = {
    50: '#f5f6f8',
    100: '#eceef2',
    200: '#dfe3ea',
    300: '#c7ced9',
    400: '#939dae',
    500: '#626c7d',
    600: '#464f5e',
    700: '#2b313c',
    800: '#181c24',
    900: '#101318',
} as const;

/** Official Sapphire Blue (政务深海蓝): Medical Insurance e-credential & records. */
const royal = {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#172e73',
} as const;

/** Activity Coral-Orange (活力珊瑚橙): Apple Health steps, calories & pharmacy guide. */
const vital = {
    50: '#fff7ed',
    100: '#ffedd5',
    200: '#fed7aa',
    300: '#fdba74',
    400: '#fb923c',
    500: '#f97316',
    600: '#ea580c',
    700: '#c2410c',
    800: '#9a3412',
    900: '#7c2d12',
} as const;

/** Amethyst Violet (紫晶): reserved for "the assistant is thinking" & REM sleep. */
const accent = {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',
    600: '#9333ea',
    700: '#7e22ce',
    800: '#6b21a8',
} as const;

/** Ocean Sky Blue (晴空冰蓝): lab reports, sleep, hydration & assistant speaking state. */
const info = {
    50: '#f0f9ff',
    100: '#e0f2fe',
    200: '#bae6fd',
    300: '#7dd3fc',
    400: '#38bdf8',
    500: '#0ea5e9',
    600: '#0284c7',
    700: '#0369a1',
    800: '#075985',
} as const;

/** Mint Green (微点翠绿): strictly for tiny checkmarks and online status dots only. */
const success = {
    50: '#f0fdf4',
    100: '#dcfce7',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
    800: '#065f46',
} as const;

/** Amber Gold (琥珀金): attention, pending confirmation, abnormal labs. */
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

/** Rose Crimson (绯红): heart-rate vitals, hang-up, emergency red flags, and errors. */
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

export const colors = { brand, ink, royal, vital, accent, info, success, warning, danger } as const;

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
 * Crisp modern UI sans-serif + precision display stack.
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
 * Ultra-clean flagship elevation: feather-light ambient diffusion + crisp 1px rim.
 */
export const boxShadow = {
    raised: '0 1px 2px rgba(16, 19, 24, 0.03), 0 6px 18px -8px rgba(16, 19, 24, 0.07)',
    floating: '0 4px 16px rgba(16, 19, 24, 0.07), 0 24px 52px -14px rgba(16, 19, 24, 0.20)',
    docked: '0 -1px 0 rgba(16, 19, 24, 0.04), 0 -12px 32px -12px rgba(16, 19, 24, 0.07)',
} as const;

export const transitionDuration = {
    fast: '150ms',
    base: '220ms',
    slow: '320ms',
} as const;
