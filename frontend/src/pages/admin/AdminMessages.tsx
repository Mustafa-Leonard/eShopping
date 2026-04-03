import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail, CheckCircle, MessageSquare, User, Clock,
    Trash2, RefreshCw, Activity, Filter, ArrowRight,
    Search, CheckCircle2, Inbox, Send, AlertCircle
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { supportAPI, extractErrorMessage } from '../../services/api';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

interface SupportMessage {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    is_resolved: boolean;
    created_at: string;
}

export const AdminMessages = () => {
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');

    const fetchMessages = async () => {
        setRefreshing(true);
        try {
            const { data } = await supportAPI.adminMessages();
            setMessages(Array.isArray(data) ? data : data.results || []);
        } catch (error) {
            toast.error('Sync error: Could not obtain communication readout.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    const handleResolve = async (id: string) => {
        try {
            await supportAPI.resolveMessage(id);
            toast.success('Protocol update: Signal marked as resolved.');
            setMessages(messages.map(m => m.id === id ? { ...m, is_resolved: true } : m));
        } catch (error) {
            toast.error(extractErrorMessage(error));
        }
    };

    const filtered = messages.filter(m => {
        if (filter === 'pending') return !m.is_resolved;
        if (filter === 'resolved') return m.is_resolved;
        return true;
    });

    if (loading && messages.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
                <Loader2 className="animate-spin text-blue-500" size={48} />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Syncing Communication Nodes...</p>
            </div>
        );
    }

    return (
        <div className="space-y-16 page-transition">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-emerald-500 mb-6 bg-emerald-500/5 w-fit px-5 py-2 rounded-full border border-emerald-500/10">
                        <MessageSquare size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Integrated Communication Matrix</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-4">Support Signals.</h1>
                    <p className="text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                        Monitor incoming customer inquiries, manage resolved protocols, and oversee direct bridge communication across the operational grid.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-4 px-6 py-2.5 bg-blue-500/5 border-2 border-blue-500/10 rounded-[1.5rem] shadow-2xl shadow-blue-500/5">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">
                            {messages.filter(m => !m.is_resolved).length} Unresolved Signals
                        </span>
                    </div>
                    <button
                        onClick={fetchMessages}
                        className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                    >
                        <RefreshCw size={24} className={refreshing ? 'animate-spin' : ''} />
                    </button>
                    <div className="relative group">
                        <Filter size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-focus-within:text-blue-500 transition-colors" />
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value as any)}
                            className="h-16 pl-14 pr-12 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 font-black text-[10px] uppercase tracking-widest text-slate-600 dark:text-slate-300 focus:outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer"
                        >
                            <option value="all">Global Stream</option>
                            <option value="pending">Critical Nodes</option>
                            <option value="resolved">Archived Signals</option>
                        </select>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 gap-10">
                <AnimatePresence mode="popLayout" initial={false}>
                    {filtered.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-40 premium-card bg-slate-50/50 dark:bg-white/[0.01] border-dashed border-4 border-slate-100 dark:border-white/10"
                        >
                            <div className="w-24 h-24 rounded-[3rem] bg-white dark:bg-white/5 flex items-center justify-center mx-auto mb-10 border-2 border-slate-100 dark:border-white/10 shadow-xl">
                                <Inbox size={48} className="text-slate-200" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 uppercase">No Signals Detected.</h3>
                            <p className="text-base font-medium text-slate-500 max-w-sm mx-auto leading-relaxed">Communication node is currently silent. Cross-referencing current filters with global communication stream.</p>
                        </motion.div>
                    ) : (
                        filtered.map((m, i) => (
                            <motion.div
                                key={m.id}
                                layout
                                initial={{ opacity: 0, y: 40 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: i * 0.05 }}
                                className={`premium-card p-10 lg:p-12 group relative border-2 bg-white dark:bg-white/[0.02] hover:border-blue-500/20 transition-all hover:shadow-2xl hover:shadow-blue-500/5 ${!m.is_resolved ? 'border-blue-500 shadow-2xl shadow-blue-500/5' : 'border-slate-50 dark:border-white/5'}`}
                            >
                                <div className="flex flex-col xl:flex-row gap-12">
                                    <div className="flex-1 space-y-10">
                                        <div className="flex flex-wrap items-center gap-4">
                                            <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-[0.2em] border border-slate-200 dark:border-white/10 group-hover:bg-blue-500/5 group-hover:border-blue-500/20 transition-all">
                                                <User size={14} className="text-blue-500" />
                                                {m.name}
                                            </div>
                                            <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-[0.2em] border border-slate-200 dark:border-white/10">
                                                <Mail size={14} className="text-blue-500" />
                                                {m.email}
                                            </div>
                                            <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-[0.2em] border border-slate-200 dark:border-white/10">
                                                <Clock size={14} className="text-blue-500" />
                                                {format(new Date(m.created_at), 'MMM dd, yyyy HH:mm')}
                                            </div>
                                            {m.is_resolved && (
                                                <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-emerald-500/5 text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] border border-emerald-500/20">
                                                    <CheckCircle2 size={14} />
                                                    ARCHIVED SIGNAL
                                                </div>
                                            )}
                                        </div>

                                        <div className="relative">
                                            <div className="absolute -left-12 top-0 bottom-0 w-1.5 bg-blue-500/10 rounded-full group-hover:bg-blue-500 transition-colors" />
                                            <h3 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 uppercase leading-tight group-hover:text-blue-500 transition-colors">
                                                {m.subject}
                                            </h3>
                                            <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed whitespace-pre-wrap max-w-4xl">
                                                {m.message}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-6 pt-6 relative z-10">
                                            {!m.is_resolved ? (
                                                <>
                                                    <button
                                                        onClick={() => handleResolve(m.id)}
                                                        className="h-16 px-10 rounded-[1.5rem] bg-blue-600 text-white font-black text-[10px] uppercase tracking-[0.4em] shadow-2xl shadow-blue-500/30 hover:scale-[1.03] active:scale-95 transition-all flex items-center gap-3"
                                                    >
                                                        <CheckCircle2 size={18} /> Archive Signal
                                                    </button>
                                                    <a
                                                        href={`mailto:${m.email}?subject=Re: ${m.subject}`}
                                                        className="h-16 px-10 rounded-[1.5rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-slate-900 hover:text-white transition-all flex items-center gap-3 shadow-xl"
                                                    >
                                                        <Send size={18} /> Transmit Response
                                                    </a>
                                                </>
                                            ) : (
                                                <button className="h-16 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-400 font-black text-[10px] uppercase tracking-[0.4em] flex items-center gap-3 cursor-not-allowed border-2 border-transparent">
                                                    <AlertCircle size={18} /> Protocol Closed
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="xl:w-64 shrink-0 flex items-center justify-center">
                                        <div className="w-full aspect-square rounded-[3.5rem] bg-slate-50 dark:bg-white/5 border-4 border-slate-100 dark:border-white/10 flex items-center justify-center text-slate-200 dark:text-white/10 group-hover:border-blue-500/20 group-hover:text-blue-500/20 transition-all">
                                            <MessageSquare size={120} />
                                        </div>
                                    </div>
                                </div>
                                {!m.is_resolved && (
                                    <div className="absolute top-10 right-10 w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)] border-4 border-white dark:border-slate-900" />
                                )}
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

const Loader2 = ({ className, size }: { className?: string, size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
);

export default AdminMessages;
