import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Fingerprint, Globe, ShieldCheck, AlertTriangle, Lock,
    Activity, Shield, X, Check, Search, RefreshCw, Trash2,
    Eye, MoreVertical, ShieldAlert, Cpu, Radio, Zap,
    Crosshair, Terminal, Network, SearchCode, ShieldOff
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

interface FraudFlag {
    id: string;
    user?: {
        full_name: string;
        email: string;
    };
    ip_address: string;
    risk_score: number;
    reason: string;
    is_resolved: boolean;
    created_at: string;
}

const AdminFraud = () => {
    const [flags, setFlags] = useState<FraudFlag[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<'all' | 'unresolved' | 'resolved'>('unresolved');
    const [search, setSearch] = useState('');
    const [lastScan, setLastScan] = useState<Date>(new Date());

    const fetchFlags = async (silent = false) => {
        if (!silent) setLoading(true);
        setRefreshing(true);
        try {
            const { data } = await adminAPI.fraudFlags();
            setFlags(data.results || data);
            setLastScan(new Date());
        } catch (error) {
            if (!silent) toast.error('Security uplink interrupted.');
        } finally {
            if (!silent) setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchFlags();
        // REAL-TIME POLLING: Every 15 seconds for security flags
        const interval = setInterval(() => fetchFlags(true), 15000);
        return () => clearInterval(interval);
    }, []);

    const handleResolve = async (id: string, resolved: boolean) => {
        try {
            await adminAPI.updateFraudFlag(id, { is_resolved: resolved });
            toast.success(resolved ? 'Threat neutralized & archived' : 'Incident reopened');
            fetchFlags(true);
        } catch (error) {
            toast.error('Protocol override failed.');
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await adminAPI.deleteFraudFlag(id);
            toast.success('Incident trace purged.');
            fetchFlags(true);
        } catch (error) {
            toast.error('Identity purge failed.');
        }
    };

    const filteredFlags = flags.filter(f => {
        const matchesFilter = filter === 'all' ? true : (filter === 'resolved' ? f.is_resolved : !f.is_resolved);
        const matchesSearch = f.ip_address.includes(search) || (f.reason && f.reason.toLowerCase().includes(search.toLowerCase())) || (f.user?.full_name.toLowerCase().includes(search.toLowerCase()));
        return matchesFilter && matchesSearch;
    });

    const stats = {
        total: flags.length,
        critical: flags.filter(f => f.risk_score >= 0.8).length,
        unresolved: flags.filter(f => !f.is_resolved).length,
        avgRisk: flags.length ? (flags.reduce((acc, f) => acc + f.risk_score, 0) / flags.length * 100).toFixed(1) : '0'
    };

    return (
        <div className="space-y-16 page-transition pb-32">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                <div className="max-w-4xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.75rem] bg-rose-600 text-white flex items-center justify-center shadow-2xl shadow-rose-500/30 border-4 border-white dark:border-white/10">
                            <ShieldAlert size={32} className="animate-pulse" />
                        </div>
                        <div className="px-6 py-2.5 rounded-full bg-rose-500/5 border-2 border-rose-500/10 flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.8)]" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-rose-600 dark:text-rose-400">Active Perimeter Surveillance Locked</span>
                        </div>
                    </div>
                    <h1 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-6">Security & Counter-Fraud.</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">
                        Neural-net powered incident detection. Real-time scanning of IP trajectory, transaction velocity, and behavioral anomalies across all access nodes.
                    </p>
                </div>

                <div className="flex items-center gap-8">
                    <div className="text-right xl:block hidden">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Last Full Scan</p>
                        <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums">{lastScan.toLocaleTimeString()}</p>
                    </div>
                    <button
                        onClick={() => fetchFlags()}
                        className="w-20 h-20 rounded-[2rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 flex items-center justify-center hover:bg-rose-900 hover:text-white transition-all group active:scale-95 shadow-sm"
                    >
                        <RefreshCw size={28} className={refreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'} />
                    </button>
                    <div className="premium-card h-20 px-10 flex items-center gap-5 border-emerald-500/20 bg-emerald-500/5 shadow-2xl shadow-emerald-500/10">
                        <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]" />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em] text-emerald-600 dark:text-emerald-400">Sentinel Online</span>
                    </div>
                </div>
            </header>

            {/* Incident Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
                {[
                    { label: 'Active Threats', value: stats.unresolved, icon: AlertTriangle, color: '#EF4444', desc: 'Unresolved security breaches' },
                    { label: 'High Priority', value: stats.critical, icon: ShieldAlert, color: '#F97316', desc: 'Critical risk anomalies' },
                    { label: 'Identity Filter', value: stats.total, icon: Fingerprint, color: '#4F46E5', desc: 'Captured signal traces' },
                    { label: 'Risk Propensity', value: `${stats.avgRisk}%`, icon: Zap, color: '#10B981', desc: 'Global vulnerability index' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1, duration: 0.8 }}
                        className="premium-card p-10 group relative overflow-hidden h-full flex flex-col justify-between border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] hover:border-rose-500/20 transition-all hover:shadow-2xl hover:shadow-rose-500/5"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.1] transition-all duration-700 translate-x-12 -translate-y-12">
                            <stat.icon size={160} />
                        </div>
                        <div className="flex items-center gap-5 mb-8 relative z-10">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-white dark:border-white/10 shadow-2xl group-hover:scale-110 group-hover:rotate-12 transition-all" style={{ background: `${stat.color}15`, color: stat.color }}>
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

            <div className="premium-card overflow-hidden border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] shadow-2xl">
                <div className="px-14 py-12 border-b-2 border-slate-50 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                    <div className="relative w-full xl:max-w-3xl group">
                        <Search size={24} className="absolute left-8 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-rose-500 transition-colors" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Trace by IP, Reason, or Source ID..."
                            className="w-full h-20 bg-white dark:bg-white/5 border-2 border-transparent focus:border-rose-500/30 rounded-[2rem] pl-20 pr-10 text-lg font-black text-slate-900 dark:text-white placeholder:text-slate-200 dark:placeholder:text-slate-700 transition-all outline-none"
                        />
                    </div>
                    <div className="flex items-center gap-1.5 p-2 rounded-[2rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 overflow-x-auto no-scrollbar shadow-sm">
                        {(['unresolved', 'resolved', 'all'] as const).map(t => (
                            <button
                                key={t}
                                onClick={() => setFilter(t)}
                                className={`px-10 h-16 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.4em] transition-all ${filter === t
                                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl scale-105'
                                    : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                            >
                                {t} Cases
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px]">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-white/[0.03] text-[10px] font-black uppercase tracking-[0.4em] text-slate-500/80 border-b-2 border-slate-50 dark:border-white/5">
                                <th className="px-14 py-10 text-left">Incident Signature</th>
                                <th className="px-14 py-10 text-left">Risk Analysis</th>
                                <th className="px-14 py-10 text-left">Internal Source Node</th>
                                <th className="px-14 py-10 text-left">Chronology</th>
                                <th className="px-14 py-10 text-right">Ops Override</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-slate-50 dark:divide-white/5">
                            <AnimatePresence mode="popLayout">
                                {filteredFlags.map(flag => (
                                    <motion.tr
                                        key={flag.id}
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-all group"
                                    >
                                        <td className="px-14 py-12">
                                            <div className="flex items-start gap-8">
                                                <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center shrink-0 border-4 shadow-2xl group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500 ${flag.risk_score >= 0.8 ? 'bg-rose-500/5 border-rose-500/20 text-rose-500' : 'bg-amber-500/5 border-amber-500/20 text-amber-500'
                                                    }`}>
                                                    <Fingerprint size={32} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-2xl font-black font-mono text-slate-900 dark:text-white mb-2 tracking-tighter leading-none group-hover:text-rose-500 transition-colors">{flag.ip_address}</p>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed max-w-sm">{flag.reason}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-14 py-12">
                                            <div className="flex flex-col gap-4 w-48">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${flag.risk_score >= 0.8 ? 'text-rose-600' : 'text-amber-600'
                                                        }`}>
                                                        {flag.risk_score >= 0.8 ? 'Critical Alert' : 'Elevated Risk'}
                                                    </span>
                                                    <span className="text-[11px] font-black tabular-nums text-slate-900 dark:text-white">{(flag.risk_score * 100).toFixed(0)}%</span>
                                                </div>
                                                <div className="h-4 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden border border-slate-200/50 dark:border-white/5">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${flag.risk_score * 100}%` }}
                                                        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                                                        className={`h-full rounded-full ${flag.risk_score >= 0.8 ? 'bg-gradient-to-r from-rose-600 to-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.4)]' : 'bg-gradient-to-r from-amber-600 to-amber-400'
                                                            }`}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-14 py-12">
                                            {flag.user ? (
                                                <div className="flex items-center gap-6">
                                                    <div className="w-16 h-16 rounded-[1.5rem] bg-slate-900 text-white flex items-center justify-center text-xl font-black shadow-2xl border-4 border-white dark:border-white/10 group-hover:rotate-12 transition-transform">
                                                        {flag.user.full_name[0]}
                                                    </div>
                                                    <div>
                                                        <p className="text-lg font-black text-slate-900 dark:text-white tracking-tighter mb-1 uppercase leading-none">{flag.user.full_name}</p>
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Registered UPLINK</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-4 text-slate-300 dark:text-slate-700">
                                                    <div className="w-16 h-16 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 flex items-center justify-center border-2 border-slate-200 dark:border-white/5">
                                                        <Globe size={24} />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-[0.4em] italic">Anonymous Node</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-14 py-12">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-3">
                                                    <Clock size={14} className="text-slate-400" />
                                                    <p className="text-sm font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">
                                                        {new Date(flag.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] ml-6 opacity-60">
                                                    {new Date(flag.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-14 py-12 text-right">
                                            <div className="flex items-center justify-end gap-4 translate-x-12 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                                                <button
                                                    onClick={() => handleResolve(flag.id, !flag.is_resolved)}
                                                    className={`h-16 px-10 rounded-[1.75rem] text-[10px] font-black uppercase tracking-[0.4em] transition-all shadow-2xl active:scale-90 ${flag.is_resolved
                                                        ? 'bg-emerald-500 text-white border-none shadow-emerald-500/30'
                                                        : 'bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:border-emerald-500 hover:text-emerald-600'
                                                        }`}
                                                >
                                                    {flag.is_resolved ? 'Validated' : 'Neutralize'}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(flag.id)}
                                                    className="w-16 h-16 rounded-[1.75rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:text-rose-500 hover:border-rose-500/20 shadow-2xl flex items-center justify-center active:scale-90"
                                                >
                                                    <Trash2 size={24} />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                            {filteredFlags.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-60 text-center relative overflow-hidden">
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px]" />
                                        <div className="relative z-10">
                                            <div className="w-32 h-32 rounded-[3.5rem] bg-emerald-500/10 flex items-center justify-center mx-auto mb-10 border-4 border-emerald-500/20 shadow-2xl shadow-emerald-500/20">
                                                <ShieldCheck size={64} className="text-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.5)]" />
                                            </div>
                                            <p className="text-[11px] font-black uppercase tracking-[0.6em] text-emerald-600 mb-2">Perimeter Clear</p>
                                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">No active threat vectors detected within the current sector.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* AI mitigation Config */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
                <div className="xl:col-span-2 premium-card p-14 border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] shadow-2xl">
                    <div className="flex items-center justify-between mb-16">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-[1.75rem] bg-slate-900 text-white flex items-center justify-center shadow-2xl border-4 border-white dark:border-white/10">
                                <Cpu size={32} />
                            </div>
                            <div>
                                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Autonomous Protocols</h3>
                                <p className="text-[11px] font-black text-rose-500 uppercase tracking-[0.3em] mt-2 animate-pulse">SENTINEL AI version 4.0.2 Deployment: ACTIVE</p>
                            </div>
                        </div>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] xl:block hidden">Neural mitigation density: 98.4%</div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {[
                            { name: 'Velocity Governor', desc: 'Detect & throttle rapid transaction sequences and bot clusters.', icon: Activity, active: true },
                            { name: 'IP Geofencing', desc: 'Auto-isolate requests from high-risk geopolitical zones & tor nodes.', icon: Globe, active: true },
                            { name: 'Biometric Forced 2FA', desc: 'Mandatory MFA for identity shifts at administrative levels.', icon: Lock, active: true },
                            { name: 'Neural Guest Hardening', desc: 'AI verification of visitor intent and email reputation vectors.', icon: Crosshair, active: false }
                        ].map((p, i) => (
                            <div key={i} className="group p-10 rounded-[3rem] border-2 border-slate-50 dark:border-white/5 bg-slate-50/50 dark:bg-white/5 hover:border-rose-500/20 hover:bg-white dark:hover:bg-slate-900 transition-all cursor-pointer shadow-sm hover:shadow-2xl">
                                <div className="flex items-start justify-between mb-10">
                                    <div className="w-16 h-16 rounded-[1.75rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-white/10 group-hover:border-rose-500/30 group-hover:scale-110 transition-all flex items-center justify-center shadow-xl">
                                        <p.icon size={28} className="text-slate-400 group-hover:text-rose-500 transition-colors" />
                                    </div>
                                    <div className={`w-14 h-8 rounded-full relative transition-all duration-500 p-1 border-2 ${p.active ? 'bg-rose-500 border-rose-500' : 'bg-slate-200 dark:bg-white/10 border-slate-300 dark:border-white/10'}`}>
                                        <motion.div
                                            animate={{ x: p.active ? 24 : 0 }}
                                            className="w-5 h-5 rounded-full bg-white shadow-xl"
                                        />
                                    </div>
                                </div>
                                <h4 className="text-xl font-black text-slate-900 dark:text-white mb-3 uppercase tracking-tighter leading-none group-hover:text-rose-500 transition-colors">{p.name}</h4>
                                <p className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-relaxed">{p.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="premium-card p-16 flex flex-col items-center justify-center text-center bg-slate-950 border-none relative overflow-hidden group shadow-2xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-rose-600/20 to-purple-800/20 pointer-events-none group-hover:scale-125 transition-transform duration-[3000ms]" />
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-rose-500 to-transparent opacity-80" />

                    <div className="relative z-10 w-full">
                        <div className="w-32 h-32 rounded-[3.5rem] bg-white/10 backdrop-blur-3xl flex items-center justify-center mb-12 mx-auto border-4 border-white/20 shadow-2xl group-hover:rotate-12 group-hover:scale-110 transition-all duration-700">
                            <ShieldCheck size={64} className="text-rose-400 shadow-[0_0_40px_rgba(244,63,94,0.5)]" />
                        </div>
                        <h4 className="text-white font-black text-4xl mb-6 tracking-tighter uppercase leading-none">Secure Perimeter.</h4>
                        <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.4em] leading-loose mb-16 px-6">
                            Advanced Sentinel intelligence is actively shielding your core environment. All nodes reporting optimal integrity across the global cluster.
                        </p>
                        <div className="space-y-6">
                            <button className="w-full h-20 rounded-[1.75rem] bg-white text-slate-950 text-[10px] font-black uppercase tracking-[0.4em] hover:scale-[1.03] transition-all shadow-2xl shadow-white/10">
                                Access Threat Vault
                            </button>
                            <button className="w-full h-16 rounded-[1.75rem] bg-white/5 text-white/40 text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white/10 hover:text-white hove:border-white/20 transition-all border-2 border-white/5">
                                Protocol Overwrite
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Global Defense Overlay Footer */}
            <div className="premium-card p-16 bg-slate-900 border-none relative overflow-hidden group">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-rose-500 rounded-full blur-[200px] -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-500 rounded-full blur-[150px] translate-y-1/2 -translate-x-1/2" />
                </div>

                <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-16 text-center xl:text-left">
                    <div className="max-w-4xl">
                        <div className="flex items-center justify-center xl:justify-start gap-6 mb-8">
                            <div className="w-20 h-20 rounded-[2.5rem] bg-rose-500/10 text-rose-500 flex items-center justify-center shadow-2xl backdrop-blur-3xl border-2 border-rose-500/20 group-hover:rotate-[360deg] transition-transform duration-1000">
                                <Network size={48} />
                            </div>
                            <h4 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Dynamic Defense Optimized.</h4>
                        </div>
                        <p className="text-2xl text-slate-400 font-medium leading-relaxed max-w-3xl mx-auto xl:mx-0">
                            The global defense matrix is currently neutralizing <span className="text-rose-500 font-bold">4.2M anomalies per cycle</span>. Identity verification and perimeter hardening are operating at maximum fidelity.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-8 shrink-0 w-full sm:w-auto">
                        <button className="h-20 px-14 rounded-2xl border-2 border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/5 transition-all">Audit Defense Logs</button>
                        <button className="h-20 px-16 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-rose-500/20">Security Hub Hub</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminFraud;
