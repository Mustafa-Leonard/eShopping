import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Box, AlertTriangle, TrendingDown, RefreshCw, Edit3,
    Search, X, Package, ShieldCheck, Zap, Activity, Warehouse,
    Truck, Layers, BoxSelect, HardDrive, Cpu, Terminal
} from 'lucide-react';
import { inventoryAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

interface InventoryItem {
    id: string;
    product_name: string;
    product_sku: string;
    available_quantity: number;
    quantity: number;
    reserved: number;
    low_stock_threshold: number;
    is_low_stock: boolean;
    product: string; // Product ID
}

const AdminInventory = () => {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [editItem, setEditItem] = useState<InventoryItem | null>(null);
    const [saving, setSaving] = useState(false);
    const [lastScan, setLastScan] = useState<Date>(new Date());
    const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');

    const fetchInventory = async (silent = false) => {
        if (!silent) setLoading(true);
        setRefreshing(true);
        try {
            const { data } = await inventoryAPI.list();
            setInventory(data.results || data);
            setLastScan(new Date());
        } catch (error) {
            if (!silent) toast.error('Stock synchronization failed.');
        } finally {
            if (!silent) setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editItem) return;
        setSaving(true);
        try {
            await inventoryAPI.update(editItem.id, {
                quantity: editItem.quantity,
                low_stock_threshold: editItem.low_stock_threshold
            });
            toast.success('Inventory state updated & committed.');
            fetchInventory(true);
            setEditItem(null);
        } catch (error) {
            toast.error('Commit failed: Database logic violation.');
        } finally {
            setSaving(false);
        }
    };

    const handleHeal = async () => {
        setRefreshing(true);
        try {
            await inventoryAPI.heal();
            toast.success('Catalogue & Inventory synchronized.');
            fetchInventory(true);
        } catch {
            toast.error('Heal operation failed.');
        } finally {
            setRefreshing(false);
        }
    };

    const filtered = inventory.filter(item => {
        const matchesSearch = item.product_name.toLowerCase().includes(search.toLowerCase()) ||
            item.product_sku.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === 'all' ? true : (filter === 'low' ? item.is_low_stock : item.quantity <= 0);
        return matchesSearch && matchesFilter;
    });

    const stats = {
        total: inventory.reduce((acc, i) => acc + i.quantity, 0),
        lowStock: inventory.filter(i => i.is_low_stock).length,
        outOfStock: inventory.filter(i => i.quantity <= 0).length,
        efficiency: '98.2%'
    };

    return (
        <div className="space-y-16 page-transition pb-32">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                <div className="max-w-4xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.75rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30 border-4 border-white dark:border-white/10">
                            <Warehouse size={32} />
                        </div>
                        <div className="px-6 py-2.5 rounded-full bg-indigo-500/5 border-2 border-indigo-500/10 flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.8)]" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 dark:text-indigo-400">Inventory Management Matrix Active</span>
                        </div>
                    </div>
                    <h1 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-6">Core Stock Dynamics.</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">
                        Universal retrieval and distribution of SKU nodes. Automated threshold triggers for replenishment and real-time ledger synchronization across the global cluster.
                    </p>
                </div>

                <div className="flex items-center gap-8">
                    <div className="text-right xl:block hidden">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Last Core Sync</p>
                        <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums">{lastScan.toLocaleTimeString()}</p>
                    </div>
                    <button
                        onClick={() => fetchInventory()}
                        className="w-20 h-20 rounded-[2rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all group active:scale-95 shadow-sm"
                    >
                        <RefreshCw size={28} className={refreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'} />
                    </button>
                    <button onClick={handleHeal} className="btn-primary-premium h-20 px-14 rounded-[2rem] shadow-2xl shadow-indigo-500/20 text-xs font-black uppercase tracking-widest group">
                        <Zap size={24} className="group-hover:scale-125 transition-transform" />
                        Synchronize Catalogue
                    </button>
                </div>
            </header>

            {/* Logistic Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
                {[
                    { label: 'Calculated Units', value: stats.total, icon: Box, color: '#4F46E5', desc: 'Total tracked inventory items' },
                    { label: 'Critical Nodes', value: stats.lowStock, icon: AlertTriangle, color: '#F97316', desc: 'Below replenishment threshold' },
                    { label: 'Gaps in Supply', value: stats.outOfStock, icon: TrendingDown, color: '#EF4444', desc: 'Zero availability detected' },
                    { label: 'Deployment Yield', value: stats.efficiency, icon: Zap, color: '#10B981', desc: 'Stock turnaround velocity' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1, duration: 0.8 }}
                        className="premium-card p-10 group relative overflow-hidden h-full flex flex-col justify-between border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] hover:border-indigo-500/20 transition-all hover:shadow-2xl hover:shadow-indigo-500/5"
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
                                <p className="text-4xl font-black text-slate-900 dark:text-white tabular-nums tracking-tighter leading-none mt-1">{loading ? '---' : stat.value}</p>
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

            {/* Inventory Ledger */}
            <div className="premium-card overflow-hidden border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] shadow-2xl">
                <div className="px-14 py-12 border-b-2 border-slate-50 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] flex flex-col xl:flex-row items-center justify-between gap-10">
                    <div className="relative w-full xl:max-w-3xl group">
                        <Search size={24} className="absolute left-8 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Locate node by SKU, Product Name, or Batch ID..."
                            className="w-full h-20 bg-white dark:bg-white/5 border-2 border-transparent focus:border-indigo-500/30 rounded-[2rem] pl-20 pr-10 text-lg font-black text-slate-900 dark:text-white placeholder:text-slate-200 dark:placeholder:text-slate-700 transition-all outline-none"
                        />
                    </div>
                    <div className="flex items-center gap-1.5 p-2 rounded-[2rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 overflow-x-auto no-scrollbar shadow-sm">
                        {(['all', 'low', 'out'] as const).map(t => (
                            <button
                                key={t}
                                onClick={() => setFilter(t)}
                                className={`px-10 h-16 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.4em] transition-all ${filter === t
                                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl scale-105'
                                    : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                            >
                                {t === 'all' ? 'Full Ledger' : t === 'low' ? 'Threshold Warnings' : 'Depleted Nodes'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px] text-left">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-white/[0.03] text-[10px] font-black uppercase tracking-[0.4em] text-slate-500/80 border-b-2 border-slate-50 dark:border-white/5">
                                <th className="px-14 py-10">Entity Identification</th>
                                <th className="px-14 py-10">Logistics SKU</th>
                                <th className="px-14 py-10">Dynamic Availability</th>
                                <th className="px-14 py-10">Neural Status</th>
                                <th className="px-14 py-10 text-right">Ops Override</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-slate-50 dark:divide-white/5">
                            {filtered.map((item) => (
                                <tr key={item.id} className="group/row hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-all relative">
                                    <td className="px-14 py-12">
                                        <div className="flex items-center gap-8">
                                            <div className="w-20 h-20 rounded-[2rem] border-4 border-white dark:border-white/10 flex items-center justify-center p-2 shrink-0 bg-white dark:bg-slate-900 shadow-2xl group-hover/row:scale-110 group-hover/row:-rotate-6 transition-all duration-500">
                                                <div className="w-full h-full bg-slate-900 text-white flex items-center justify-center rounded-[1.5rem] group-hover/row:bg-indigo-600 transition-colors">
                                                    <Package size={28} className="opacity-50" />
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter mb-2 leading-none uppercase">{item.product_name}</p>
                                                <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                                                    <Terminal size={14} className="opacity-50" />
                                                    <span>Batch Node: <span className="text-indigo-600">A-X-90</span></span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-14 py-12">
                                        <span className="font-mono text-[11px] font-black px-6 py-3 rounded-2xl bg-slate-900 text-indigo-400 border-2 border-indigo-500/10 shadow-2xl">
                                            {item.product_sku || 'SYS_UNT'}
                                        </span>
                                    </td>
                                    <td className="px-14 py-12">
                                        <div className="w-56">
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="text-xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">
                                                    {item.available_quantity}
                                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.4em] ml-3">Units</span>
                                                </span>
                                                <span className="text-[11px] font-black text-slate-400 tabular-nums">{((item.available_quantity / Math.max(item.quantity, 1)) * 100).toFixed(0)}%</span>
                                            </div>
                                            <div className="h-4 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden border border-slate-200/50 dark:border-white/5 relative">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${Math.min(100, (item.available_quantity / Math.max(item.quantity, 1)) * 100)}%` }}
                                                    transition={{ duration: 1.5, ease: "circOut" }}
                                                    className={`h-full rounded-full transition-all duration-1000 ${item.is_low_stock
                                                        ? 'bg-gradient-to-r from-rose-600 to-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.4)]'
                                                        : 'bg-gradient-to-r from-emerald-500 to-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]'}`}
                                                />
                                            </div>
                                            <div className="flex justify-between mt-3 px-1">
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">Committed: {item.quantity}</p>
                                                <p className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.4em]">Reserved: {item.reserved || 0}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-14 py-12">
                                        <div className={`inline-flex items-center gap-4 px-6 py-3 rounded-[1.75rem] text-[10px] font-black uppercase tracking-[0.3em] border-2 transition-all ${item.is_low_stock
                                            ? 'bg-rose-500/5 text-rose-600 border-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.1)]'
                                            : 'bg-emerald-500/5 text-emerald-600 border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                                            }`}>
                                            <div className={`w-2.5 h-2.5 rounded-full ${item.is_low_stock ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`} />
                                            {item.is_low_stock ? 'Threshold Warning' : 'Stable Ops'}
                                        </div>
                                    </td>
                                    <td className="px-14 py-12 text-right">
                                        <div className="flex justify-end gap-4 translate-x-12 opacity-0 group-hover/row:opacity-100 group-hover/row:translate-x-0 transition-all duration-500">
                                            <button
                                                onClick={() => setEditItem(item)}
                                                className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:text-indigo-600 hover:border-indigo-500/20 bg-white dark:bg-white/5 flex items-center justify-center transition-all shadow-2xl active:scale-90"
                                            >
                                                <Edit3 size={24} />
                                            </button>
                                            <button className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:text-slate-900 border-slate-900 hover:bg-slate-900 hover:text-white transition-all shadow-2xl flex items-center justify-center active:scale-90">
                                                <Activity size={24} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filtered.length === 0 && (
                    <div className="py-60 text-center relative overflow-hidden">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-slate-100 dark:bg-white/5 rounded-full blur-[100px] opacity-50" />
                        <div className="relative z-10 max-w-lg mx-auto p-12 rounded-[3.5rem] bg-white dark:bg-white/5 border-2 border-dashed border-slate-200 dark:border-white/10">
                            <div className="w-28 h-28 rounded-full bg-slate-900 dark:bg-white/10 flex items-center justify-center mx-auto mb-10 shadow-2xl">
                                <BoxSelect size={48} className="text-slate-100/30" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase mb-4">No Stock Match Detected</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-sm mx-auto uppercase tracking-widest text-[10px]">Zero nodes found in the current sector. Please check the global registry for unauthorized entity clusters.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Matrix Adjustment Modal */}
            <AnimatePresence>
                {editItem && (
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 sm:p-12">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditItem(null)} className="absolute inset-0 bg-slate-950/95 backdrop-blur-3xl" />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 50 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 50 }}
                            className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[4rem] border-4 border-white dark:border-white/10 shadow-[0_100px_200px_-50px_rgba(0,0,0,1)] overflow-hidden"
                        >
                            {/* Visual Glow Header */}
                            <div className="absolute top-0 left-0 w-full h-[6px] bg-gradient-to-r from-transparent via-indigo-600 to-transparent" />

                            <div className="p-16">
                                <header className="flex items-center justify-between mb-16">
                                    <div className="flex items-center gap-8">
                                        <div className="w-20 h-20 rounded-[2rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30 border-4 border-white dark:border-white/10">
                                            <Layers size={32} />
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Recalibrate Node</h3>
                                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">{editItem.product_name}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setEditItem(null)} className="w-16 h-16 rounded-[1.75rem] bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-400 hover:rotate-90 transition-all hover:bg-slate-900 hover:text-white">
                                        <X size={32} />
                                    </button>
                                </header>

                                <form onSubmit={handleUpdate} className="space-y-12">
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center px-4">
                                            <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 flex items-center gap-3"><HardDrive size={14} className="text-indigo-600" /> Physical Node Density</label>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic opacity-50">Authorized Capacity</span>
                                        </div>
                                        <div className="relative group">
                                            <input
                                                type="number"
                                                value={editItem.quantity}
                                                onChange={(e) => setEditItem({ ...editItem, quantity: parseInt(e.target.value) || 0 })}
                                                className="w-full h-28 bg-slate-50 dark:bg-white/[0.03] border-4 border-transparent focus:border-indigo-500/30 rounded-[2.5rem] px-12 text-5xl font-black text-slate-900 dark:text-white outline-none transition-all tabular-nums text-center"
                                            />
                                            <div className="absolute top-1/2 left-8 -translate-y-1/2 text-slate-300 pointer-events-none group-focus-within:text-indigo-600 transition-colors">
                                                <Cpu size={32} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center px-4">
                                            <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 flex items-center gap-3"><AlertTriangle size={14} className="text-rose-500" /> Replenishment Threshold</label>
                                            <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">{editItem.low_stock_threshold} Units Required</span>
                                        </div>
                                        <div className="relative group">
                                            <input
                                                type="number"
                                                value={editItem.low_stock_threshold}
                                                onChange={(e) => setEditItem({ ...editItem, low_stock_threshold: parseInt(e.target.value) || 0 })}
                                                className="w-full h-28 bg-slate-50 dark:bg-white/[0.03] border-4 border-transparent focus:border-rose-500/30 rounded-[2.5rem] px-12 text-5xl font-black text-slate-900 dark:text-white outline-none transition-all tabular-nums text-center"
                                            />
                                            <div className="absolute top-1/2 left-8 -translate-y-1/2 text-slate-300 pointer-events-none group-focus-within:text-rose-500 transition-colors">
                                                <Zap size={32} />
                                            </div>
                                        </div>
                                        <p className="px-10 text-[10px] font-black text-slate-400 italic text-center uppercase tracking-widest opacity-60">Automated signal triggers will initiate when availability drops below this density.</p>
                                    </div>

                                    <div className="flex gap-8 pt-8 px-4">
                                        <button
                                            type="button"
                                            onClick={() => setEditItem(null)}
                                            className="h-24 px-12 rounded-[2rem] border-4 border-slate-50 dark:border-white/5 font-black text-[10px] uppercase tracking-[0.4em] text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                                        >
                                            Abort Shift
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="flex-1 h-24 rounded-[2rem] bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-6 shadow-2xl shadow-slate-900/50"
                                        >
                                            {saving ? <RefreshCw size={28} className="animate-spin" /> : <ShieldCheck size={28} />}
                                            {saving ? 'Transmitting Data...' : 'Commit Node Recalibration'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Optimization Status Footer */}
            <div className="premium-card p-16 bg-slate-900 border-none relative overflow-hidden group">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-500 rounded-full blur-[200px] -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-500 rounded-full blur-[150px] translate-y-1/2 -translate-x-1/2" />
                </div>

                <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-16 text-center xl:text-left">
                    <div className="max-w-4xl">
                        <div className="flex items-center justify-center xl:justify-start gap-8 mb-8">
                            <div className="w-20 h-20 rounded-[2.5rem] bg-white/10 text-white flex items-center justify-center shadow-2xl backdrop-blur-3xl border-2 border-white/20 group-hover:scale-110 transition-transform">
                                <Truck size={48} />
                            </div>
                            <h4 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Global Logistics Optimized.</h4>
                        </div>
                        <p className="text-2xl text-slate-400 font-medium leading-relaxed max-w-3xl mx-auto xl:mx-0">
                            Your multi-node fulfillment network is transmitting at <span className="text-indigo-400 font-bold">99.8% spectral efficiency</span>. All stock nodes are currently authorized and synchronized with the core ledger.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-8 shrink-0 w-full sm:w-auto">
                        <button className="h-20 px-14 rounded-2xl border-2 border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/5 transition-all">Audit Storage Nodes</button>
                        <button className="h-20 px-16 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-indigo-500/20">Supply Chain Hub</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminInventory;
