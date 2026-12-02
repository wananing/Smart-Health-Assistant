/**
 * Design tokens: "温润汉方 · 现代临床人文" (Botanical Celadon & Warm Paper Sanctuary).
 *
 * Single source of truth for `tailwind.config.ts` and runtime light effects
 * (`VoiceOrb`, `VoiceCallScreen`). Semantic token keys remain stable across the
 * codebase (`brand`, `ink`, `accent`, `info`, `success`, `warning`, `danger`).
 */

/** Botanical Celadon / Pine Jade (青瓷松翠): calm medical authority & vitality. */
const brand = {
    50: '#f1f7f4',
    100: '#dcece3',
    200: '#badbc9',
    300: '#8ac2a5',
    400: '#56a37e',
    500: '#33855f',
    600: '#246b4b',
    700: '#1b543b',
    800: '#15422f',
    900: '#103224',
} as const;

/** Warm Alabaster Paper & Sumi Ink (宣纸暖石与松烟墨): 500+ passes WCAG AA on white & paper. */
const ink = {
    50: '#f8f6f2',
    100: '#f1ede6',
    200: '#e3ddd3',
    300: '#ccc4b8',
    400: '#999084',
    500: '#6b655c',
    600: '#504b43',
    700: '#38352f',
    800: '#24221e',
    900: '#151412',
} as const;

/** Twilight Indigo (暮山靛): reserved for "the assistant is thinking". */
const accent = {
    50: '#f4f4fa',
    100: '#e6e7f5',
    200: '#cfd2eb',
    300: '#aeb3dc',
    400: '#868ec9',
    500: '#636cb3',
    600: '#4d5599',
    700: '#3e457d',
    800: '#323865',
} as const;

/** Porcelain Spring Blue (霁蓝): system information & assistant speaking state. */
const info = {
    50: '#f1f7fa',
    100: '#dfeef6',
    200: '#bfe0ef',
    300: '#8ec7e2',
    400: '#56a8cf',
    500: '#2f89b5',
    600: '#226e94',
    700: '#1c5978',
    800: '#184861',
} as const;

/** Bamboo Sprout (竹青): checkmarks and connection dots only. */
const success = {
    50: '#f1f9f4',
    100: '#dcf0e3',
    500: '#2d9458',
    600: '#217845',
    700: '#1a5f37',
    800: '#154c2c',
} as const;

/** Warm Ochre / Honey Amber (琥珀金): needs attention, pending confirmation, abnormal labs. */
const warning = {
    50: '#fdf8ed',
    100: '#faeccf',
    200: '#f4d79e',
    300: '#ecc06b',
    400: '#e2a53c',
    500: '#cc8418',
    600: '#ad680e',
    700: '#8a500c',
    800: '#6e3f0d',
} as const;

/** Cinnabar Vermilion (朱砂红): hang-up, emergency red flags, and errors. */
const danger = {
    50: '#fdf2f1',
    100: '#fbe2df',
    200: '#f6c4be',
    300: '#ee9b92',
    400: '#e26b5f',
    500: '#cf4336',
    600: '#b52f23',
    700: '#93241a',
    800: '#781f17',
} as const;

export const colors = { brand, ink, accent, info, success, warning, danger } as const;

/**
 * Type scale (size / line height). Nothing below 12px; body copy is 14px+.
 * Elder mode moves text one step up.
 */
export const fontSize = {
    caption: ['12px', { lineHeight: '17px' }],
    body: ['14px', { lineHeight: '22px' }],
    callout: ['16px', { lineHeight: '25px' }],
    title: ['18px', { lineHeight: '27px' }],
    headline: ['22px', { lineHeight: '31px' }],
    display: ['28px', { lineHeight: '38px' }],
} satisfies Record<string, [string, { lineHeight: string }]>;

/**
 * System Chinese fonts only; nothing is downloaded over the network.
 * - `cn`: clean clinical sans-serif (covers macOS/iOS, HarmonyOS, Linux CJK, Windows)
 * - `display`: editorial East-Asian Song/Serif voice for hero greetings, seals & titles
 */
export const fontFamily = {
    cn: [
        '"PingFang SC"',
        '"HarmonyOS Sans SC"',
        '"Hiragino Sans GB"',
        '"Noto Sans SC"',
        '"Noto Sans CJK SC"',
        '"Microsoft YaHei"',
        'system-ui',
        'sans-serif',
    ],
    display: [
        '"Songti SC"',
        '"STSong"',
        '"Source Han Serif SC"',
        '"Noto Serif SC"',
        '"Noto Serif CJK SC"',
        '"PingFang SC"',
        'serif',
    ],
};

/** card: cards and sheets; control: buttons and inputs; device: desktop phone frame; full (built in): chips. */
export const borderRadius = {
    card: '24px',
    control: '16px',
    device: '36px',
} as const;

/**
 * Warm architectural shadows tinted with deep pine-ink rather than cold navy:
 * - raised: resting paper cards and tactile pills
 * - floating: sheets, popovers, primary call-to-action, and the desktop phone frame
 * - docked: surfaces pinned to the bottom edge (shadow falls upward)
 */
export const boxShadow = {
    raised: '0 1px 2px rgba(21, 20, 18, 0.04), 0 10px 26px -12px rgba(21, 35, 28, 0.13)',
    floating: '0 4px 14px rgba(21, 20, 18, 0.07), 0 28px 56px -16px rgba(21, 35, 28, 0.26)',
    docked: '0 -1px 0 rgba(21, 20, 18, 0.05), 0 -14px 34px -14px rgba(21, 35, 28, 0.14)',
} as const;

/** fast: press feedback; base: colour/state changes; slow: sheets and entrances. */
export const transitionDuration = {
    fast: '150ms',
    base: '200ms',
    slow: '320ms',
} as const;
