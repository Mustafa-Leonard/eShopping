import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, RefreshCw, Smartphone, Laptop, Cpu, Headphones } from 'lucide-react';
import api from '../services/api';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

const AIAssistant = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Hello! I'm your EShopping assistant. I can help you find products, compare features, or answer questions about our electronics. How can I assist you today?",
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg: Message = { role: 'user', content: input, timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const { data } = await api.post('/chatbot/chat/', { message: input });
            const assistantMsg: Message = {
                role: 'assistant',
                content: data.response || "I'm sorry, I encountered an error. Could you please rephrase that?",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, assistantMsg]);
        } catch (error) {
            const errorMsg: Message = {
                role: 'assistant',
                content: "I'm having trouble connecting to the system right now. Please try again in a few moments.",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    const suggestedInquiries = [
        { label: "Phone recommendations", icon: Smartphone },
        { label: "Laptop for video editing", icon: Laptop },
        { label: "Best audio gear", icon: Headphones },
        { label: "Gaming components", icon: Cpu },
    ];

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 flex flex-col items-center">
            <div className="w-full max-w-4xl flex-1 flex flex-col bg-white rounded-3xl border shadow-xl overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b flex items-center justify-between bg-slate-50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                            <Bot size={28} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">Shopping Assistant</h1>
                            <div className="flex items-center gap-2 text-[10px] text-emerald-500 font-bold uppercase tracking-widest">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Online & Ready
                            </div>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-4 text-xs text-muted font-medium">
                        <span>Powered by AI</span>
                        <div className="w-px h-8 bg-slate-200" />
                        <span>v1.2</span>
                    </div>
                </div>

                {/* Chat History */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-6 space-y-8"
                >
                    <AnimatePresence initial={false}>
                        {messages.map((msg, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`flex items-start gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-slate-100 text-primary'}`}>
                                        {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                                    </div>
                                    <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                                        ? 'bg-primary/5 border border-primary/20 text-slate-900 rounded-tr-none'
                                        : 'bg-slate-50 border text-slate-900 rounded-tl-none'
                                        }`}>
                                        {msg.content}
                                        <div className={`text-[9px] mt-2 font-bold uppercase tracking-wider ${msg.role === 'user' ? 'text-primary' : 'text-slate-400'}`}>
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                        {loading && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-primary">
                                        <RefreshCw size={18} className="animate-spin" />
                                    </div>
                                    <div className="px-5 py-3 bg-slate-50 border rounded-2xl rounded-tl-none">
                                        <div className="flex gap-1">
                                            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
                                            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
                                            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Suggestions */}
                {messages.length < 3 && (
                    <div className="px-6 py-4 border-t bg-slate-50">
                        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                            {suggestedInquiries.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => setInput(`Give me some ${s.label.toLowerCase()}`)}
                                    className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl bg-white border hover:border-primary hover:text-primary transition-all text-xs font-semibold"
                                >
                                    <s.icon size={12} />
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="p-6 bg-white border-t">
                    <form onSubmit={handleSendMessage} className="relative">
                        <div className="relative flex items-center bg-slate-50 border rounded-2xl p-2 pr-4">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type your message here..."
                                className="flex-1 bg-transparent border-none focus:outline-none px-4 py-3 text-sm font-medium"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                className="btn-primary p-3 rounded-xl disabled:opacity-50"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                        <p className="mt-3 text-[10px] text-muted text-center flex items-center justify-center gap-2">
                            <Sparkles size={10} className="text-primary" />
                            Our AI helps you find the best products based on your needs.
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AIAssistant;
