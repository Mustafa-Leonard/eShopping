import { motion } from 'framer-motion';
import {
    Sparkles, BarChart3, Target, TrendingUp, Cpu,
    PieChart, Activity, Zap, Shield, Search,
    ArrowUpRight, Layers, MessageSquare, BrainCircuit
} from 'lucide-react';

const AdminAIControl = () => {
    return (
        <div className="space-y-16 page-transition">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-purple-600 mb-6 bg-purple-600/5 w-fit px-5 py-2 rounded-full border border-purple-600/10">
                        <BrainCircuit size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Neural Architecture Control</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-4">AI Cognition.</h1>
                    <p className="text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                        Monitor recommendation performance, calibrate user intent extraction accuracy, and oversee the health of global autonomous discovery modules.
                    </p>
                </div>
                <div className="flex items-center gap-4 px-8 py-4 rounded-[2rem] bg-emerald-500/5 border-2 border-emerald-500/10 text-emerald-600 font-black text-[10px] uppercase tracking-[0.3em] shadow-2xl shadow-emerald-500/5">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    Neural Core Status: Fully Operational
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-10">
                {[
                    { label: 'Click-Through Yield', value: '24.8%', icon: Target, trend: '+4.2%', color: '#3B82F6' },
                    { label: 'Conversion Lift', value: '18.2%', icon: TrendingUp, trend: '+1.5%', color: '#10B981' },
                    { label: 'Cognition Accuracy', value: '96.4%', icon: Cpu, trend: 'STABLE', color: '#8B5CF6' },
                    { label: 'Mean Response', value: '142ms', icon: Activity, trend: '-12ms', color: '#F59E0B' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="premium-card p-10 group relative border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] hover:border-blue-500/20 transition-all shadow-2xl shadow-black/[0.02]"
                    >
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <div className="w-16 h-16 rounded-[1.75rem] flex items-center justify-center transition-all group-hover:shadow-2xl" style={{ background: `${stat.color}15`, color: stat.color }}>
                                <stat.icon size={28} />
                            </div>
                            <div className="flex flex-col items-end">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${stat.trend.startsWith('+') ? 'text-emerald-500' : stat.trend.startsWith('-') ? 'text-rose-500' : 'text-blue-500'}`}>{stat.trend}</span>
                                <div className="h-1 w-8 bg-slate-100 dark:bg-white/5 mt-2 rounded-full overflow-hidden">
                                    <motion.div initial={{ x: '-100%' }} animate={{ x: '0' }} className="h-full w-full" style={{ background: stat.color }} />
                                </div>
                            </div>
                        </div>
                        <p className="text-4xl font-black mb-2 text-slate-900 dark:text-white tracking-tighter leading-none">{stat.value}</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] leading-none">{stat.label}</p>
                        <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                            <stat.icon size={120} />
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                <div className="premium-card p-12 bg-white dark:bg-white/[0.02] border-2 border-slate-50 dark:border-white/5 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-12 relative z-10">
                        <div>
                            <h3 className="text-2xl font-black flex items-center gap-4 text-slate-900 dark:text-white tracking-tighter uppercase"><BarChart3 size={24} className="text-blue-500" /> Recommendation Performance</h3>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-2">Vector distribution across algorithms</p>
                        </div>
                        <PieChart size={32} className="text-slate-200 dark:text-white/10" />
                    </div>
                    <div className="space-y-10 relative z-10">
                        {[
                            { item: 'Personalized Vectors', val: 85, color: '#3B82F6' },
                            { item: 'Related Discovery', val: 62, color: '#8B5CF6' },
                            { item: 'Trend Signal Analysis', val: 41, color: '#F59E0B' },
                            { item: 'Novelty Insertion', val: 19, color: '#10B981' },
                        ].map((alg, i) => (
                            <div key={i} className="space-y-4 group/alg">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.3em]">
                                    <span className="text-slate-400 group-hover/alg:text-blue-500 transition-colors">{alg.item}</span>
                                    <div className="flex items-center gap-3">
                                        <span className="text-slate-900 dark:text-white">{alg.val}% Impact</span>
                                        <ArrowUpRight size={12} className="text-slate-300 group-hover/alg:text-blue-500" />
                                    </div>
                                </div>
                                <div className="h-3 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden border border-slate-200/50 dark:border-white/5">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${alg.val}%` }}
                                        transition={{ duration: 1, delay: i * 0.1 }}
                                        className="h-full rounded-full shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                                        style={{ background: `linear-gradient(90deg, ${alg.color}, ${alg.color}80)` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="premium-card p-0 bg-white dark:bg-white/[0.02] border-2 border-slate-50 dark:border-white/5 overflow-hidden flex flex-col shadow-2xl shadow-black/[0.02]">
                    <div className="p-12 border-b-2 border-slate-50 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.02]">
                        <div className="flex items-center gap-4 mb-3">
                            <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
                                <Search size={20} />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">User Intent Insights</h3>
                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Real-time analysis of cognitive search patterns</p>
                            </div>
                        </div>
                    </div>
                    <div className="divide-y-2 divide-slate-50 dark:divide-white/5 flex-grow overflow-y-auto max-h-[500px] custom-scrollbar">
                        {[
                            { user: 'ID-9921', action: 'Bulk Wishlist Update', detect: 'Frequent interaction detected', risk: 'LOW THREAT' },
                            { user: 'ID-1052', action: 'Rapid Search Queries', detect: 'Multiple searches in short period', risk: 'MEDIUM SIGNAL' },
                            { user: 'ID-0021', action: 'Price Comparison Scan', detect: 'Checking multiple variations', risk: 'NORMAL BEHAVIOR' },
                            { user: 'ID-8822', action: 'Neural Loop Detected', detect: 'High-frequency intent switches', risk: 'ANOMALY ALERT' },
                        ].map((log, i) => (
                            <div key={i} className="p-8 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors group/log">
                                <div className="flex items-center gap-6">
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400 group-hover/log:border-blue-500/30 transition-all">
                                        <Zap size={20} className="group-hover/log:text-blue-500" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <p className="text-base font-black text-slate-900 dark:text-white tracking-tighter uppercase">{log.action}</p>
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5">{log.user}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1.5">{log.detect}</p>
                                    </div>
                                </div>
                                <div className={`text-[9px] font-black px-4 py-2 rounded-xl border-2 uppercase tracking-[0.2em] shadow-sm ${log.risk.includes('ANOMALY') ? 'border-rose-500/20 text-rose-500 bg-rose-500/5' :
                                        log.risk.includes('MEDIUM') ? 'border-amber-500/20 text-amber-500 bg-amber-500/5' :
                                            'border-slate-100 dark:border-white/10 text-slate-400 bg-slate-50 dark:bg-white/5'
                                    }`}>
                                    {log.risk}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Neural System Footer */}
            <div className="premium-card p-12 bg-slate-900 border-2 border-slate-800 flex flex-col xl:flex-row items-center justify-between gap-12 group">
                <div className="flex items-center gap-10">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shadow-2xl group-hover:rotate-12 transition-transform duration-500">
                        <Layers size={48} />
                    </div>
                    <div>
                        <h4 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">Autonomous Discovery Pipeline.</h4>
                        <p className="text-slate-400 font-medium max-w-2xl text-lg leading-relaxed">The neural engine is currently processing <span className="text-blue-400 font-bold">142,000+ vector paths</span> per hour. Discovery yield is currently at peak optimization across all geographical quadrants.</p>
                    </div>
                </div>
                <div className="flex gap-6 shrink-0">
                    <button className="h-18 px-10 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/10 transition-all outline-none">
                        Cognitive Logs
                    </button>
                    <button className="h-18 px-12 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-blue-500/30">
                        Recalibrate Core
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminAIControl;
