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

// Modes are told apart by bespoke duotone icon and name; colour stays on the brand so the app reads as one product.
const MODE_CONFIG: Record<Exclude<ChatMode, 'general'>, {
    icon: FC<{ size?: number | string; className?: string }>;
    label: string;
    subtitle: string;
}> = {
    clinic: { icon: ClinicDuotoneIcon, label: 'AI 诊室', subtitle: '预问诊与科室分诊' },
    insurance: { icon: ShieldCardDuotoneIcon, label: '医保专区', subtitle: '凭证、余额与政策' },
    pharmacy: { icon: CapsuleDuotoneIcon, label: '药管家', subtitle: '用药安全与药店' },
    report: { icon: ReportScanDuotoneIcon, label: '报告解读', subtitle: '检验单逐项分析' },
    dashboard: { icon: VitalRingDuotoneIcon, label: '健康数据', subtitle: '日常活力追踪' },
};

const ChatModeHeader: FC = () => {
    const { chatMode, exitChatMode, openVoiceCall, isElderMode } = useGlobalStore();

    if (chatMode === 'general') return null;

    const config = MODE_CONFIG[chatMode];
    if (!config) return null;
    const Icon = config.icon;

    return (
        <div className="shrink-0 z-10 mx-4 mt-2.5 mb-1 flex items-center gap-2.5 rounded-full surface-card ring-1 ring-inset ring-brand-200/75 pl-1.5 pr-1.5 py-1.5 animate-rise motion-reduce:animate-none">
            <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/70 flex items-center justify-center shrink-0">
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
                    className={`flex items-center gap-1.5 rounded-full bg-gradient-to-br from-brand-600 to-brand-800 px-3.5 font-semibold text-white shadow-raised ring-1 ring-inset ring-white/20 hover:from-brand-700 hover:to-brand-900 active:scale-[0.98] transition duration-fast shrink-0 ${isElderMode ? 'h-11 text-callout' : 'h-9 text-body'}`}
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
