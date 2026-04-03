import { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Plus, Edit2, Trash2, X, Loader2, AlertCircle, Layers,
    CheckCircle2, LayoutGrid, Folder, Image as ImageIcon,
    RefreshCw, Filter, Search, ArrowRight, Activity,
    Database, Box, Zap
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Category {
    id: string;
    name: string;
    slug: string;
    is_active: boolean;
    product_count: number;
    description: string;
    icon: string;
    image?: string;
}

export const AdminCategories = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [form, setForm] = useState({ name: '', description: '', icon: '', is_active: true });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    const fetchCategories = async () => {
        setRefreshing(true);
        try {
            const { data } = await api.get('/products/admin/categories/');
            setCategories(data.results || data);
        } catch {
            toast.error('Sync failure: Could not obtaining taxonomy readout.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchCategories(); }, []);

    const openCreate = () => {
        setForm({ name: '', description: '', icon: '', is_active: true });
        setImageFile(null);
        setImagePreview(null);
        setEditId(null);
        setModalOpen(true);
    };

    const openEdit = (c: Category) => {
        setForm({ name: c.name, description: c.description, icon: c.icon, is_active: c.is_active });
        setImageFile(null);
        setImagePreview(c.image || null);
        setEditId(c.id);
        setModalOpen(true);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append('name', form.name);
            formData.append('description', form.description);
            formData.append('icon', form.icon);
            formData.append('is_active', String(form.is_active));
            if (imageFile) formData.append('image', imageFile);

            if (editId) {
                await api.patch(`/products/admin/categories/${editId}/`, formData);
                toast.success('Protocol update: Category recoilibrated.');
            } else {
                await api.post('/products/admin/categories/', formData);
                toast.success('Protocol update: Category initialized.');
            }
            setModalOpen(false);
            fetchCategories();
        } catch (err: any) {
            toast.error(err.response?.data?.name?.[0] || 'Operation failed');
        } finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        try {
            await api.delete(`/products/admin/categories/${id}/`);
            toast.success('Protocol breach: Category purged.');
            setDeleteConfirm(null);
            fetchCategories();
        } catch { toast.error('Termination failure: Check for child dependencies.'); }
    };

    return (
        <div className="space-y-16 page-transition">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-indigo-500 mb-6 bg-indigo-500/5 w-fit px-5 py-2 rounded-full border border-indigo-500/10">
                        <Layers size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Taxonomy Architecture Control</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-4">Node Clusters.</h1>
                    <p className="text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                        Organize your store's complex product hierarchy. Manage parent nodes, oversee category visibility, and monitor product distribution across the global cluster.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchCategories}
                        className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                    >
                        <RefreshCw size={24} className={refreshing ? 'animate-spin' : ''} />
                    </button>
                    <button onClick={openCreate} className="btn-primary-premium h-20 px-12 rounded-[2rem] shadow-2xl shadow-indigo-500/20 group">
                        <Plus size={22} className="group-hover:rotate-90 transition-transform duration-500" />
                        Initialize Node
                    </button>
                </div>
            </header>

            {loading && categories.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-40 gap-6">
                    <Loader2 className="animate-spin text-indigo-500" size={48} />
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Syncing Cluster Topology...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
                    <AnimatePresence mode="popLayout" initial={false}>
                        {categories.map((cat, i) => (
                            <motion.div
                                key={cat.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: i * 0.05 }}
                                className="premium-card p-10 group relative border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] hover:border-indigo-500/20 transition-all hover:shadow-2xl hover:shadow-indigo-500/5 min-h-[340px] flex flex-col justify-between overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-10 transition-all duration-700">
                                    <Box size={160} />
                                </div>

                                <div className="space-y-8 relative z-10">
                                    <div className="flex items-start justify-between">
                                        <div className="w-20 h-20 rounded-[2rem] bg-slate-900 dark:bg-white/5 border-4 border-white dark:border-white/10 flex items-center justify-center text-4xl overflow-hidden shadow-2xl group-hover:scale-110 transition-transform">
                                            {cat.image ? (
                                                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="opacity-80">{cat.icon || "📁"}</span>
                                            )}
                                        </div>
                                        <div className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border-2 flex items-center gap-3 ${cat.is_active ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' : 'bg-slate-500/5 text-slate-400 border-slate-500/20'}`}>
                                            <div className={`w-2.5 h-2.5 rounded-full ${cat.is_active ? 'bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-slate-400'}`} />
                                            {cat.is_active ? 'Operational' : 'Halted'}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2 group-hover:text-indigo-600 transition-colors leading-none">{cat.name}</h3>
                                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                                            <Database size={14} className="text-indigo-500" />
                                            {cat.product_count} Child Entities
                                        </div>
                                    </div>

                                    {cat.description && (
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed max-w-xs">
                                            {cat.description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-4 pt-10 mt-auto opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all relative z-10">
                                    <button
                                        onClick={() => openEdit(cat)}
                                        className="h-16 px-8 rounded-2xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-3 flex-1 shadow-sm"
                                    >
                                        <Edit2 size={16} /> Recalibrate
                                    </button>
                                    <button
                                        onClick={() => setDeleteConfirm(cat.id)}
                                        className="w-16 h-16 rounded-2xl border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:border-rose-500 hover:text-rose-500 transition-all flex items-center justify-center active:scale-95 shadow-sm"
                                    >
                                        <Trash2 size={24} />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Category Form Modal */}
            <AnimatePresence>
                {modalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl" />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 40 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 40 }}
                            className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-white dark:border-white/10 shadow-2xl overflow-hidden"
                        >
                            <header className="p-12 border-b-2 border-slate-50 dark:border-white/5 flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.02]">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30">
                                        <Zap size={32} />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">{editId ? 'Recalibrate' : 'Initialize'} Node</h2>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Configuration of category topology cluster.</p>
                                    </div>
                                </div>
                                <button onClick={() => setModalOpen(false)} className="p-3 rounded-2xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all">
                                    <X size={24} />
                                </button>
                            </header>

                            <form onSubmit={handleSave} className="p-12 space-y-10">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-1">Cluster Identifier</label>
                                    <input
                                        required
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        className="w-full h-18 px-8 bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-[1.75rem] text-xl font-black text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/30 transition-all uppercase placeholder:italic"
                                        placeholder="Enter category name..."
                                    />
                                </div>

                                <div className="grid grid-cols-[112px_1fr] gap-8">
                                    <div className="w-28 h-28 rounded-[2rem] bg-slate-900 dark:bg-white/5 border-4 border-slate-100 dark:border-white/10 flex items-center justify-center relative overflow-hidden shrink-0 group/img shadow-2xl">
                                        {imagePreview ? (
                                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <ImageIcon size={32} className="text-slate-500" />
                                        )}
                                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-col items-center justify-center text-white p-2">
                                            <ImageIcon size={20} className="mb-1" />
                                            <span className="text-[8px] font-black uppercase tracking-widest text-center">Update Map</span>
                                        </div>
                                        <input type="file" onChange={handleImageChange} accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-1">Symbol Allocation (Emoji)</label>
                                        <input
                                            value={form.icon}
                                            onChange={e => setForm({ ...form, icon: e.target.value })}
                                            className="w-full h-18 px-8 bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-[1.75rem] text-4xl flex items-center justify-center text-center focus:outline-none focus:border-indigo-500/30 transition-all"
                                            placeholder="📁"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-1">Manifest Description</label>
                                    <textarea
                                        rows={4}
                                        value={form.description}
                                        onChange={e => setForm({ ...form, description: e.target.value })}
                                        className="w-full px-8 py-6 bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-[1.75rem] text-base font-bold text-slate-600 dark:text-slate-300 focus:outline-none focus:border-indigo-500/30 transition-all resize-none leading-relaxed"
                                        placeholder="Detailed cluster description protocol..."
                                    />
                                </div>

                                <div className="p-8 rounded-[2rem] bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10">
                                    <label className="flex items-center justify-between cursor-pointer group">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${form.is_active ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xl shadow-emerald-500/30' : 'bg-slate-100 dark:bg-white/10 border-slate-200 dark:border-white/10'}`}>
                                                <CheckCircle2 size={24} />
                                            </div>
                                            <div>
                                                <span className="block text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter">Cluster Activation</span>
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Visible to all consumer nodes</span>
                                            </div>
                                        </div>
                                        <div className={`w-14 h-8 rounded-full border-2 transition-all p-1 relative ${form.is_active ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-200 dark:bg-white/10 border-slate-300 dark:border-white/10'}`}>
                                            <motion.div
                                                animate={{ x: form.is_active ? 24 : 0 }}
                                                className="w-5 h-5 rounded-full bg-white shadow-sm"
                                            />
                                        </div>
                                        <input type="checkbox" className="hidden" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} />
                                    </label>
                                </div>

                                <div className="flex gap-6 pt-6">
                                    <button type="button" onClick={() => setModalOpen(false)} className="flex-1 h-20 rounded-[1.75rem] bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 font-black text-[10px] uppercase tracking-[0.4em] hover:bg-slate-900 hover:text-white transition-all shadow-xl">Abort</button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex-[1.5] h-20 rounded-[1.75rem] bg-indigo-600 text-white font-black text-[10px] uppercase tracking-[0.4em] shadow-2xl shadow-indigo-500/30 hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-4"
                                    >
                                        {saving ? <Loader2 size={20} className="animate-spin text-white" /> : <Layers size={20} />}
                                        {saving ? 'Processing...' : (editId ? 'Commit Recalibration' : 'Execute Initial Deployment')}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation */}
            <AnimatePresence>
                {deleteConfirm && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/95 backdrop-blur-xl" onClick={() => setDeleteConfirm(null)} />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative bg-white dark:bg-slate-900 rounded-[3rem] p-12 max-w-md w-full text-center space-y-10 shadow-2xl border-2 border-rose-500/20"
                        >
                            <div className="w-24 h-24 bg-rose-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border-2 border-rose-500/20 shadow-2xl shadow-rose-500/10">
                                <AlertCircle size={48} className="text-rose-600" />
                            </div>
                            <div className="space-y-4">
                                <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Purge Node?</h3>
                                <p className="text-base font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                                    Terminating this node may destabilize child entities assigned to this cluster. This protocol is non-reversible.
                                </p>
                            </div>
                            <div className="flex flex-col gap-4">
                                <button
                                    onClick={() => handleDelete(deleteConfirm)}
                                    className="h-20 bg-rose-600 text-white font-black text-[10px] uppercase tracking-[0.4em] rounded-[1.75rem] shadow-2xl shadow-rose-500/30 hover:scale-[1.02] active:scale-95 transition-all outline-none"
                                >
                                    Confirm Deletion
                                </button>
                                <button
                                    onClick={() => setDeleteConfirm(null)}
                                    className="h-16 text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="premium-card p-12 bg-slate-900 border-2 border-slate-800 flex flex-col xl:flex-row items-center justify-between gap-12 group">
                <div className="flex items-center gap-10 text-left">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-500/10 text-indigo-400 flex items-center justify-center backdrop-blur-3xl shadow-2xl group-hover:rotate-12 transition-transform duration-500 shrink-0 border border-indigo-500/20">
                        <LayoutGrid size={48} />
                    </div>
                    <div>
                        <h4 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">Cluster Intelligence Optimized.</h4>
                        <p className="text-slate-400 font-medium max-w-2xl text-lg leading-relaxed">The taxonomy grid is currently hosting <span className="text-indigo-400 font-bold">{categories.length} neural clusters</span>. Child product distribution is vectorized for maximum retrieval speed.</p>
                    </div>
                </div>
                <div className="flex gap-6 shrink-0">
                    <button className="h-18 px-10 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/10 transition-all">
                        Export Graph
                    </button>
                    <button className="h-18 px-12 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-indigo-500/30">
                        Hierarchy Hub
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminCategories;
