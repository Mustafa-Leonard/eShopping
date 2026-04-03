import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell, CheckCircle, Zap, Package, ShoppingCart,
    Users, Info, Trash2, CheckCircle2, Activity,
    RefreshCw, Filter, ShieldCheck, AlertTriangle, Radio
} from 'lucide-react';
import { useNotificationStore, type Notification } from '../../store/notificationStore';
import { toast } from 'react-hot-toast';

export const AdminNotifications = () => {
    const {
        notifications, unreadCount, markAsRead,
        markAllAsRead, discardNotification, fetchNotifications
    } = useNotificationStore();
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchNotifications(true); // isAdmin = true
    }, [fetchNotifications]);

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchNotifications(true);
        setRefreshing(false);
        toast.success('System telemetry synchronized.');
    };

    const getIcon = (type: Notification['type']) => {
        switch (type) {
            case 'order': return ShoppingCart;
            case 'stock': return AlertTriangle;
            case 'user': return Users;
            default: return Info;
        }
    };

    const getColor = (type: Notification['type']) => {
        switch (type) {
            case 'order': return '#3B82F6';
            case 'stock': return '#F59E0B';
            case 'user': return '#8B5CF6';
            default: return '#64748B';
        }
    };

    return (
        <div className="space-y-16 page-transition">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-indigo-500 mb-6 bg-indigo-500/5 w-fit px-5 py-2 rounded-full border border-indigo-500/10">
                        <Radio size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Operational Signal Stream</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-4">Executive Telemetery.</h1>
                    <p className="text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                        Real-time synchronization of platform events, fulfillment alerts, and critical system anomalies within the operational grid.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleRefresh}
                        className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                    >
                        <RefreshCw size={24} className={refreshing ? 'animate-spin' : ''} />
                    </button>
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllAsRead}
                            className="btn-primary-premium h-16 px-10 rounded-[1.75rem] shadow-2xl shadow-blue-500/20"
                        >
                            <CheckCircle2 size={20} /> Purge Active Signal
                        </button>
                    )}
                </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
                <div className="xl:col-span-2 space-y-6">
                    <AnimatePresence mode="popLayout" initial={false}>
                        {notifications.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center py-40 premium-card bg-slate-50/50 dark:bg-white/[0.01] border-dashed border-4 border-slate-100 dark:border-white/10"
                            >
                                <div className="w-24 h-24 rounded-[3rem] bg-white dark:bg-white/5 flex items-center justify-center mx-auto mb-10 border-2 border-slate-100 dark:border-white/10 shadow-xl">
                                    <Bell size={48} className="text-slate-200" />
                                </div>
                                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 uppercase">Zero Signal Traffic.</h3>
                                <p className="text-base font-medium text-slate-500 max-w-sm mx-auto leading-relaxed">System telemetry is stable. No active anomalies or asynchronous fulfillments pending investigation.</p>
                            </motion.div>
                        ) : (
                            notifications.map((n, i) => {
                                const Icon = getIcon(n.type);
                                const color = getColor(n.type);
                                return (
                                    <motion.div
                                        key={n.id}
                                        layout
                                        initial={{ opacity: 0, x: -30 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                                        className={`premium-card p-10 group relative border-2 transition-all hover:bg-white dark:hover:bg-white/[0.04] ${!n.read ? 'border-blue-500 shadow-2xl shadow-blue-500/10' : 'border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02]'}`}
                                    >
                                        <div className="flex items-start gap-10">
                                            <div
                                                className="w-20 h-20 rounded-[1.75rem] flex items-center justify-center shrink-0 shadow-2xl group-hover:scale-110 transition-transform relative"
                                                style={{ background: `${color}15`, color }}
                                            >
                                                <Icon size={32} />
                                                {!n.read && (
                                                    <motion.div
                                                        layoutId={`glow-${n.id}`}
                                                        className="absolute -inset-2 bg-blue-500/10 blur-xl rounded-full"
                                                    />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-6 mb-3">
                                                    <h3 className={`text-xl font-black uppercase tracking-tighter truncate ${!n.read ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>
                                                        {n.title}
                                                    </h3>
                                                    <div className="flex items-center gap-2 opacity-40 shrink-0">
                                                        <Clock size={12} />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">{n.time}</span>
                                                    </div>
                                                </div>
                                                <p className="text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400 mb-8">
                                                    {n.message}
                                                </p>
                                                <div className="flex items-center gap-6">
                                                    {!n.read && (
                                                        <button
                                                            onClick={() => markAsRead(n.id)}
                                                            className="h-10 px-6 rounded-xl bg-blue-500 text-white text-[10px] font-black uppercase tracking-[0.3em] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-blue-500/20"
                                                        >
                                                            Acknowledge
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => discardNotification(n.id)}
                                                        className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500 hover:underline flex items-center gap-2 group/disc"
                                                    >
                                                        <Trash2 size={12} className="group-hover/disc:rotate-12 transition-transform" />
                                                        Discard Signal
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        {!n.read && (
                                            <div className="absolute top-10 right-10 w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)] border-4 border-white dark:border-slate-900" />
                                        )}
                                    </motion.div>
                                );
                            })
                        )}
                    </AnimatePresence>
                </div>

                <div className="space-y-10">
                    <div className="premium-card p-10 space-y-10 bg-slate-900 border-2 border-slate-800 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                            <Activity size={180} />
                        </div>
                        <h3 className="text-2xl font-black tracking-tighter flex items-center gap-4 uppercase relative z-10">
                            <Zap size={24} className="text-amber-500" />
                            Live Matrix
                        </h3>
                        <div className="space-y-10 relative z-10">
                            {[
                                { label: 'Logistics Velocity', value: 'OPTIMAL', color: '#10B981', pct: 85 },
                                { label: 'Encryption Uptime', value: '99.9%', color: '#3B82F6', pct: 99 },
                                { label: 'Security Entropy', value: 'MINIMAL', color: '#10B981', pct: 92 },
                            ].map(m => (
                                <div key={m.label} className="space-y-4">
                                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.3em] pr-2">
                                        <span className="text-slate-400">{m.label}</span>
                                        <span style={{ color: m.color }}>{m.value}</span>
                                    </div>
                                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${m.pct}%` }}
                                            transition={{ duration: 1.5, ease: "easeOut" }}
                                            className="h-full rounded-full"
                                            style={{ background: m.color }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => toast.success('Initializing global deep-sync...')}
                            className="w-full h-16 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 active:scale-95 transition-all shadow-2xl relative z-10"
                        >
                            Neural Analytics
                        </button>
                    </div>

                    <div className="premium-card p-10 border-2 border-slate-50 dark:border-white/5 flex items-center gap-6 group hover:border-blue-500/20 transition-all">
                        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
                            <ShieldCheck size={28} />
                        </div>
                        <div>
                            <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter">Secure Link</h4>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">End-to-End Operational Control</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Clock = ({ size, className }: { size?: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
    </svg>
);

export default AdminNotifications;
