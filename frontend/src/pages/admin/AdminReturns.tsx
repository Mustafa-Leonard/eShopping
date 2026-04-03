import { useState, useEffect } from 'react';
import {
    Clock, Eye, CheckCircle2, XCircle, Search,
    Truck, RefreshCw, Activity, Filter, ArrowRight,
    Loader2, Trash2, ShieldAlert, Package, CheckCircle,
    AlertTriangle, History, Zap, ExternalLink
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const AdminReturns = () => {
    const [returns, setReturns] = useState([
        { id: 'RET-001', order: 'ORD-5542', customer: 'John Doe', reason: 'Defective item', status: 'pending', date: '2024-02-27', severity: 'High' },
        { id: 'RET-002', order: 'ORD-5510', customer: 'Jane Smith', reason: 'Wrong item received', status: 'approved', date: '2024-02-25', severity: 'Low' },
        { id: 'RET-003', order: 'ORD-5490', customer: 'David Mike', reason: 'Damaged during shipping', status: 'rejected', date: '2024-02-24', severity: 'Critical' },
    ]);

    const [selectedReturn, setSelectedReturn] = useState<any>(null);
    const [refreshing, setRefreshing] = useState(false);

    const handleStatusUpdate = (id: string, newStatus: string) => {
        setReturns(prev => prev.map(ret => ret.id === id ? { ...ret, status: newStatus } : ret));
        toast.success(`Protocol breach: Return Request ${id} recalibrated to ${newStatus.toUpperCase()}`);
    };

    const handleRefresh = () => {
        setRefreshing(true);
        setTimeout(() => {
            setRefreshing(false);
            toast.success('Reverse logistics ledger synchronized.');
        }, 1000);
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'approved': return { color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)', icon: CheckCircle };
            case 'rejected': return { color: '#EF4444', bg: 'rgba(239, 68, 68, 0.1)', icon: XCircle };
            case 'pending': return { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)', icon: Clock };
            default: return { color: '#64748B', bg: 'rgba(100, 116, 139, 0.1)', icon: Activity };
        }
    };

    return (
        <div className="space-y-16 page-transition">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-rose-500 mb-6 bg-rose-500/5 w-fit px-5 py-2 rounded-full border border-rose-500/10">
                        <History size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Reverse Logistics Command</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-4">Refund Vectors.</h1>
                    <p className="text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                        Process consumer return requests, warranties, and exchanges. Monitor high-frequency defective batches and manage shipping insurance protocols.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleRefresh}
                        className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                    >
                        <RefreshCw size={24} className={refreshing ? 'animate-spin' : ''} />
                    </button>
                    <div className="relative group">
                        <Search size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-focus-within:text-blue-500 transition-colors" />
                        <input
                            placeholder="Locate Return ID..."
                            className="h-16 pl-14 pr-12 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 font-bold text-sm focus:outline-none focus:border-blue-500 transition-all w-full md:w-80"
                        />
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {[
                    { label: 'Pending Review', value: returns.filter(r => r.status === 'pending').length, icon: Clock, color: '#F59E0B', desc: 'Critical pending nodes' },
                    { label: 'Yield Processed', value: returns.filter(r => r.status === 'approved').length, icon: CheckCircle2, color: '#10B981', desc: 'Total approved refunds' },
                    { label: 'Carrier Node', value: 'Kenya Delivery Co.', icon: Truck, color: '#3B82F6', desc: 'Primary logistics partner' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="premium-card p-10 group relative border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] overflow-hidden"
                    >
                        <div className="flex items-center gap-8 mb-8 relative z-10">
                            <div className="w-16 h-16 rounded-[1.75rem] flex items-center justify-center transition-all group-hover:shadow-2xl" style={{ background: `${stat.color}15`, color: stat.color }}>
                                <stat.icon size={28} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{stat.label}</p>
                                <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mt-1">{stat.value}</p>
                            </div>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest relative z-10">{stat.desc}</p>
                        <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                            <stat.icon size={120} />
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="premium-card overflow-hidden border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.01]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b-2 border-slate-100 dark:border-white/10">
                                <th className="p-10">Return ID</th>
                                <th className="p-10">Order Reference</th>
                                <th className="p-10">Consumer Identity</th>
                                <th className="p-10">Neural Status</th>
                                <th className="p-10">Severity Index</th>
                                <th className="p-10 text-right">Operational Control</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-sm">
                            {returns.map((ret) => {
                                const config = getStatusConfig(ret.status);
                                return (
                                    <tr key={ret.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors">
                                        <td className="p-10">
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-2xl bg-slate-900 dark:bg-white/5 flex items-center justify-center font-black text-blue-400 text-xs border border-white/10">
                                                    {ret.id.split('-')[1]}
                                                </div>
                                                <div>
                                                    <span className="block font-black text-slate-900 dark:text-white tracking-tighter uppercase text-base">{ret.id}</span>
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{ret.date}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-10">
                                            <div className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest flex items-center gap-2 group-hover:border-blue-500/20 transition-all">
                                                <Package size={12} className="text-blue-500" />
                                                {ret.order}
                                            </div>
                                        </td>
                                        <td className="p-10">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-500">
                                                    <User size={14} />
                                                </div>
                                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-tight">{ret.customer}</span>
                                            </div>
                                        </td>
                                        <td className="p-10">
                                            <div
                                                className="px-5 py-2 rounded-xl flex items-center gap-3 border-2 transition-all w-fit"
                                                style={{ backgroundColor: config.bg, borderColor: `${config.color}20`, color: config.color }}
                                            >
                                                <config.icon size={14} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">{ret.status}</span>
                                            </div>
                                        </td>
                                        <td className="p-10">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full animate-pulse ${ret.severity === 'Critical' ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : ret.severity === 'High' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${ret.severity === 'Critical' ? 'text-rose-500' : ret.severity === 'High' ? 'text-amber-500' : 'text-blue-500'}`}>
                                                    {ret.severity} Signal
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-10 text-right">
                                            <div className="flex items-center justify-end gap-3 translate-x-4 group-hover:translate-x-0 transition-transform">
                                                <button
                                                    onClick={() => setSelectedReturn(ret)}
                                                    className="w-12 h-12 rounded-xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:border-blue-500 hover:text-blue-500 transition-all flex items-center justify-center group/btn active:scale-95 shadow-sm"
                                                >
                                                    <Eye size={20} className="group-hover/btn:scale-110 transition-transform" />
                                                </button>
                                                <button
                                                    onClick={() => handleStatusUpdate(ret.id, 'approved')}
                                                    className="w-12 h-12 rounded-xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:border-emerald-500 hover:text-emerald-500 transition-all flex items-center justify-center active:scale-95 shadow-sm"
                                                >
                                                    <CheckCircle2 size={20} />
                                                </button>
                                                <button
                                                    onClick={() => handleStatusUpdate(ret.id, 'rejected')}
                                                    className="w-12 h-12 rounded-xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:border-rose-500 hover:text-rose-500 transition-all flex items-center justify-center active:scale-95 shadow-sm"
                                                >
                                                    <XCircle size={20} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <AnimatePresence>
                {selectedReturn && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-10">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedReturn(null)} className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl" />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 40 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 40 }}
                            className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl border-2 border-slate-100 dark:border-white/10"
                        >
                            <div className="p-12 space-y-12">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-[1.25rem] bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                            <ShieldAlert size={28} />
                                        </div>
                                        <div>
                                            <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">Return Discovery</h2>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">{selectedReturn.id} Operational Analysis</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setSelectedReturn(null)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                                        <XCircle size={32} />
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-10">
                                    <div className="space-y-3">
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Entity Identity</p>
                                        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center">
                                                <User size={18} className="text-slate-500" />
                                            </div>
                                            <p className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter">{selectedReturn.customer}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Neural Reason</p>
                                        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10">
                                            <p className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-tight">{selectedReturn.reason}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-[2.5rem] p-10 space-y-8 bg-slate-900 border-2 border-slate-800 text-white relative overflow-hidden group/case">
                                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover/case:scale-110 transition-transform">
                                        <Activity size={180} />
                                    </div>
                                    <div className="flex items-center justify-between relative z-10">
                                        <div className="flex items-center gap-4">
                                            <Zap size={20} className="text-blue-500" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Case Telemetry Progress</span>
                                        </div>
                                        <span className="text-[10px] font-black text-emerald-500 uppercase flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            In-Review Protocol
                                        </span>
                                    </div>
                                    <div className="space-y-6 relative z-10">
                                        {[
                                            { label: 'Image verification encrypted.', active: true },
                                            { label: 'Warranty lifecycle confirmed.', active: true },
                                            { label: 'Awaiting manual refund override.', active: false },
                                        ].map((step, i) => (
                                            <div key={i} className={`flex items-center gap-5 text-xs font-bold ${step.active ? 'text-slate-400' : 'text-blue-400'}`}>
                                                <div className={`w-2 h-2 rounded-full ${step.active ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-blue-500 animate-pulse'}`} />
                                                <span className="uppercase tracking-widest">{step.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex gap-6">
                                    <button
                                        onClick={() => { handleStatusUpdate(selectedReturn.id, 'approved'); setSelectedReturn(null); }}
                                        className="flex-1 h-20 rounded-[1.75rem] bg-blue-600 text-white font-black text-[10px] uppercase tracking-[0.4em] shadow-2xl shadow-blue-500/30 hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-3"
                                    >
                                        <Zap size={18} /> Execute Settlement
                                    </button>
                                    <button onClick={() => setSelectedReturn(null)} className="h-20 px-12 rounded-[1.75rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 font-black text-[10px] uppercase tracking-[0.4em] hover:bg-slate-900 hover:text-white transition-all shadow-xl">
                                        Close Loop
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="premium-card p-12 bg-slate-900 border-2 border-slate-800 flex flex-col xl:flex-row items-center justify-between gap-12 group">
                <div className="flex items-center gap-10 text-left">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-white/10 text-white flex items-center justify-center backdrop-blur-3xl shadow-2xl group-hover:rotate-12 transition-transform duration-500 shrink-0">
                        <Truck size={48} />
                    </div>
                    <div>
                        <h4 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">Carrier Node Synchronization.</h4>
                        <p className="text-slate-400 font-medium max-w-2xl text-lg leading-relaxed">Integrated with <span className="text-blue-400 font-bold">Kenya Delivery Co.</span> Tracking IDs are automatically vectorized upon approval to ensure seamless reverse logistics.</p>
                    </div>
                </div>
                <div className="flex gap-6 shrink-0">
                    <button className="h-18 px-10 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/10 transition-all">
                        Carrier Portal
                    </button>
                    <button className="h-18 px-12 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-blue-500/30">
                        Insurance Hub
                    </button>
                </div>
            </div>
        </div>
    );
};

const User = ({ size, className }: { size?: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
);

export default AdminReturns;
