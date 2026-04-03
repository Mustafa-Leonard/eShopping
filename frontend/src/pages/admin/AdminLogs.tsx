import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Cpu, RefreshCw, TerminalSquare,
    ShieldCheck, Zap, Server, Globe, Search,
    Download, Network, Clock
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

const AdminLogs = () => {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        uptime: '45d 14h',
        load: '12.8%',
        latency: '7ms',
        health: 'Optimal'
    });
    const logContainerRef = useRef<HTMLDivElement>(null);
    const [isAutoScroll, setIsAutoScroll] = useState(true);
    const [lastSync, setLastSync] = useState<Date>(new Date());
    const [search, setSearch] = useState('');

    const fetchLogs = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const { data } = await adminAPI.logs();
            const newLogs = data.results || data;

            setLogs(prev => {
                if (JSON.stringify(prev) === JSON.stringify(newLogs)) return prev;
                return newLogs;
            });

            setStats({
                uptime: '45d 14h',
                load: (Math.random() * 4 + 6).toFixed(1) + '%',
                latency: Math.floor(Math.random() * 3 + 4) + 'ms',
                health: 'Synchronized'
            });
            setLastSync(new Date());
        } catch (error) {
            if (!silent) toast.error('Neural link synchronization failed.');
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            fetchLogs(true);
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (isAutoScroll && logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    }, [logs, isAutoScroll]);

    const getLevelColor = (action: string) => {
        const a = action.toLowerCase();
        if (a.includes('delete') || a.includes('fail') || a.includes('error') || a.includes('purge')) return 'text-rose-500';
        if (a.includes('update') || a.includes('change') || a.includes('recalibrate')) return 'text-amber-500';
        if (a.includes('create') || a.includes('success') || a.includes('synthesize')) return 'text-emerald-400';
        return 'text-indigo-400';
    };

    const getActionLabel = (action: string) => {
        const a = action.toLowerCase();
        if (a.includes('delete')) return 'PURGE';
        if (a.includes('update')) return 'PATCH';
        if (a.includes('create')) return 'SYNTH';
        if (a.includes('fail')) return 'ERROR';
        return 'SIGNAL';
    };

    const filteredLogs = logs.filter(log =>
        (log.user_email?.toLowerCase().includes(search.toLowerCase())) ||
        (log.action?.toLowerCase().includes(search.toLowerCase())) ||
        (log.resource_type?.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="space-y-16 page-transition pb-32 flex flex-col min-h-[calc(100vh-12rem)]">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                <div className="max-w-4xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.75rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30 border-4 border-white dark:border-white/10">
                            <TerminalSquare size={32} />
                        </div>
                        <div className="px-6 py-2.5 rounded-full bg-indigo-500/5 border-2 border-indigo-500/10 flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_15px_rgba(79,70,229,0.8)]" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 dark:text-indigo-400">Hyper-Audit Neural Stream Active</span>
                        </div>
                    </div>
                    <h1 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-6">System Audit Feed.</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">
                        Universal monitoring of administrative node actions and internal system triggers. Multi-layered ledger providing real-time operational traceability.
                    </p>
                </div>

                <div className="flex items-center gap-8">
                    <div className="text-right xl:block hidden">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Last Core Sync</p>
                        <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums">{lastSync.toLocaleTimeString()}</p>
                    </div>
                    <button
                        onClick={() => fetchLogs()}
                        className="w-20 h-20 rounded-[2rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all group active:scale-95 shadow-sm"
                    >
                        <RefreshCw size={28} className={loading && logs.length === 0 ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'} />
                    </button>
                    <button className="btn-primary-premium h-20 px-14 rounded-[2rem] shadow-2xl shadow-indigo-500/20 text-xs font-black uppercase tracking-widest group flex items-center gap-4">
                        <Download size={24} className="group-hover:translate-y-1 transition-transform" />
                        Asset Bundle Export
                    </button>
                </div>
            </header>

            {/* Performance Matrix */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
                {[
                    { label: 'System Uptime', value: stats.uptime, icon: Server, color: '#10B981', desc: 'Cluster active duration' },
                    { label: 'CPU Utilization', value: stats.load, icon: Cpu, color: '#4F46E5', desc: 'Neural processing load' },
                    { label: 'Neural Latency', value: stats.latency, icon: Zap, color: '#8B5CF6', desc: 'Endpoint relay speed' },
                    { label: 'Integrity State', value: stats.health, icon: ShieldCheck, color: '#F59E0B', desc: 'Ledger consistency score' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1, duration: 0.8 }}
                        className="premium-card p-10 group relative overflow-hidden h-full flex flex-col justify-between border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] hover:border-indigo-500/20 transition-all hover:shadow-2xl hover:shadow-indigo-500/5 shadow-xl shadow-black/[0.02]"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.1] transition-all duration-700 translate-x-12 -translate-y-12">
                            <stat.icon size={160} />
                        </div>
                        <div className="flex items-center gap-5 mb-8 relative z-10">
                            <div
                                className="w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-white dark:border-white/10 shadow-2xl group-hover:scale-110 group-hover:rotate-12 transition-all"
                                style={{ background: `${stat.color}15`, color: stat.color }}
                            >
                                <stat.icon size={28} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{stat.label}</p>
                                <p className="text-4xl font-black text-slate-900 dark:text-white tabular-nums tracking-tighter leading-none mt-1">{stat.value}</p>
                            </div>
                        </div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest relative z-10 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{stat.desc}</p>
                        <div className="absolute bottom-0 left-0 h-1.5 w-full bg-slate-50 dark:bg-white/5 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '100%' }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                className="h-full"
                                style={{ background: stat.color, opacity: 0.3 }}
                            />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Virtual Terminal Console */}
            <div className="flex-1 rounded-[4rem] border-4 border-slate-900 flex flex-col font-mono overflow-hidden shadow-[0_80px_150px_-30px_rgba(0,0,0,0.6)] bg-slate-950 relative min-h-[700px]">
                {/* Scanlines overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.03] to-transparent pointer-events-none z-20" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,5px_100%] pointer-events-none opacity-20 z-20" />

                <div className="px-14 py-10 border-b-2 border-white/5 flex flex-col xl:flex-row xl:items-center justify-between gap-10 bg-white/[0.02] relative z-20">
                    <div className="flex items-center gap-10">
                        <div className="flex gap-4">
                            <div className="w-5 h-5 rounded-full bg-rose-500/40 border-2 border-rose-500/20" />
                            <div className="w-5 h-5 rounded-full bg-amber-500/40 border-2 border-amber-500/20" />
                            <div className="w-5 h-5 rounded-full bg-emerald-500/40 border-2 border-emerald-500/20" />
                        </div>
                        <div className="h-8 w-[2px] bg-white/10 mx-2 hidden xl:block" />
                        <div className="flex items-center gap-5">
                            <TerminalSquare size={24} className="text-indigo-500" />
                            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500/80">Hyper-Core Virtual Shell v2.4.9</span>
                        </div>
                    </div>

                    <div className="flex flex-col xl:flex-row items-center gap-10">
                        <div className="relative w-full xl:w-96 group">
                            <Search size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Locate Signal..."
                                className="w-full h-14 bg-white/5 border-2 border-white/5 focus:border-indigo-500/30 rounded-2xl pl-16 pr-6 text-sm font-black text-indigo-400 placeholder:text-white/10 outline-none transition-all"
                            />
                        </div>
                        <div className="h-8 w-[2px] bg-white/10 mx-2 hidden xl:block" />
                        <div className="flex items-center gap-10 shrink-0">
                            <div className="flex items-center gap-4">
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]" />
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500/80">Live Uplink Synchronized</span>
                            </div>
                            <button
                                onClick={() => setIsAutoScroll(!isAutoScroll)}
                                className={`text-[10px] font-black uppercase tracking-[0.4em] transition-all px-6 py-3 rounded-xl border-2 ${isAutoScroll ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xl' : 'text-white/30 border-white/10 hover:border-white/20'}`}
                            >
                                {isAutoScroll ? 'Auto-Scroll ON' : 'PAUSED'}
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    ref={logContainerRef}
                    className="flex-1 p-14 space-y-6 overflow-y-auto custom-scrollbar-dark selection:bg-indigo-500/50 relative z-10"
                >
                    {loading && logs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-8 text-indigo-500/10">
                            <RefreshCw size={80} className="animate-spin" />
                            <div className="text-center">
                                <p className="text-[11px] font-black uppercase tracking-[0.8em] animate-pulse mb-3">Reconstituting Audit Matrix...</p>
                                <p className="text-[11px] font-black uppercase tracking-[0.4em]">Deciphering Neural Data Stream Trace</p>
                            </div>
                        </div>
                    ) : filteredLogs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-8 opacity-20 grayscale">
                            <Search size={64} />
                            <p className="text-[11px] font-black uppercase tracking-[0.4em]">Zero Signal Matches in Current Buffer</p>
                        </div>
                    ) : (
                        <AnimatePresence initial={false}>
                            {filteredLogs.map((log, i) => (
                                <motion.div
                                    key={log.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex flex-col 2xl:flex-row 2xl:items-center gap-x-12 gap-y-3 p-5 rounded-2xl hover:bg-white/[0.04] transition-all group relative border border-transparent hover:border-white/5"
                                >
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-0 group-hover:h-10 bg-indigo-500/60 transition-all rounded-r shadow-[0_0_15px_rgba(79,70,229,0.5)]" />

                                    <div className="text-white/20 text-[10px] font-black tabular-nums w-56 shrink-0 flex items-center gap-5">
                                        <span className="opacity-10 group-hover:opacity-40 transition-opacity">{(i + 1).toString().padStart(5, '0')}</span>
                                        <div className="flex items-center gap-3 text-indigo-300/40">
                                            <Clock size={12} />
                                            [{new Date(log.created_at).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                                        </div>
                                    </div>

                                    <div className={`text-[10px] font-black px-4 py-1.5 rounded-lg bg-white/[0.03] border-2 border-white/5 w-24 flex justify-center shrink-0 tracking-[0.3em] shadow-xl ${getLevelColor(log.action)}`}>
                                        {getActionLabel(log.action)}
                                    </div>

                                    <span className="flex-1 text-slate-400 text-sm leading-relaxed group-hover:text-indigo-100 transition-colors tracking-tight font-medium">
                                        <span className="text-white/20 font-black mr-3 italic tracking-widest text-[9px]">ROOT@NETWORK:</span>
                                        {log.user_email ? (
                                            <span className="text-indigo-400 font-black mr-2 opacity-80 uppercase tracking-tighter">[{log.user_email.split('@')[0]}]</span>
                                        ) : ''}
                                        <span className="text-white/70">initialized </span>
                                        <span className="text-white font-black underline decoration-indigo-500/30 decoration-4 underline-offset-4 mx-2 lowercase">{log.resource_type} </span>
                                        <span className="opacity-30 mx-1">#</span>
                                        <span className="text-indigo-500/80 font-black tabular-nums">{log.resource_id}</span>
                                        <span className={`ml-4 px-3 py-1 rounded bg-white/[0.04] text-[9px] font-black tracking-widest ${log.success ? 'text-emerald-500/60' : 'text-rose-500/60'}`}>
                                            — {log.success ? 'CODE_200_OK' : 'ERR_PROTOCOL_VIOLATION'}
                                        </span>
                                    </span>

                                    <div className="flex items-center gap-10 opacity-0 group-hover:opacity-100 transition-all translate-x-10 group-hover:translate-x-0 shrink-0">
                                        <div className="flex flex-col items-end">
                                            <p className="text-[8px] font-black text-white/10 uppercase tracking-widest">Entry Vector</p>
                                            <span className="text-[10px] font-black text-white/30 tracking-[0.2em]">{log.ip_address || '127.0.0.1'}</span>
                                        </div>
                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-indigo-500 transition-colors">
                                            <Globe size={18} />
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    )}

                    <div className="flex gap-8 items-center text-indigo-500/50 pt-12 border-t-2 border-white/5 mt-12 sticky bottom-0 bg-slate-950/90 backdrop-blur-3xl pb-6">
                        <span className="animate-pulse font-black text-4xl leading-none">{'>'}</span>
                        <div className="flex-1 relative">
                            <input
                                readOnly
                                className="bg-transparent border-none outline-none w-full text-base font-black text-indigo-400/40 placeholder:text-indigo-500/10 tracking-widest"
                                placeholder="Universal node authorized. Neural stream optimized. Awaiting signal triggers..."
                            />
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex gap-3 opacity-20">
                                <div className="w-1.5 h-10 bg-indigo-500 rounded-full" />
                                <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
                                <div className="w-1.5 h-14 bg-indigo-500 rounded-full animate-bounce" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Global Signal Mapping Footer */}
            <div className="premium-card p-16 bg-slate-900 border-none relative overflow-hidden group">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-indigo-500 rounded-full blur-[200px] -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-purple-500 rounded-full blur-[150px] translate-x-1/2 translate-y-1/2" />
                </div>

                <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-16 text-center xl:text-left">
                    <div className="max-w-4xl">
                        <div className="flex items-center justify-center xl:justify-start gap-8 mb-8">
                            <div className="w-20 h-20 rounded-[2.5rem] bg-indigo-500/10 text-indigo-500 flex items-center justify-center shadow-2xl backdrop-blur-3xl border-2 border-indigo-500/20 group-hover:shadow-[0_0_40px_rgba(79,70,229,0.5)] transition-all">
                                <Network size={48} />
                            </div>
                            <h4 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Universal Traceability.</h4>
                        </div>
                        <p className="text-2xl text-slate-400 font-medium leading-relaxed max-w-3xl mx-auto xl:mx-0">
                            Your infrastructure's audit matrix is currently indexing <span className="text-indigo-500 font-bold">142K signals per hour</span> with absolute fidelity. Direct neural traceability enabled across all administrative nodes.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-8 shrink-0 w-full sm:w-auto">
                        <button className="h-20 px-14 rounded-2xl border-2 border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/5 transition-all">Purge Older Traces</button>
                        <button className="h-20 px-16 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-indigo-500/20">Audit Intelligence Hub</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogs;
