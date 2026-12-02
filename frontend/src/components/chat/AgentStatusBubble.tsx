import React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { AgentStep } from '../../types';
import { useGlobalStore } from '../../store/GlobalContext';

interface AgentStatusBubbleProps {
    steps: AgentStep[];
    isGenerating: boolean;
}

const Spinner = ({ size }: { size: string }) => (
    <span className={`inline-block ${size} rounded-full border-2 border-accent-400 border-t-transparent animate-spin motion-reduce:animate-none shrink-0`} />
);

const AgentStatusBubble: React.FC<AgentStatusBubbleProps> = ({ steps, isGenerating }) => {
    const { isElderMode } = useGlobalStore();
    if (steps.length === 0 && !isGenerating) return null;

    const allDone = steps.length > 0 && steps.every(s => s.isFinished);
    const latestUnfinished = steps.find(s => !s.isFinished);
    const textSize = isElderMode ? 'text-body' : 'text-caption';

    return (
        <details open={!allDone} className="group">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 shadow-raised ring-1 ring-inset transition-colors duration-base ${textSize} ${allDone
                        ? 'bg-white/95 text-ink-600 ring-ink-200/80 hover:ring-brand-200'
                        : 'bg-accent-50/95 text-accent-800 ring-accent-200/80'}`}
                >
                    {allDone ? (
                        <>
                            <Check size={13} strokeWidth={2.5} className="text-success-600" />
                            <span>已完成</span>
                            {steps.length > 0 && (
                                <span className="tabular-nums text-ink-400">· {steps.length} 步</span>
                            )}
                        </>
                    ) : (
                        <>
                            <Spinner size="w-3 h-3" />
                            <span className="font-semibold">{latestUnfinished?.content ?? '正在思考…'}</span>
                        </>
                    )}
                    {steps.length > 0 && (
                        <ChevronDown size={14} className="text-ink-400 group-open:rotate-180 transition-transform duration-base" />
                    )}
                </span>
            </summary>

            {steps.length > 0 && (
                <ol className="mt-2 ml-3.5 pl-3 border-l border-ink-200/90 space-y-1.5">
                    {steps.map(step => (
                        <li key={step.id} className={`flex items-center gap-2 ${textSize}`}>
                            {step.isFinished
                                ? <Check size={12} strokeWidth={2.5} className="text-success-600 shrink-0" />
                                : <Spinner size="w-2.5 h-2.5" />}
                            <span className={step.isFinished ? 'text-ink-500' : 'text-ink-800 font-semibold'}>{step.content}</span>
                        </li>
                    ))}
                </ol>
            )}
        </details>
    );
};

export default AgentStatusBubble;
