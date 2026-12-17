import type { FC } from 'react';

export interface CustomIconProps {
    size?: number | string;
    className?: string;
}

/**
 * Bespoke multi-layered duotone SVG icon suite designed specifically for
 * Smart Health Assistant — replacing generic single-weight wireframe icons
 * with depth, soft translucent fills, and crisp Retina geometry.
 */

export const ClinicDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="18.5" cy="14.5" r="3" fill="currentColor" fillOpacity="0.18" />
        <path d="M5.5 4.5H7.5V9.5C7.5 12.2614 9.73858 14.5 12.5 14.5C15.2614 14.5 17.5 12.2614 17.5 9.5V4.5H15.5" fill="currentColor" fillOpacity="0.1" />
        <path d="M7 4V9.5C7 12.5376 9.46243 15 12.5 15C15.5376 15 18 12.5376 18 9.5V4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M5.5 4H8M17 4H19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M12.5 15V17.5C12.5 19.433 14.067 21 16 21C17.933 21 19.5 19.433 19.5 17.5V16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="19.5" cy="14.5" r="2" stroke="currentColor" strokeWidth="1.75" />
    </svg>
);

export const VitalRingDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M12 20.2C12 20.2 4.5 15.4 4.5 9.6C4.5 6.95 6.6 4.8 9.2 4.8C10.72 4.8 12 5.6 12 5.6C12 5.6 13.28 4.8 14.8 4.8C17.4 4.8 19.5 6.95 19.5 9.6C19.5 15.4 12 20.2 12 20.2Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M7.8 11.5H10.1L11.3 9.2L12.9 13.6L14.1 11.5H16.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export const CapsuleDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M8.464 15.536L15.536 8.464C17.488 6.512 17.488 3.346 15.536 1.393" fill="none" />
        <rect x="13.6" y="3.2" width="8" height="17.6" rx="4" transform="rotate(45 13.6 3.2)" stroke="currentColor" strokeWidth="1.8" />
        <path d="M9.17 9.17L14.83 14.83L11.3 18.36C9.74 19.92 7.2 19.92 5.64 18.36C4.08 16.8 4.08 14.26 5.64 12.7L9.17 9.17Z" fill="currentColor" fillOpacity="0.22" />
        <path d="M9.2 9.2L14.8 14.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
);

export const ShieldCardDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="3.2" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3 9.5H21" stroke="currentColor" strokeWidth="1.75" />
        <rect x="6.5" y="13" width="5" height="2.4" rx="1.2" fill="currentColor" />
        <circle cx="16.8" cy="14.2" r="1.4" fill="currentColor" fillOpacity="0.7" />
    </svg>
);

export const ReportScanDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="5" y="3.5" width="14" height="17" rx="3" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8.5 8.5H15.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M8.5 12.5H12.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M8.5 16.2L10.8 14.4L12.8 16L15.5 13.4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export const DrugBoxDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M12 3L20 7.4V16.6L12 21L4 16.6V7.4L12 3Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M4 7.5L12 12L20 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M12 12V21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M15.5 14.5H17.5M16.5 13.5V15.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

export const TraceCodeDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="currentColor" fillOpacity="0.12" />
        <path d="M4 8V6.5C4 5.39543 4.89543 4.5 6 4.5H7.5M16.5 4.5H18C19.1046 4.5 20 5.39543 20 6.5V8M20 16V17.5C20 18.6046 19.1046 19.5 18 19.5H16.5M7.5 19.5H6C4.89543 19.5 4 18.6046 4 17.5V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M8 9V15M11 8.5V15.5M14 9.5V14.5M16.5 8.5V15.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
);

export const WaterDropDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M12 3.5C12 3.5 5.5 10.6 5.5 14.8C5.5 18.39 8.41 21.3 12 21.3C15.59 21.3 18.5 18.39 18.5 14.8C18.5 10.6 12 3.5 12 3.5Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9.5 15.5C9.5 16.88 10.62 18 12 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

export const StepsDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <ellipse cx="8.5" cy="9" rx="2.6" ry="4.2" transform="rotate(-10 8.5 9)" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="9.1" cy="15.8" r="1.6" fill="currentColor" />
        <ellipse cx="15.5" cy="12" rx="2.6" ry="4.2" transform="rotate(10 15.5 12)" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.75" />
        <circle cx="14.9" cy="18.8" r="1.6" fill="currentColor" />
    </svg>
);

export const PulseWaveDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="4" fill="currentColor" fillOpacity="0.14" />
        <path d="M4.5 12.5H8L10.2 7.5L13.5 16.5L15.8 11L17.2 12.5H19.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export const MoonSleepDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M19.5 14.5C18.2 15.1 16.7 15.4 15.2 15.4C10.5 15.4 6.6 11.5 6.6 6.8C6.6 5.6 6.9 4.4 7.3 3.4C4.7 4.7 3 7.4 3 10.6C3 15.1 6.7 18.8 11.2 18.8C15.1 18.8 18.4 16.9 19.5 14.5Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M16.5 4.5V7.5M15 6H18" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
);

export const PharmacyStoreDuotoneIcon: FC<CustomIconProps> = ({ size = 20, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M4 9.5L5.6 4.5H18.4L20 9.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M5 9.5H19V19.5C19 20.0523 18.5523 20.5 18 20.5H6C5.44772 20.5 5 20.0523 5 19.5V9.5Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 12.5V16.5M10 14.5H14" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
);
