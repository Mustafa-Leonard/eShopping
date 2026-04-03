import { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Loader2, ShoppingBag, ChevronDown, User, CreditCard,
    Package, Clock, ExternalLink, Activity, Filter,
    CheckCircle2, Truck, XCircle, AlertCircle, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Order {
    id: string;
    order_number: string;
    status: string;
    total_amount: string;
    created_at: string;
    payment_method: string;
    items: Array<{ product_name: string; quantity: number; unit_price: string }>;
    user?: { full_name: string; email: string };
}

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];

const getStatusConfig = (status: string) => {
    switch (status) {
        case 'delivered': return { color: '#10B981', icon: CheckCircle2, label: 'Delivered', bg: 'rgba(16, 185, 129, 0.1)' };
        case 'shipped': return { color: '#3B82F6', icon: Truck, label: 'Shipped', bg: 'rgba(59, 130, 246, 0.1)' };
        case 'processing': return { color: '#8B5CF6', icon: Activity, label: 'Processing', bg: 'rgba(139, 92, 246, 0.1)' };
        case 'confirmed': return { color: '#06B6D4', icon: Target, label: 'Confirmed', bg: 'rgba(6, 182, 212, 0.1)' };
        case 'pending': return { color: '#F59E0B', icon: Clock, label: 'Pending', bg: 'rgba(245, 158, 11, 0.1)' };
        case 'cancelled': return { color: '#EF4444', icon: XCircle, label: 'Cancelled', bg: 'rgba(239, 68, 68, 0.1)' };
        case 'refunded': return { color: '#6366F1', icon: AlertCircle, label: 'Refunded', bg: 'rgba(99, 102, 241, 0.1)' };
        default: return { color: '#64748B', icon: Package, label: status, bg: 'rgba(100, 116, 139, 0.1)' };
    }
};

const Target = ({ size, style }: { size?: number, style?: any }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
    </svg>
);

export const AdminOrders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState<string | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [filter, setFilter] = useState('all');

    useEffect(() => { fetchOrders(); }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/orders/');
            setOrders(data.results || data);
        } catch { toast.error('Logistics sync failure: Could not retrieve order ledger.'); }
        finally { setLoading(false); }
    };

    const updateStatus = async (orderId: string, newStatus: string) => {
        setUpdatingId(orderId);
        try {
            await api.patch(`/orders/${orderId}/status/`, { status: newStatus });
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            toast.success(`Protocol breach: Order status recalibrated to ${newStatus}`);
        } catch { toast.error('Status override failed: Logic constraint violation.'); }
        finally { setUpdatingId(null); }
    };

    const filteredOrders = orders.filter(o => filter === 'all' || o.status === filter);

    return (
        <div className="space-y-16 page-transition pb-32">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                <div className="max-w-4xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.75rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30 border-4 border-white dark:border-white/10">
                            <Truck size={32} />
                        </div>
                        <div className="px-6 py-2.5 rounded-full bg-indigo-500/5 border-2 border-indigo-500/10 flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400">Logistics Stream Active</span>
                        </div>
                    </div>
                    <h1 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-6">Order Processing.</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">
                        Monitor active purchase vectors, orchestrate delivery protocols, and manage the end-to-end supply chain lifecycle. Universal surveillance of all fulfillment nodes.
                    </p>
                </div>

                <div className="flex items-center gap-8">
                    <button onClick={fetchOrders} className="w-20 h-20 rounded-[2rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-400 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all group active:scale-95 shadow-sm">
                        <RefreshCw size={28} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <div className="relative group">
                        <div className="absolute left-8 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                            <Filter size={18} />
                        </div>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="h-20 pl-16 pr-12 rounded-[2rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 font-black text-[10px] uppercase tracking-widest text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/30 transition-all appearance-none cursor-pointer"
                        >
                            <option value="all">Global Ledger</option>
                            {STATUSES.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                        </select>
                    </div>
                </div>
            </header>

            {loading && orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-60 gap-8">
                    <div className="relative w-28 h-28">
                        <div className="absolute inset-0 rounded-[2.5rem] border-8 border-slate-50 dark:border-white/5" />
                        <div className="absolute inset-0 rounded-[2.5rem] border-t-8 border-indigo-600 animate-spin shadow-2xl shadow-indigo-500/20" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Syncing Vector Streams...</p>
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="premium-card p-32 text-center border-4 border-dashed border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.01]">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-white dark:bg-white/5 flex items-center justify-center mx-auto mb-10 border-2 border-slate-100 dark:border-white/10 shadow-xl">
                        <ShoppingBag size={48} className="text-slate-200 dark:text-slate-800" />
                    </div>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 uppercase">Zero Active Transactions.</h3>
                    <p className="text-base font-medium text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-sm mx-auto uppercase tracking-widest text-[10px]">Incoming fulfillment requests will be vectorized and displayed in real-time within this node.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {filteredOrders.map((order, i) => {
                        const config = getStatusConfig(order.status);
                        return (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="rounded-[2.5rem] border-2 overflow-hidden transition-all duration-500 bg-white dark:bg-white/[0.02] hover:shadow-2xl hover:shadow-blue-500/5 group"
                                style={{
                                    borderColor: expanded === order.id ? 'rgb(59, 130, 246)' : 'var(--border)',
                                }}
                            >
                                <div
                                    className="flex flex-col lg:flex-row lg:items-center justify-between p-8 cursor-pointer relative"
                                    onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                                >
                                    <div className="flex items-center gap-10">
                                        <div className="w-20 h-20 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 flex items-center justify-center relative bg-slate-50/50 dark:bg-white/5 group-hover:border-blue-500/20 transition-all">
                                            <Package size={28} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                                            {expanded === order.id && (
                                                <motion.div
                                                    layoutId="glow"
                                                    className="absolute -inset-2 bg-blue-500/10 blur-xl rounded-full"
                                                />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-4 mb-2">
                                                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">{order.order_number}</h3>
                                                <ExternalLink size={14} className="text-slate-300 group-hover:text-blue-500 transition-all" />
                                            </div>
                                            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                <Clock size={12} className="text-blue-500" />
                                                <span>Initialized: {new Date(order.created_at).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-10 mt-8 lg:mt-0">
                                        <div className="hidden xl:block">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 flex items-center gap-2">
                                                <User size={10} /> Entity Owner
                                            </p>
                                            <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter">{order.user?.full_name || 'Anonymous Node'}</p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Asset Value</p>
                                            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">KSh {Number(order.total_amount).toLocaleString()}</p>
                                        </div>

                                        <div
                                            className="px-6 py-3 rounded-2xl flex items-center gap-3 border-2 transition-all"
                                            style={{ backgroundColor: config.bg, borderColor: `${config.color}30`, color: config.color }}
                                        >
                                            <config.icon size={16} />
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{config.label}</span>
                                        </div>

                                        <button className={`w-14 h-14 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 flex items-center justify-center transition-transform duration-500 ${expanded === order.id ? 'rotate-180 text-blue-500 bg-blue-500/5' : 'text-slate-400'}`}>
                                            <ChevronDown size={24} />
                                        </button>
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {expanded === order.id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                                            className="border-t-2 border-slate-50 dark:border-white/5"
                                        >
                                            <div className="p-12 space-y-12 bg-slate-50/30 dark:bg-white/[0.01]">
                                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-16">
                                                    <div className="space-y-6">
                                                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Asset Manifest</h4>
                                                        <div className="rounded-[2.5rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 overflow-hidden shadow-2xl shadow-black/5">
                                                            <div className="divide-y divide-slate-100 dark:divide-white/5">
                                                                {order.items?.map((item, i) => (
                                                                    <div key={i} className="flex justify-between p-8 text-sm font-bold group/item hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                                                        <div className="flex items-center gap-4">
                                                                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                                                                            <span className="text-slate-900 dark:text-white">{item.quantity}× <span className="uppercase tracking-tighter ml-1">{item.product_name}</span></span>
                                                                        </div>
                                                                        <span className="text-slate-500 tabular-nums font-black tracking-tighter">KSh {(Number(item.unit_price) * item.quantity).toLocaleString()}</span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                            <div className="p-10 bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex justify-between items-center">
                                                                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Aggregate Value</span>
                                                                <span className="text-3xl font-black tracking-tighter tabular-nums">KSh {Number(order.total_amount).toLocaleString()}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-10">
                                                        <div className="space-y-6">
                                                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Logistics & Settlement</h4>
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                                                <div className="p-8 rounded-[2rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 flex items-center gap-6 group/settle hover:border-blue-500/20 transition-all">
                                                                    <div className={`w-16 h-16 rounded-[1.25rem] flex items-center justify-center transition-transform group-hover/settle:scale-110 ${order.payment_method === 'mpesa' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                                                        <CreditCard size={28} />
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Settlement Engine</p>
                                                                        <p className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter">{order.payment_method === 'mpesa' ? 'M-Pesa Node' : 'Bank Matrix'}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="p-8 rounded-[2rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 flex items-center gap-6 group/settle hover:border-purple-500/20 transition-all">
                                                                    <div className="w-16 h-16 rounded-[1.25rem] flex items-center justify-center bg-purple-500/10 text-purple-500 transition-transform group-hover/settle:scale-110">
                                                                        <User size={28} />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Entity Contact</p>
                                                                        <p className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter truncate">{order.user?.email || 'N/A'}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-6">
                                                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Protocol Recalibration (Update Phase)</h4>
                                                            <div className="flex flex-wrap gap-3">
                                                                {STATUSES.map(s => (
                                                                    <button
                                                                        key={s}
                                                                        disabled={s === order.status || !!updatingId}
                                                                        onClick={() => updateStatus(order.id, s)}
                                                                        className={`px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${s === order.status
                                                                            ? 'bg-blue-600 text-white shadow-2xl shadow-blue-500/30 ring-4 ring-blue-500/20'
                                                                            : 'bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 hover:border-blue-500/50 text-slate-500 dark:text-slate-400 hover:text-blue-500'
                                                                            } disabled:opacity-50 relative overflow-hidden group/btn`}
                                                                    >
                                                                        <span className="relative z-10 flex items-center gap-2">
                                                                            {updatingId === order.id ? <Loader2 size={12} className="animate-spin" /> : s}
                                                                            {s === order.status && <CheckCircle2 size={12} />}
                                                                        </span>
                                                                        <div className="absolute inset-0 bg-blue-500 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300 opacity-5" />
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
