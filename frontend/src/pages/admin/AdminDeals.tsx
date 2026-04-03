import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Tag, Plus, Loader2, Sparkles, Percent, X,
    Calendar, Package, ArrowRight,
    Trash2, Edit3, Target, Info, RefreshCw, Activity, Zap, ShieldCheck, Database
} from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatMediaUrl } from '../../utils/media';

export const AdminDeals = () => {
    const [deals, setDeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [products, setProducts] = useState<any[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        product_id: '',
        discount_percentage: '',
        expires_at: ''
    });

    useEffect(() => {
        fetchDeals();
        fetchProducts();
    }, []);

    const fetchDeals = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/advanced/admin/deals/');
            setDeals(data.results || data);
        } catch (error) {
            toast.error('Failed to synchronize campaign telemetry.');
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products/');
            setProducts(data.results || data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                name: formData.name,
                description: formData.description,
                product: formData.product_id,
                discount_percentage: formData.discount_percentage,
                expires_at: formData.expires_at,
                ai_generated: false,
                is_active: true
            };

            if (editId) {
                await api.patch(`/advanced/admin/deals/${editId}/`, payload);
                toast.success('Campaign entity recalibrated.');
            } else {
                await api.post('/advanced/admin/deals/', payload);
                toast.success('New campaign node initialized.');
            }

            closeModal();
            fetchDeals();
        } catch (error) {
            toast.error('Constraint violation: Ensure all parameters are within valid ranges.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Critical: Proceed with full decommissioning of this campaign?')) return;
        try {
            await api.delete(`/advanced/admin/deals/${id}/`);
            toast.success('Campaign entity purged from active memory.');
            fetchDeals();
        } catch (error) {
            toast.error('Decommissioning sequence failed.');
        }
    };

    const openEdit = (deal: any) => {
        setEditId(deal.id);
        setFormData({
            name: deal.name,
            description: deal.description,
            product_id: deal.product,
            discount_percentage: deal.discount_percentage,
            expires_at: new Date(deal.expires_at).toISOString().slice(0, 16)
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditId(null);
        setFormData({
            name: '',
            description: '',
            product_id: '',
            discount_percentage: '',
            expires_at: ''
        });
    };

    const stats = {
        active: deals.length,
        avgDiscount: deals.length ? (deals.reduce((acc, d) => acc + parseFloat(d.discount_percentage), 0) / deals.length).toFixed(0) : 0,
        aiGenerated: deals.filter(d => d.ai_generated).length
    };

    if (loading && deals.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
                <Loader2 className="animate-spin text-blue-500" size={48} />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Syncing Campaign Telemetry Nodes...</p>
            </div>
        );
    }

    return (
        <div className="space-y-16 page-transition">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-purple-600 mb-6 bg-purple-600/5 w-fit px-5 py-2 rounded-full border border-purple-600/10">
                        <Activity size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Campaign Intelligence Matrix</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-4">Promotional Orchestration.</h1>
                    <p className="text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                        Control real-time discounting protocols, manage flash commerce nodes, and monitor campaign performance vectors.
                    </p>
                </div>
                <div className="flex items-center gap-6">
                    <button onClick={fetchDeals} className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm">
                        <RefreshCw size={24} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="btn-primary-premium h-16 px-10 rounded-[1.75rem] shadow-2xl shadow-blue-500/20"
                    >
                        <Plus size={20} /> Deploy Campaign Node
                    </button>
                </div>
            </header>

            {/* Performance Vectors */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {[
                    { label: 'Active Modules', value: stats.active, icon: Target, color: '#3B82F6', desc: 'Running promotional campaigns' },
                    { label: 'Yield Index', value: `${stats.avgDiscount}%`, icon: Percent, color: '#10B981', desc: 'Average discounting magnitude' },
                    { label: 'Neural Nodes', value: stats.aiGenerated, icon: Sparkles, color: '#8B5CF6', desc: 'AI-generated personalized deals' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="premium-card p-10 group relative overflow-hidden border-2 border-slate-50 dark:border-white/5"
                    >
                        <div className="absolute top-0 right-0 p-10 opacity-[0.02] group-hover:opacity-10 transition-opacity translate-x-1/4 -translate-y-1/4">
                            <stat.icon size={180} />
                        </div>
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {deals.map((deal, i) => (
                    <motion.div
                        key={deal.id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="premium-card group relative overflow-hidden border-2 border-transparent hover:border-blue-500/30 flex flex-col h-full bg-white dark:bg-white/[0.02]"
                    >
                        <div className="p-8 pb-0 flex justify-between items-start">
                            <div>
                                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-950 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-xl">
                                    <Zap size={12} className="text-amber-400" /> {Math.round(deal.discount_percentage)}% Efficiency
                                </div>
                            </div>
                            {deal.ai_generated && (
                                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center border border-purple-500/20" title="Neural Link Active">
                                    <Sparkles size={20} />
                                </div>
                            )}
                        </div>

                        <div className="p-8 flex-grow">
                            <h3 className="font-black text-2xl mb-4 text-slate-900 dark:text-white tracking-tighter leading-tight group-hover:text-blue-500 transition-colors uppercase">{deal.name}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 line-clamp-3 leading-relaxed font-medium">{deal.description}</p>

                            <div className="flex items-center gap-6 p-6 rounded-[2rem] bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/5 transition-all group-hover:border-blue-500/10">
                                <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border-2 border-white dark:border-white/10 bg-white shadow-2xl relative">
                                    <img src={formatMediaUrl(deal.product_image) || ''} alt="" className="w-full h-full object-cover" />
                                    <div className="absolute inset-x-0 bottom-0 h-1 bg-blue-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-black text-slate-900 dark:text-white truncate uppercase tracking-tighter">{deal.product_name}</p>
                                    <div className="mt-2 flex items-baseline gap-3">
                                        <span className="text-[10px] text-slate-400 font-black line-through tabular-nums tracking-widest leading-none">KSh {Number(deal.original_price).toLocaleString()}</span>
                                        <span className="text-lg font-black text-blue-500 tabular-nums tracking-tighter leading-none">KSh {Number(deal.discounted_price).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-8 py-6 bg-slate-50 dark:bg-white/[0.03] border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                                <Calendar size={14} className="text-blue-500" />
                                <span>Expires: {new Date(deal.expires_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => openEdit(deal)}
                                    className="w-12 h-12 rounded-xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-500 hover:border-blue-500 hover:text-blue-500 transition-all shadow-sm flex items-center justify-center active:scale-90"
                                >
                                    <Edit3 size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(deal.id)}
                                    className="w-12 h-12 rounded-xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-500 hover:border-rose-500 hover:text-rose-500 transition-all shadow-sm flex items-center justify-center active:scale-90"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Status bar */}
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5">
                            <motion.div initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 1 }} className="h-full w-full bg-gradient-to-r from-blue-600 to-emerald-400 opacity-20" />
                        </div>
                    </motion.div>
                ))}
            </div>

            {deals.length === 0 && (
                <div className="text-center py-40 premium-card bg-slate-50 dark:bg-white/[0.01] border-dashed border-4 border-slate-100 dark:border-white/5">
                    <div className="w-24 h-24 rounded-[3rem] bg-white dark:bg-white/5 flex items-center justify-center mx-auto mb-10 border-2 border-slate-100 dark:border-white/10 shadow-xl">
                        <Tag size={48} className="text-slate-200" />
                    </div>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 uppercase">No Active Campaigns Detected.</h3>
                    <p className="text-base font-medium text-slate-500 dark:text-slate-400 mb-12 max-w-sm mx-auto leading-relaxed">System is awaiting campaign initialization nodes. Dynamic yield protocols are currently idle.</p>
                    <button onClick={() => setIsModalOpen(true)} className="btn-primary-premium h-18 px-12 rounded-[2rem] shadow-2xl shadow-blue-500/20">
                        Initialize Growth Protocol
                    </button>
                </div>
            )}

            {/* SYNERGY MODAL: CREATE/EDIT CAMPAIGN */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-3xl overflow-y-auto">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 50 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 50 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3.5rem] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.6)] border border-white/20 overflow-hidden relative"
                        >
                            <div className="px-12 py-10 border-b border-slate-100 dark:border-white/10 flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.02]">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-[1.75rem] bg-blue-600 text-white flex items-center justify-center shadow-2xl shadow-blue-500/20">
                                        {editId ? <Edit3 size={28} /> : <Plus size={28} />}
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">{editId ? 'Recalibrate Campaign' : 'Synthesize Campaign Node'}</h3>
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-1">Strategic Allocation Module</p>
                                    </div>
                                </div>
                                <button onClick={closeModal} className="w-12 h-12 rounded-2xl bg-white dark:bg-white/10 hover:rotate-90 transition-all text-slate-400 border border-slate-100 dark:border-white/10 flex items-center justify-center">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-12 space-y-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-2">Campaign Identity</label>
                                        <div className="relative group">
                                            <input
                                                required
                                                className="w-full h-16 pl-14 pr-6 bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-500/20 rounded-2xl text-base font-bold text-slate-900 dark:text-white focus:outline-none transition-all"
                                                placeholder="e.g. Q4 TITAN REFRESH"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                            <Info size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-2">Assigned Asset Node</label>
                                        <div className="relative group">
                                            <select
                                                required
                                                className="w-full h-16 pl-14 pr-12 bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-500/20 rounded-2xl text-base font-bold text-slate-900 dark:text-white focus:outline-none transition-all appearance-none"
                                                value={formData.product_id}
                                                onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                                            >
                                                <option value="" disabled className="dark:bg-slate-900">Select Target Node...</option>
                                                {products.map(p => (
                                                    <option key={p.id} value={p.id} className="dark:bg-slate-900">{p.name}</option>
                                                ))}
                                            </select>
                                            <Package size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                                            <ArrowRight size={18} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 rotate-90 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-2">Strategic Vision / Description</label>
                                    <div className="relative group">
                                        <textarea
                                            required
                                            className="w-full pl-14 pr-6 py-6 bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-500/20 rounded-3xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none transition-all min-h-[140px] resize-none leading-relaxed"
                                            placeholder="Document the promotional logic and consumer value proposition..."
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        />
                                        <Database size={20} className="absolute left-6 top-6 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-2">Yield Magnitude (%)</label>
                                        <div className="relative group">
                                            <input
                                                required
                                                type="number"
                                                min="1" max="99"
                                                className="w-full h-16 pl-14 pr-6 bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-emerald-500/20 rounded-2xl text-2xl font-black text-slate-900 dark:text-white focus:outline-none transition-all"
                                                placeholder="00"
                                                value={formData.discount_percentage}
                                                onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })}
                                            />
                                            <Percent size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-2">System Decommissioning (Expiry)</label>
                                        <div className="relative group">
                                            <input
                                                required
                                                type="datetime-local"
                                                className="w-full h-16 pl-14 pr-6 bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-500/20 rounded-2xl text-base font-bold text-slate-900 dark:text-white focus:outline-none transition-all"
                                                value={formData.expires_at}
                                                onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                                            />
                                            <Calendar size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                        </div>
                                        <p className="px-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest">TIP: Set to far future (e.g. 2099) for persistent campaigns.</p>
                                    </div>
                                </div>

                                <div className="pt-8 flex gap-6">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="flex-1 h-18 rounded-2xl border-2 border-slate-100 dark:border-white/10 font-black text-[10px] uppercase tracking-[0.3em] text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-all outline-none"
                                    >
                                        Abort
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 h-18 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-[10px] uppercase tracking-[0.3em] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 group"
                                        disabled={submitting}
                                    >
                                        {submitting ? <Loader2 className="animate-spin" size={20} /> : <ShieldCheck size={20} className="group-hover:scale-125 transition-transform" />}
                                        {editId ? 'Recalibrate campaign' : 'Initialize Node'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
