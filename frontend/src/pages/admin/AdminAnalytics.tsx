import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart3, Search, Loader2, Activity, Download,
    RefreshCw, Cpu, Database, Zap, Filter,
    LineChart, PieChart, TrendingUp, Info
} from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

export const AdminAnalytics = () => {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        setRefreshing(true);
        try {
            const { data } = await api.get('/advanced/admin/analytics/');
            setLogs(data.results || data);
        } catch (error) {
            toast.error('Intelligence sync failure: Could not retrieve search telemetry.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const stats = {
        totalQueries: logs.length,
        avgHits: logs.length ? (logs.reduce((acc, l) => acc + (l.results_count || 0), 0) / logs.length).toFixed(1) : 0,
        uniqueIntents: new Set(logs.map(l => l.ai_extracted_intent)).size
    };

    if (loading && logs.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
                <Loader2 className="animate-spin text-blue-500" size={48} />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Syncing Neural Intelligence Stream...</p>
            </div>
        );
    }

    return (
        <div className="space-y-16 page-transition">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-emerald-500 mb-6 bg-emerald-500/5 w-fit px-5 py-2 rounded-full border border-emerald-500/10">
                        <Activity size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Intelligence Stream Analytics</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-4">Neural Readout.</h1>
                    <p className="text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                        Monitor natural language processing vectors, track intent extraction accuracy, and optimize discovery logic in real-time.
                    </p>
                </div>
                <div className="flex items-center gap-6">
                    <button
                        onClick={fetchAnalytics}
                        className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                    >
                        <RefreshCw size={24} className={refreshing ? 'animate-spin' : ''} />
                    </button>
                    <button className="btn-primary-premium h-16 px-10 rounded-[1.75rem] shadow-2xl shadow-blue-500/20">
                        <Download size={20} /> Export Dataset
                    </button>
                </div>
            </header>

            {/* IQ Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {[
                    { label: 'Neural Queries', value: stats.totalQueries, icon: Zap, color: '#F59E0B', desc: 'Total NL events processed' },
                    { label: 'Discovery Yield', value: stats.avgHits, icon: TrendingUp, color: '#10B981', desc: 'Average results per query' },
                    { label: 'Intent Variance', value: stats.uniqueIntents, icon: Cpu, color: '#8B5CF6', desc: 'Discreet intent classifications' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="premium-card p-10 group relative border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02]"
                    >
                        <div className="flex items-center gap-6 mb-8 relative z-10">
                            <div className="w-16 h-16 rounded-[1.75rem] flex items-center justify-center transition-all group-hover:shadow-2xl" style={{ background: `${stat.color}15`, color: stat.color }}>
                                <stat.icon size={28} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{stat.label}</p>
                                <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter mt-1">{loading ? '---' : stat.value}</p>
                            </div>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest relative z-10">{stat.desc}</p>
                        <div className="absolute bottom-0 left-0 h-1.5 w-full bg-slate-50 dark:bg-white/5">
                            <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} className="h-full" style={{ background: stat.color, opacity: 0.3 }} />
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="premium-card overflow-hidden border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.01]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b-2 border-slate-100 dark:border-white/10">
                                <th className="p-10">Raw Signal (Query)</th>
                                <th className="p-10">Neural Interpretation</th>
                                <th className="p-10">Origin Node</th>
                                <th className="p-10 text-center">Hit Count</th>
                                <th className="p-10 text-right">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {logs.map((log, i) => (
                                <motion.tr
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.02 }}
                                    key={log.id}
                                    className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors"
                                >
                                    <td className="p-10">
                                        <div className="flex items-center gap-6">
                                            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400 group-hover:bg-blue-500 group-hover:text-white transition-all shadow-sm">
                                                <Search size={18} />
                                            </div>
                                            <div>
                                                <span className="text-base font-black text-slate-900 dark:text-white tracking-tighter block mb-1">"{log.raw_query}"</span>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1 h-1 rounded-full bg-blue-500" />
                                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Signal Captured</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-10">
                                        <div className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white/5 border border-slate-800 dark:border-white/10 text-[11px] font-black text-blue-400 font-mono tracking-tighter uppercase inline-flex items-center gap-2">
                                            <Cpu size={12} className="text-blue-500" />
                                            {log.ai_extracted_intent || 'PENDING...'}
                                        </div>
                                    </td>
                                    <td className="p-10">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-500">
                                                <Database size={14} />
                                            </div>
                                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tight">{log.user || 'External Probe'}</span>
                                        </div>
                                    </td>
                                    <td className="p-10 text-center">
                                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-500 font-black text-xs border border-emerald-500/10">
                                            <Zap size={12} />
                                            {log.results_count} Vector Match
                                        </div>
                                    </td>
                                    <td className="p-10 text-right">
                                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                                            {new Date(log.created_at).toLocaleString()}
                                        </span>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {logs.length === 0 && (
                    <div className="text-center py-40 bg-slate-50/50 dark:bg-white/[0.01]">
                        <div className="w-24 h-24 rounded-[3rem] bg-white dark:bg-white/5 flex items-center justify-center mx-auto mb-10 border-2 border-slate-100 dark:border-white/10 shadow-xl">
                            <BarChart3 size={48} className="text-slate-200" />
                        </div>
                        <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 uppercase">Zero Signal Traffic.</h3>
                        <p className="text-base font-medium text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-sm mx-auto">Neural nodes are active. Awaiting incoming natural language search events for vectorization.</p>
                        <button onClick={fetchAnalytics} className="btn-primary-premium h-18 px-12 rounded-[2rem] shadow-2xl shadow-blue-500/20">
                            Force Signal Sync
                        </button>
                    </div>
                )}
            </div>

            <div className="premium-card p-10 bg-slate-900 flex flex-col xl:flex-row items-center justify-between gap-10">
                <div className="flex items-center gap-8">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-white/10 text-white flex items-center justify-center backdrop-blur-3xl shadow-2xl">
                        <LineChart size={48} />
                    </div>
                    <div>
                        <h4 className="text-2xl font-black text-white tracking-tighter uppercase mb-2">Intent Matrix Optimization.</h4>
                        <p className="text-slate-400 font-medium max-w-xl text-lg">System is monitoring query refraction and intent variance. Use these metrics to bridge the gap between consumer language and product categorization logic.</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <button className="h-16 px-10 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.3em] hover:bg-white/10 transition-all">
                        View Heatmap
                    </button>
                    <button className="h-16 px-10 rounded-2xl bg-blue-500 text-white font-black text-[10px] uppercase tracking-[0.3em] hover:scale-105 transition-all shadow-2xl shadow-blue-500/30">
                        Configure AI
                    </button>
                </div>
            </div>
        </div>
    );
};
