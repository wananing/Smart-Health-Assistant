import React, { useEffect, useRef, useState } from 'react';
import { Phone, Plus, Send, X } from 'lucide-react';
import { useGlobalStore } from '../../store/GlobalContext';
import type { VisionScanType } from '../../services/chatService';
import {
    DrugBoxDuotoneIcon,
    ReportScanDuotoneIcon,
    TraceCodeDuotoneIcon,
} from '../icons/CustomIcons';

interface AttachmentOption {
    scanType: VisionScanType;
    label: string;
    description: string;
    icon: React.ElementType;
    iconTone: string;
}

const ATTACHMENT_OPTIONS: Record<VisionScanType, AttachmentOption> = {
    report: {
        scanType: 'report',
        label: '拍报告',
        description: '上传检查/检验单',
        icon: ReportScanDuotoneIcon,
        iconTone: 'bg-info-50 text-info-600 ring-info-200/75',
    },
    drug_box: {
        scanType: 'drug_box',
        label: '拍药盒',
        description: '识别药品包装',
        icon: DrugBoxDuotoneIcon,
        iconTone: 'bg-vital-50 text-vital-600 ring-vital-200/75',
    },
    trace_code: {
        scanType: 'trace_code',
        label: '扫追溯码',
        description: '核验电子监管码',
        icon: TraceCodeDuotoneIcon,
        iconTone: 'bg-brand-50 text-brand-600 ring-brand-200/75',
    },
};

interface InputBarProps {
    inputValue: string;
    setInputValue: (val: string) => void;
    onSend: () => void;
    onVisionUpload: (file: File, scanType: VisionScanType) => void;
    isVisionUploading?: boolean;
}

const getAttachmentOrder = (chatMode: string): VisionScanType[] => {
    if (chatMode === 'report') return ['report', 'drug_box', 'trace_code'];
    if (chatMode === 'pharmacy') return ['drug_box', 'trace_code', 'report'];
    return ['report', 'drug_box', 'trace_code'];
};

const InputBar: React.FC<InputBarProps> = ({
    inputValue,
    setInputValue,
    onSend,
    onVisionUpload,
    isVisionUploading = false,
}) => {
    const { isElderMode, chatMode, openVoiceCall } = useGlobalStore();
    const [isAttachmentOpen, setIsAttachmentOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const popoverContainerRef = useRef<HTMLDivElement>(null);
    const selectedScanTypeRef = useRef<VisionScanType>('report');

    useEffect(() => {
        if (!isAttachmentOpen) return;
        const onPointerDown = (event: PointerEvent) => {
            if (popoverContainerRef.current && !popoverContainerRef.current.contains(event.target as Node)) {
                setIsAttachmentOpen(false);
            }
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsAttachmentOpen(false);
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isAttachmentOpen]);

    const handlePickImage = (scanType: VisionScanType) => {
        selectedScanTypeRef.current = scanType;
        setIsAttachmentOpen(false);
        fileInputRef.current?.click();
    };

    const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        onVisionUpload(file, selectedScanTypeRef.current);
    };

    const attachmentOptions = getAttachmentOrder(chatMode).map(scanType => ATTACHMENT_OPTIONS[scanType]);
    // Voice call is a clinic triage call, offered only on the home chat and clinic mode.
    const offerVoiceCall = chatMode === 'general' || chatMode === 'clinic';

    return (
        <div className="flex items-center gap-2">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                capture="environment"
                className="hidden"
                onChange={handleFileSelected}
            />
            <div ref={popoverContainerRef} className="relative shrink-0">
                {isAttachmentOpen && (
                    <div className="absolute left-0 bottom-full mb-2.5 w-64 rounded-card surface-card ring-1 ring-inset ring-ink-200/80 p-2 shadow-floating animate-rise motion-reduce:animate-none">
                        <div className="flex items-center justify-between px-2.5 py-1.5">
                            <span className={`font-semibold text-ink-700 ${isElderMode ? 'text-body' : 'text-caption'}`}>拍照与扫码识别</span>
                            <button
                                type="button"
                                onClick={() => setIsAttachmentOpen(false)}
                                className="w-7 h-7 rounded-full flex items-center justify-center text-ink-500 hover:bg-ink-100 hover:text-ink-800 transition-colors duration-base"
                                aria-label="关闭附件菜单"
                            >
                                <X size={14} />
                            </button>
                        </div>
                        <div className="space-y-1">
                            {attachmentOptions.map(option => {
                                const Icon = option.icon;
                                return (
                                    <button
                                        key={option.scanType}
                                        type="button"
                                        onClick={() => handlePickImage(option.scanType)}
                                        disabled={isVisionUploading}
                                        className="w-full flex items-center gap-3 rounded-control px-2.5 py-2.5 text-left hover:bg-ink-50 active:scale-[0.99] disabled:opacity-50 disabled:hover:bg-transparent transition duration-fast"
                                    >
                                        <span className={`w-10 h-10 rounded-control ring-1 ring-inset flex items-center justify-center shrink-0 ${option.iconTone}`}>
                                            <Icon size={18} />
                                        </span>
                                        <span className="min-w-0">
                                            <span className={`block font-semibold text-ink-900 ${isElderMode ? 'text-callout' : 'text-body'}`}>{option.label}</span>
                                            <span className={`block text-ink-600 ${isElderMode ? 'text-body' : 'text-caption'}`}>{option.description}</span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
                <button
                    type="button"
                    onClick={() => setIsAttachmentOpen(v => !v)}
                    disabled={isVisionUploading}
                    aria-expanded={isAttachmentOpen}
                    className={`${isElderMode ? 'w-14 h-14' : 'w-12 h-12'} shrink-0 rounded-full flex items-center justify-center shadow-raised ring-1 ring-inset active:scale-[0.96] transition duration-fast disabled:opacity-60 ${isAttachmentOpen
                        ? 'bg-ink-900 text-white ring-ink-900'
                        : 'bg-white text-ink-700 ring-ink-200/90 hover:text-ink-900 hover:ring-ink-300'}`}
                    aria-label="打开图片上传菜单"
                >
                    <Plus size={22} className={`transition-transform duration-base ${isAttachmentOpen ? 'rotate-45' : ''}`} />
                </button>
            </div>
            <div className="flex-1 min-w-0 relative">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.nativeEvent.isComposing) onSend();
                    }}
                    placeholder={isElderMode ? '打字提问' : '问症状、查医保、看报告'}
                    className={`w-full rounded-full bg-white pl-4 text-ink-900 placeholder:text-ink-400 truncate shadow-raised ring-1 ring-inset ring-ink-200/90 focus:outline-none focus:ring-2 focus:ring-ink-900 transition duration-base ${isElderMode ? 'h-14 pr-14 text-title' : 'h-12 pr-12 text-callout'}`}
                />
                <button
                    onClick={onSend}
                    disabled={!inputValue.trim()}
                    aria-label="发送"
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition duration-base enabled:active:scale-[0.94] ${isElderMode ? 'w-11 h-11' : 'w-9 h-9'} ${inputValue.trim() ? 'bg-ink-900 text-white shadow-raised hover:bg-ink-800' : 'bg-ink-100 text-ink-400'}`}
                >
                    <Send size={16} />
                </button>
            </div>
            {offerVoiceCall && (
                <button
                    type="button"
                    onClick={openVoiceCall}
                    aria-label="语音问诊通话"
                    title="打电话问诊"
                    className={`${isElderMode ? 'w-14 h-14' : 'w-12 h-12'} shrink-0 rounded-full bg-ink-900 text-white shadow-raised ring-1 ring-inset ring-white/15 flex items-center justify-center hover:bg-ink-800 active:scale-[0.94] transition duration-fast`}
                >
                    <Phone size={isElderMode ? 24 : 20} fill="currentColor" strokeWidth={0} />
                </button>
            )}
        </div>
    );
};

export default InputBar;
