import { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { chatbotAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

export const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen && !sessionId) {
            initSession();
        }
        scrollToBottom();
    }, [isOpen, messages]);

    const initSession = async () => {
        setLoading(true);
        try {
            const storedSession = localStorage.getItem('ai_chat_session');
            const { data } = await chatbotAPI.createSession(storedSession || undefined);
            setSessionId(data.session_id);
            setMessages(data.messages || []);
            localStorage.setItem('ai_chat_session', data.session_id);
        } catch (error) {
            console.error('Chat init fail:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !sessionId) return;

        const userMsg = { id: Date.now(), sender: 'user', message: input.trim(), created_at: new Date().toISOString() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const { data } = await chatbotAPI.sendMessage(sessionId, userMsg.message);
            setMessages(prev => [...prev, data]);
        } catch (error) {
            console.error('Chat send fail:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-20 right-0 w-[400px] max-w-[calc(100vw-48px)] h-[600px] max-h-[calc(100vh-120px)] bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl shadow-lg flex flex-col overflow-hidden transition-colors"
                    >
                        {/* Header */}
                        <div className="px-5 py-4 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center border border-[var(--accent)]/10">
                                    <MessageSquare size={20} className="text-[var(--accent)]" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[var(--text-primary)]">Product Support</h3>
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
                                        <p className="text-[10px] text-[var(--success)] font-bold uppercase tracking-wider">Online</p>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-8 h-8 rounded-lg hover:bg-[var(--border)] flex items-center justify-center text-[var(--text-muted)] transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar bg-[var(--bg-main)]/30">
                            {messages.length === 0 && (
                                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3 opacity-40">
                                    <MessageSquare size={32} className="text-[var(--text-muted)]" />
                                    <p className="text-xs font-medium">How can we help you today?</p>
                                </div>
                            )}
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[80%] p-3.5 px-4 rounded-xl text-sm leading-relaxed ${msg.sender === 'user'
                                        ? 'bg-[var(--accent)] text-white'
                                        : 'bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)]'
                                        }`}>
                                        {msg.message}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex justify-start">
                                    <div className="bg-[var(--bg-surface)] border border-[var(--border)] p-3 px-4 rounded-xl flex items-center gap-2">
                                        <div className="flex gap-1">
                                            <div className="w-1 h-1 bg-[var(--accent)] rounded-full animate-bounce [animation-delay:-0.3s]" />
                                            <div className="w-1 h-1 bg-[var(--accent)] rounded-full animate-bounce [animation-delay:-0.15s]" />
                                            <div className="w-1 h-1 bg-[var(--accent)] rounded-full animate-bounce" />
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSend} className="p-4 border-t border-[var(--border)] bg-[var(--bg-surface)]">
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Type your message..."
                                    className="input-field py-2.5"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim() || loading}
                                    className="w-10 h-10 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition-all disabled:opacity-30 flex-shrink-0"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all border ${isOpen
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border)]'
                    : 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    }`}
            >
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.div key="close" initial={{ opacity: 0, rotate: 90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: -90 }}>
                            <X size={24} />
                        </motion.div>
                    ) : (
                        <motion.div key="open" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.5 }}>
                            <MessageSquare size={24} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </button>
        </div>
    );
};
