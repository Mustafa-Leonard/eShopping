import { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Loader2, Eye, Users, Package, ChevronRight, Activity,
    ShieldCheck, Calendar, Mail, User, ArrowLeft, TrendingUp,
    Hash, DollarSign, RefreshCw, Filter, Search, MoreHorizontal
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Customer {
    id: string;
    email: string;
    full_name: string;
    created_at: string;
    is_active: boolean;
    order_count?: number;
    avatar_url?: string;
}

interface CustomerOrder {
    id: string;
    order_number: string;
    status: string;
    total_amount: string;
    created_at: string;
    items: Array<{ product_name: string; quantity: number; unit_price: string }>;
}

const statusColor = (s: string) => ({
    delivered: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    shipped: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    processing: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    pending: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    cancelled: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    confirmed: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
}[s] || 'text-slate-400 bg-slate-400/10 border-slate-400/20');

export const AdminCustomers = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<Customer | null>(null);
    const [history, setHistory] = useState<CustomerOrder[]>([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => { fetchCustomers(); }, []);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/auth/admin/customers/');
            setCustomers(data.results || data);
        } catch { toast.error('Identity sync failure: Could not retrieve customer database.'); }
        finally { setLoading(false); }
    };

    const viewHistory = async (customer: Customer) => {
        setSelected(customer);
        setHistoryLoading(true);
        try {
            const { data } = await api.get(`/auth/admin/customers/${customer.id}/`);
            setHistory(data.orders || []);
        } catch { toast.error('Could not decrypt order history telemetry.'); }
        finally { setHistoryLoading(false); }
    };

    const filtered = customers.filter(c =>
        c.full_name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );

    if (selected) {
        return (
            <div className="space-y-16 page-transition pb-32">
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => setSelected(null)}
                        className="flex items-center gap-4 text-slate-400 hover:text-indigo-600 transition-colors group"
                    >
                        <div className="w-14 h-14 rounded-2xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 flex items-center justify-center group-hover:border-indigo-500/30 group-hover:bg-indigo-500/5 transition-all">
                            <ArrowLeft size={24} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Return to Identity Matrix</span>
                    </button>
                    <div className="flex items-center gap-4">
                        <div className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] border-2 ${selected.is_active ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20 shadow-2xl shadow-emerald-500/10' : 'bg-rose-500/5 text-rose-500 border-rose-500/20'}`}>
                            {selected.is_active ? 'Operational: Signal Active' : 'Restricted: Protocol Locked'}
                        </div>
                    </div>
                </div>

                <div className="premium-card p-14 relative overflow-hidden bg-white dark:bg-white/[0.02] border-2 border-slate-50 dark:border-white/5 rounded-[3.5rem]">
                    <div className="absolute top-0 right-0 p-16 opacity-[0.03] text-indigo-600 group-hover:scale-110 transition-transform">
                        <User size={260} />
                    </div>
                    <div className="flex flex-col xl:flex-row items-center gap-14 relative z-10">
                        <div className="w-44 h-44 rounded-[4rem] bg-slate-900 border-4 border-white dark:border-white/10 flex items-center justify-center text-white text-6xl font-black shadow-2xl shadow-indigo-500/20 shrink-0">
                            {selected.avatar_url ? (
                                <img src={selected.avatar_url} alt="" className="w-full h-full object-cover rounded-[3.8rem]" />
                            ) : selected.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div className="text-center xl:text-left space-y-6">
                            <div>
                                <h2 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-[0.9] mb-4">{selected.full_name}.</h2>
                                <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.6em] mb-4">Neural Signature: {selected.id}</p>
                            </div>
                            <div className="flex flex-wrap items-center justify-center xl:justify-start gap-4">
                                <div className="flex items-center gap-4 px-6 py-3 bg-slate-50 dark:bg-white/5 rounded-2xl border-2 border-slate-50 dark:border-white/10">
                                    <Mail size={16} className="text-indigo-500" />
                                    <span className="text-sm font-black text-slate-600 dark:text-slate-300 uppercase tracking-tight">{selected.email}</span>
                                </div>
                                <div className="flex items-center gap-4 px-6 py-3 bg-slate-50 dark:bg-white/5 rounded-2xl border-2 border-slate-50 dark:border-white/10">
                                    <Calendar size={16} className="text-purple-500" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Initialized: {new Date(selected.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-10">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30">
                            <Activity size={28} />
                        </div>
                        <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Engagement Telemetry</h3>
                    </div>

                    {historyLoading ? (
                        <div className="flex flex-col items-center justify-center py-40 gap-8">
                            <div className="relative w-28 h-28">
                                <div className="absolute inset-0 rounded-full border-8 border-slate-50 dark:border-white/5" />
                                <div className="absolute inset-0 rounded-full border-t-8 border-indigo-600 animate-spin" />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Decrypting Identity Flow...</p>
                        </div>
                    ) : history.length === 0 ? (
                        <div className="premium-card p-32 text-center border-4 border-dashed border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.01]">
                            <Package size={64} className="mx-auto mb-10 text-slate-200 dark:text-slate-800" />
                            <h4 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-4">Zero Signal History.</h4>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 max-w-sm mx-auto leading-relaxed">This identity node has not yet initiated any fulfillment protocols on the platform matrix.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                            {history.map((order, i) => (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="premium-card p-10 group hover:border-indigo-500/30 transition-all bg-white dark:bg-white/[0.02] border-2 border-slate-50 dark:border-white/5 rounded-[2.5rem]"
                                >
                                    <div className="flex items-start justify-between mb-10">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <Hash size={14} className="text-indigo-600" />
                                                <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">{order.order_number}</p>
                                            </div>
                                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{new Date(order.created_at).toLocaleDateString()}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-4">
                                            <span className={`text-[9px] font-black px-5 py-2.5 rounded-2xl border-2 uppercase tracking-[0.2em] shadow-sm ${statusColor(order.status)}`}>
                                                {order.status}
                                            </span>
                                            <div className="flex items-center gap-2 text-3xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">
                                                <span className="text-xs text-slate-400 opacity-50 uppercase tracking-widest font-black">KSh</span>
                                                {Number(order.total_amount).toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-4 p-8 rounded-[2rem] bg-slate-50 dark:bg-white/5 border-2 border-slate-50 dark:border-white/10 group-hover:border-indigo-500/10 transition-all">
                                        {order.items?.map((item, i) => (
                                            <div key={i} className="flex items-center gap-4 text-sm font-black text-slate-500 dark:text-slate-400 leading-none group/item">
                                                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 opacity-30 group-hover/item:opacity-100 transition-opacity" />
                                                <span className="flex-1 uppercase tracking-tight truncate">{item.product_name}</span>
                                                <span className="text-slate-900 dark:text-white tabular-nums tracking-tighter">{item.quantity}×</span>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-16 page-transition pb-32">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                <div className="max-w-4xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.75rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30 border-4 border-white dark:border-white/10">
                            <Users size={32} />
                        </div>
                        <div className="px-6 py-2.5 rounded-full bg-indigo-500/5 border-2 border-indigo-500/10 flex items-center gap-3">
                            <Activity size={14} className="animate-pulse text-indigo-500" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400">Identity Registry Stream Active</span>
                        </div>
                    </div>
                    <h1 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-6">Identity Registry.</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">
                        Comprehensive ledger of centralized identities, engagement telemetry, and lifecycle status tracking. Universal surveillance of all registered nodes and interaction vectors.
                    </p>
                </div>
                <div className="flex items-center gap-8 shrink-0">
                    <div className="relative group w-full xl:w-[450px]">
                        <Search size={24} className="absolute left-8 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Locate Identity Node by Email / Name..."
                            className="w-full h-20 pl-20 pr-8 bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-[2rem] font-black text-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/30 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-700 uppercase tracking-tighter outline-none"
                        />
                    </div>
                    <button onClick={fetchCustomers} className="w-20 h-20 rounded-[2rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-400 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all group active:scale-95 shadow-sm">
                        <RefreshCw size={28} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </header>


            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 gap-6">
                    <Loader2 className="animate-spin text-blue-500" size={48} />
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Syncing Global Identity Pool...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="rounded-[3rem] p-32 text-center border-4 border-dashed border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.01]">
                    <Users size={64} className="mx-auto text-slate-200 mb-6" />
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracing-tighter uppercase mb-2">No Identities Matching Query.</h3>
                    <p className="text-sm font-medium text-slate-500">The current search parameters do not intersect with any registered identity nodes.</p>
                </div>
            ) : (
                <div className="premium-card overflow-hidden border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.01]">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b-2 border-slate-100 dark:border-white/10">
                                    <th className="text-left px-10 py-8">Identity Module</th>
                                    <th className="text-left px-10 py-8">Communication Node</th>
                                    <th className="text-left px-10 py-8">Protocol Join Date</th>
                                    <th className="text-center px-10 py-8">Fulfillment Index</th>
                                    <th className="text-left px-10 py-8">Neural Status</th>
                                    <th className="text-right px-10 py-8">Control</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {filtered.map(c => (
                                    <tr key={c.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors">
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-5">
                                                <div className="w-14 h-14 rounded-[1.25rem] bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center font-black text-blue-500 text-lg border border-blue-500/20 group-hover:scale-110 transition-transform">
                                                    {c.full_name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <span className="block font-black text-slate-900 dark:text-white tracking-tighter uppercase text-base">{c.full_name}</span>
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {c.id.slice(0, 8)}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-300">
                                                <Mail size={14} className="text-slate-300" />
                                                {c.email}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                                                {new Date(c.created_at).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-center">
                                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950 text-white font-black text-xs shadow-xl">
                                                <TrendingUp size={12} className="text-blue-400" />
                                                {(c as any).order_count || 0}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <span className={`text-[9px] font-black px-4 py-2 rounded-xl border-2 uppercase tracking-[0.15em] ${c.is_active ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' : 'bg-rose-500/5 text-rose-500 border-rose-500/20'}`}>
                                                {c.is_active ? 'Operational' : 'Restricted'}
                                            </span>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            <button
                                                onClick={() => viewHistory(c)}
                                                className="w-12 h-12 rounded-xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:border-blue-500 hover:text-blue-500 transition-all flex items-center justify-center group/btn active:scale-95 shadow-sm"
                                            >
                                                <Eye size={20} className="group-hover/btn:scale-110 transition-transform" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};
