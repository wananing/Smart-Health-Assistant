import type { FC } from 'react';
import type { ChatMode, HabitGoal } from '../types';
import {
    CapsuleDuotoneIcon,
    ClinicDuotoneIcon,
    ReportScanDuotoneIcon,
    ShieldCardDuotoneIcon,
    VitalRingDuotoneIcon,
    type CustomIconProps,
} from '../components/icons/CustomIcons';

export const USER_NAME = '林知夏';

export const MODULES: { id: ChatMode; name: string; icon: FC<CustomIconProps>; iconTone: string }[] = [
    { id: 'clinic', name: 'AI诊室', icon: ClinicDuotoneIcon, iconTone: 'text-brand-600' },
    { id: 'dashboard', name: '健康小目标', icon: VitalRingDuotoneIcon, iconTone: 'text-vital-600' },
    { id: 'pharmacy', name: '药管家', icon: CapsuleDuotoneIcon, iconTone: 'text-vital-600' },
    { id: 'insurance', name: '查医保', icon: ShieldCardDuotoneIcon, iconTone: 'text-royal-600' },
    { id: 'report', name: '拍报告', icon: ReportScanDuotoneIcon, iconTone: 'text-info-600' },
];

export const MOCK_HABITS: HabitGoal[] = [
    { title: '喝水 2000ml', current: '1,200 / 2,000 ml', progress: 60, tone: 'info' },
    { title: '户外步行', current: '8,542 / 10,000 步', progress: 85, tone: 'brand' },
    { title: '测血压', current: '今日待记录', progress: 0, tone: 'danger' },
];
