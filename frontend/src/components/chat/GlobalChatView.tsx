import { useEffect, useRef } from 'react';
import { useGlobalStore } from '../../store/GlobalContext';
import AgentStatusBubble from './AgentStatusBubble';
import ChatCardRenderer from './ChatCardRenderer';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import brandAvatar from '../../assets/icons/brand-avatar.webp';

const GlobalChatView = () => {
    const { isElderMode, messages } = useGlobalStore();
    const chatEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom on new messages (skip initial mount so idle hero stays at top)
    const mountedRef = useRef(false);
    useEffect(() => {
        if (!mountedRef.current) {
            mountedRef.current = true;
            return;
        }
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, [messages]);

    return (
        <div className="px-4 pt-2.5 pb-2 space-y-4">
            {messages.map((msg) => {
                const hasTextOrGenerating = msg.text || msg.isGenerating;

                return (
                    <div key={msg.id} className="w-full flex flex-col space-y-2.5 animate-rise motion-reduce:animate-none">
                        {/* 1. Agent Status Steps (Left aligned) */}
                        {msg.role === 'assistant' && (msg.isGenerating || (msg.steps && msg.steps.length > 0)) && (
                            <div className="flex justify-start">
                                <div className="max-w-[90%]">
                                    <AgentStatusBubble
                                        steps={msg.steps || []}
                                        isGenerating={msg.isGenerating ?? false}
                                    />
                                </div>
                            </div>
                        )}

                        {/* 2. Structured Result & Context Cards (Full column width, aligned with Home cards) */}
                        {msg.cards && msg.cards.length > 0 && (
                            <div className="flex flex-col space-y-3 w-full">
                                {msg.cards.map((card, idx) => (
                                    <div key={idx} className="w-full">
                                        <ChatCardRenderer payload={card} />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* 3. Message Text Bubble (User: Right, Assistant: Left with brand emblem) */}
                        {hasTextOrGenerating && (
                            <div className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'assistant' && (
                                    <img
                                        src={brandAvatar}
                                        alt=""
                                        aria-hidden="true"
                                        className="w-7 h-7 mt-0.5 rounded-full object-cover shadow-raised ring-1 ring-ink-900/10 shrink-0 select-none"
                                    />
                                )}
                                <div
                                    className={`max-w-[85%] px-4 py-3 rounded-card overflow-hidden ${msg.role === 'user'
                                        ? 'bg-gradient-to-br from-brand-600 to-brand-800 text-white rounded-tr-control shadow-raised ring-1 ring-inset ring-white/20'
                                        : 'surface-card text-ink-800 rounded-tl-control ring-1 ring-inset ring-ink-200/75'
                                        } ${isElderMode ? 'text-headline' : 'text-callout'}`}
                                >
                                    {msg.text ? (
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                                                ul: ({ children }) => (
                                                    <ul className={`list-disc pl-5 mb-2 space-y-1 ${msg.role === 'user' ? 'marker:text-brand-200' : 'marker:text-brand-600'}`}>
                                                        {children}
                                                    </ul>
                                                ),
                                                ol: ({ children }) => (
                                                    <ol className={`list-decimal pl-5 mb-2 space-y-1 ${msg.role === 'user' ? 'marker:text-brand-200' : 'marker:text-brand-700'}`}>
                                                        {children}
                                                    </ol>
                                                ),
                                                li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                                                strong: ({ children }) => (
                                                    <strong className={`font-semibold ${msg.role === 'user' ? 'text-white' : 'text-brand-800'}`}>
                                                        {children}
                                                    </strong>
                                                ),
                                                h3: ({ children }) => <h3 className="font-display font-semibold text-title mt-3 mb-1.5 text-ink-900">{children}</h3>,
                                            }}
                                        >
                                            {msg.text}
                                        </ReactMarkdown>
                                    ) : (
                                        <span className="inline-flex gap-1.5 items-center h-6 px-1" aria-label="正在输入">
                                            <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce motion-reduce:animate-none [animation-delay:0ms]" />
                                            <span className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-bounce motion-reduce:animate-none [animation-delay:150ms]" />
                                            <span className="w-1.5 h-1.5 bg-brand-600 rounded-full animate-bounce motion-reduce:animate-none [animation-delay:300ms]" />
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
            <div ref={chatEndRef} className="h-4" aria-hidden />
        </div>
    );
};

export default GlobalChatView;
