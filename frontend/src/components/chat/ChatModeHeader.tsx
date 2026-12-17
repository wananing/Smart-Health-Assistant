import type { FC } from 'react';
import { Phone, X } from 'lucide-react';
import { useGlobalStore } from '../../store/GlobalContext';
import type { ChatMode } from '../../types';
import {
    CapsuleDuotoneIcon,
    ClinicDuotoneIcon,
    ReportScanDuotoneIcon,
    ShieldCardDuotoneIcon,
    VitalRingDuotoneIcon,
} from '../icons/CustomIcons';

// Modes are told apart by bespoke duotone icon, semantic domain tint, and name.
const MODE_CONFIG: Record<Exclude<ChatMode, 'general'>, {
    icon: FC<{ size?: number | string; className?: string }>;
    label: string;
    subtitle: string;
    iconTone: string;
}> = {
    clinic: { icon: ClinicDuotoneIcon, label: 'AI 诊室', subtitle: '预问诊与科室分诊', iconTone: 'bg-brand-50 text-brand-600 ring-brand-200/75' },
    insurance: { icon: ShieldCardDuotoneIcon, label: '医保专区', subtitle: '凭证、余额与政策', iconTone: 'bg-royal-50 text-royal-600 ring-royal-200/75' },
    pharmacy: { icon: CapsuleDuotoneIcon, label: '药管家', subtitle: '用药安全与药店', iconTone: 'bg-vital-50 text-vital-600 ring-vital-200/75' },
    report: { icon: ReportScanDuotoneIcon, label: '报告解读', subtitle: '检验单逐项分析', iconTone: 'bg-info-50 text-info-600 ring-info-200/75' },
    dashboard: { icon: VitalRingDuotoneIcon, label: '健康数据', subtitle: '日常活力追踪', iconTone: 'bg-vital-50 text-vital-600 ring-vital-200/75' },
};

const ChatModeHeader: FC = () => {
    const { chatMode, exitChatMode, openVoiceCall, isElderMode } = useGlobalStore();

    if (chatMode === 'general') return null;

    const config = MODE_CONFIG[chatMode];
    if (!config) return null;
    const Icon = config.icon;

    return (
        <div className="shrink-0 z-10 mx-4 mt-2.5 mb-1 flex items-center gap-2.5 rounded-full surface-card ring-1 ring-inset ring-ink-200/85 pl-1.5 pr-1.5 py-1.5 animate-rise motion-reduce:animate-none">
            <span className={`w-9 h-9 rounded-full ring-1 ring-inset flex items-center justify-center shrink-0 ${config.iconTone}`}>
                <Icon size={18} />
            </span>
            <div className="flex-1 min-w-0 flex items-baseline gap-2">
                <span className={`shrink-0 font-display font-semibold text-ink-900 ${isElderMode ? 'text-title' : 'text-callout'}`}>
                    {config.label}
                </span>
                {!isElderMode && chatMode !== 'clinic' && (
                    <span className="truncate text-caption text-ink-500">
                        {config.subtitle}
                    </span>
                )}
            </div>
            {chatMode === 'clinic' && (
                <button
                    onClick={openVoiceCall}
                    title="语音问诊"
                    className={`flex items-center gap-1.5 rounded-full bg-ink-900 px-3.5 font-semibold text-white shadow-raised ring-1 ring-inset ring-white/15 hover:bg-ink-800 active:scale-[0.98] transition duration-fast shrink-0 ${isElderMode ? 'h-11 text-callout' : 'h-9 text-body'}`}
                >
                    <Phone size={14} fill="currentColor" strokeWidth={0} /> 语音问诊
                </button>
            )}
            <button
                onClick={exitChatMode}
                aria-label="退出当前模式"
                title="退出当前模式"
                className="w-9 h-9 rounded-full flex items-center justify-center text-ink-500 hover:bg-ink-100 hover:text-ink-800 transition-colors duration-base shrink-0"
            >
                <X size={18} />
            </button>
        </div>
    );
};

export default ChatModeHeader;
