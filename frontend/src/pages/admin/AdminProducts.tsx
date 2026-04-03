import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit2, Trash2, X, Loader2, AlertCircle,
    Package, Upload, CheckCircle2, Tag, Globe, Settings, Eye,
    Sparkles, ShoppingCart, BarChart3, ChevronRight, ArrowUpRight,
    ArrowLeft, Image as ImageIcon, Check, Terminal, Database, Lock,
    Grid, List, Filter, RefreshCw, Zap, Box, HardDrive, Cpu,
    ShieldCheck, Activity, LayoutGrid
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { productsAPI, extractErrorMessage } from '../../services/api';

interface Category { id: string; name: string; slug: string; is_active: boolean; product_count: number; description: string; icon: string; }
interface Product { id: string; name: string; slug: string; sku: string; price: string; status: string; category: string; category_name: string; average_rating: number; description: string; short_description: string; compare_at_price: string; is_featured: boolean; primary_image: string; }

interface ProductForm {
    name: string; slug: string; sku: string; category: string; description: string;
    short_description: string; price: string; compare_at_price: string; status: string; is_featured: boolean;
}

const EMPTY_FORM: ProductForm = {
    name: '', slug: '', sku: '', category: '', description: '',
    short_description: '', price: '', compare_at_price: '', status: 'active', is_featured: false,
};

export const AdminProducts = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingSlug, setEditingSlug] = useState<string | null>(null);
    const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    const fetchAll = async (silent = false) => {
        if (!silent) setLoading(true);
        setRefreshing(true);
        try {
            const [pRes, cRes] = await Promise.all([
                productsAPI.adminList(),
                productsAPI.adminCategories(),
            ]);
            setProducts(pRes.data.results || pRes.data);
            setCategories(cRes.data.results || cRes.data);
        } catch { toast.error('Catalogue synchronization failed.'); }
        finally { setLoading(false); setRefreshing(false); }
    };

    useEffect(() => { fetchAll(); }, []);

    const openCreate = () => { setForm(EMPTY_FORM); setEditingSlug(null); setImageFile(null); setImagePreview(null); setModalOpen(true); };
    const openEdit = (p: Product) => {
        setForm({
            name: p.name,
            slug: p.slug,
            sku: p.sku,
            category: p.category.toString(),
            description: p.description || '',
            short_description: p.short_description || '',
            price: p.price,
            compare_at_price: p.compare_at_price || '',
            status: p.status,
            is_featured: p.is_featured || false
        });
        setEditingSlug(p.slug);
        setImageFile(null);
        setImagePreview(p.primary_image);
        setModalOpen(true);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                toast.error('Data too dense: Max 2MB image allowed.');
                return;
            }
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        if (!form.category) {
            toast.error('Select an organizational category.');
            setSaving(false); return;
        }

        try {
            const formData = new FormData();
            Object.entries(form).forEach(([key, value]) => {
                if (value !== null && value !== undefined && value !== '') {
                    formData.append(key, value.toString());
                }
            });
            if (imageFile) formData.append('primary_image', imageFile);
            if (!form.slug && form.name) formData.append('slug', form.name.toLowerCase().replace(/\s+/g, '-'));

            if (editingSlug) {
                await productsAPI.adminUpdate(editingSlug, formData);
                toast.success('Asset record committed.');
            } else {
                await productsAPI.adminCreate(formData);
                toast.success('New asset synthesized.');
            }
            setModalOpen(false);
            fetchAll(true);
        } catch (err: any) {
            toast.error(extractErrorMessage(err));
        } finally { setSaving(false); }
    };

    const handleDelete = async (slug: string) => {
        try {
            await productsAPI.adminDelete(slug);
            toast.success('Asset purged from catalogue.');
            setDeleteConfirm(null);
            fetchAll(true);
        } catch { toast.error('Purge operation failed.'); }
    };

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-16 page-transition pb-32">
            {/* Command Header */}
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                <div className="max-w-4xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.75rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30 border-4 border-white dark:border-white/10">
                            <Database size={32} />
                        </div>
                        <div className="px-6 py-2.5 rounded-full bg-indigo-500/5 border-2 border-indigo-500/10 flex items-center gap-3">
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-600 dark:text-indigo-400">Global Asset Register Synchronized</span>
                        </div>
                    </div>
                    <h1 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-6">Catalogue Architecture.</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">
                        Manage your enterprise-grade inventory, coordinate pricing triggers, and define market visibility protocols. Universal control of all child assets and node clusters.
                    </p>
                </div>

                <div className="flex items-center gap-8">
                    <button
                        onClick={() => fetchAll()}
                        className="w-20 h-20 rounded-[2rem] border-2 border-slate-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-400 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all group active:scale-95 shadow-sm"
                    >
                        <RefreshCw size={28} className={refreshing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'} />
                    </button>
                    <button onClick={openCreate} className="btn-primary-premium h-20 px-14 rounded-[2rem] shadow-2xl shadow-indigo-500/20 text-xs font-black uppercase tracking-widest group">
                        <Plus size={24} className="group-hover:rotate-90 transition-transform duration-500" />
                        Synthesize Asset
                    </button>
                </div>
            </header>

            {/* Performance Stats Overlay */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
                {[
                    { label: 'Active Matrix', value: products.length, icon: Box, color: '#4F46E5', desc: 'Total tracked inventory items' },
                    { label: 'Live Deployments', value: products.filter(p => p.status === 'active').length, icon: Globe, color: '#10B981', desc: 'Active node clusters' },
                    { label: 'Taxonomy Groups', value: categories.length, icon: BarChart3, color: '#F59E0B', desc: 'Organizational node units' },
                    { label: 'Featured Protocols', value: products.filter(p => p.is_featured).length, icon: Sparkles, color: '#8B5CF6', desc: 'High-value feature nodes' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1, duration: 0.8 }}
                        className="p-10 rounded-[2.5rem] bg-white dark:bg-white/[0.02] border-2 border-slate-50 dark:border-white/5 relative overflow-hidden group hover:border-indigo-500/20 transition-all hover:shadow-2xl hover:shadow-indigo-500/5"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.08] transition-all duration-700 translate-x-12 -translate-y-12">
                            <stat.icon size={160} />
                        </div>
                        <div className="flex items-center gap-5 mb-8 relative z-10">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-white dark:border-white/10 shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all" style={{ background: `${stat.color}15`, color: stat.color }}>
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

            {/* Catalogue Display Area */}
            <div className="premium-card overflow-hidden border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02]">
                <div className="px-14 py-12 border-b-2 border-slate-50 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] flex flex-col xl:flex-row items-center justify-between gap-10">
                    <div className="relative w-full xl:max-w-3xl group">
                        <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={24} />
                        <input
                            type="text"
                            placeholder="Locate asset by SKU, Name, or Batch Hash..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full h-20 bg-white dark:bg-white/5 border-2 border-transparent focus:border-indigo-500/30 rounded-[2rem] pl-20 pr-10 text-lg font-black text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-700 transition-all outline-none"
                        />
                    </div>

                    <div className="flex items-center gap-10">
                        <div className="text-right flex flex-col gap-1">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Active nodes</p>
                            <p className="text-2xl font-black text-slate-900 dark:text-white leading-none tabular-nums">{filtered.length}</p>
                        </div>
                        <div className="w-px h-12 bg-slate-200 dark:bg-white/10" />
                        <div className="flex items-center gap-3">
                            {(['Grid', 'List']).map((t, i) => (
                                <button key={i} className={`h-16 px-8 rounded-2xl flex items-center gap-3 text-[10px] font-black uppercase tracking-widest border-2 transition-all ${i === 1 ? 'bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-900/20' : 'bg-white dark:bg-white/5 border-slate-100 dark:border-white/10 text-slate-400 hover:text-slate-900'}`}>
                                    {t === 'Grid' ? <LayoutGrid size={16} /> : <List size={16} />}
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-60 gap-8">
                        <div className="relative w-28 h-28">
                            <div className="absolute inset-0 rounded-[2.5rem] border-8 border-slate-50 dark:border-white/5" />
                            <div className="absolute inset-0 rounded-[2.5rem] border-t-8 border-indigo-600 animate-spin shadow-[0_0_40px_rgba(79,70,229,0.5)]" />
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black uppercase tracking-[0.6em] text-slate-900 dark:text-white mb-2 animate-pulse">Decoding Feed...</p>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Synchronizing Catalogue Hub Data Stream</p>
                        </div>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-60 text-center relative overflow-hidden">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-slate-100 dark:bg-white/5 rounded-full blur-[100px] opacity-50" />
                        <div className="relative z-10 max-w-lg mx-auto p-12 rounded-[3.5rem] bg-white dark:bg-white/5 border-2 border-dashed border-slate-200 dark:border-white/10">
                            <div className="w-28 h-28 rounded-full bg-slate-900 dark:bg-white/10 flex items-center justify-center mx-auto mb-10 shadow-2xl">
                                <Package size={48} className="text-slate-100/30" />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase mb-4">Zero Matches Detected</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-sm mx-auto uppercase tracking-widest text-[10px]">Adjust your search query or authorize a new asset synthesis via the strategic control panel.</p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/50 dark:bg-white/[0.03] text-[10px] font-black uppercase tracking-[0.4em] text-slate-500/80 border-b-2 border-slate-50 dark:border-white/5">
                                    <th className="px-14 py-10">Identity Asset</th>
                                    <th className="px-14 py-10">Stock-Keep ID</th>
                                    <th className="px-14 py-10">Cluster Unit</th>
                                    <th className="px-14 py-10">Value Matrix</th>
                                    <th className="px-14 py-10">Operational State</th>
                                    <th className="px-14 py-10 text-right">Ops Override</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-slate-50 dark:divide-white/5">
                                {filtered.map(p => (
                                    <tr key={p.id} className="group/row hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-all relative">
                                        <td className="px-14 py-12">
                                            <div className="flex items-center gap-8">
                                                <div className="w-24 h-24 rounded-[2rem] border-4 border-white dark:border-white/10 p-2 shrink-0 overflow-hidden bg-white dark:bg-slate-900 shadow-2xl group-hover/row:scale-110 group-hover/row:-rotate-6 transition-transform duration-500">
                                                    {p.primary_image ? (
                                                        <img
                                                            src={p.primary_image}
                                                            className="w-full h-full object-cover rounded-[1.5rem]"
                                                            alt={p.name}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-slate-900 text-white flex items-center justify-center">
                                                            <Box size={32} className="opacity-20" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter mb-2 truncate leading-none uppercase">{p.name}</div>
                                                    <div className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] flex items-center gap-3">
                                                        <Terminal size={14} className="opacity-50" />
                                                        {p.slug}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-14 py-12">
                                            <span className="font-mono text-[11px] font-black px-5 py-2.5 rounded-2xl bg-slate-900 text-indigo-400 border-2 border-indigo-500/10 shadow-2xl">
                                                {p.sku || 'SYS_UNT'}
                                            </span>
                                        </td>
                                        <td className="px-14 py-12">
                                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500 mb-1">Taxonomy Cluster</p>
                                            <p className="text-sm font-black text-slate-900 dark:text-white tracking-tight uppercase">{p.category_name}</p>
                                        </td>
                                        <td className="px-14 py-12">
                                            <div className="text-3xl font-black text-emerald-500 tracking-tighter flex items-center gap-2 leading-none mb-2">
                                                <span className="text-xs opacity-50 font-black uppercase tracking-widest text-slate-400">KSh</span>
                                                {Number(p.price).toLocaleString()}
                                            </div>
                                            {p.compare_at_price && <div className="text-[10px] font-black text-slate-400 dark:text-slate-600 line-through tracking-[0.2em] uppercase">MSRP: KSh {Number(p.compare_at_price).toLocaleString()}</div>}
                                        </td>
                                        <td className="px-14 py-12">
                                            <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.3em] border-2 transition-all ${p.status === 'active'
                                                ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                                                : p.status === 'draft' ? 'bg-amber-500/5 text-amber-500 border-amber-500/20' : 'bg-rose-500/5 text-rose-500 border-rose-500/20'}`}>
                                                <div className={`w-2.5 h-2.5 rounded-full ${p.status === 'active' ? 'bg-emerald-500 animate-pulse' : p.status === 'draft' ? 'bg-amber-500' : 'bg-rose-500'}`} />
                                                {p.status}
                                            </div>
                                        </td>
                                        <td className="px-14 py-12 text-right">
                                            <div className="flex items-center justify-end gap-4 opacity-0 group-hover/row:opacity-100 group-hover/row:translate-x-0 translate-x-8 transition-all duration-500">
                                                <button onClick={() => openEdit(p)} className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:text-indigo-600 hover:border-indigo-500/20 bg-white dark:bg-white/5 flex items-center justify-center transition-all shadow-2xl active:scale-90">
                                                    <Edit2 size={24} />
                                                </button>
                                                <button onClick={() => setDeleteConfirm(p.slug)} className="w-16 h-16 rounded-[1.75rem] border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:text-rose-600 hover:border-rose-500/20 bg-white dark:bg-white/5 flex items-center justify-center transition-all shadow-2xl active:scale-90">
                                                    <Trash2 size={24} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Synthesis Portal (Modal) */}
            <AnimatePresence>
                {modalOpen && (
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 sm:p-12">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="absolute inset-0 bg-slate-900/95 backdrop-blur-3xl" />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 50 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 50 }}
                            className="relative w-full max-w-7xl bg-white dark:bg-slate-900 rounded-[4rem] border-4 border-white dark:border-white/10 shadow-[0_100px_200px_-50px_rgba(0,0,0,1)] overflow-hidden flex flex-col h-[90vh]"
                        >
                            <header className="px-16 py-14 border-b-2 border-slate-50 dark:border-white/5 flex items-center justify-between shrink-0 bg-slate-50/30 dark:bg-white/[0.01]">
                                <div className="flex items-center gap-8">
                                    <div className="w-20 h-20 rounded-[2rem] bg-indigo-600 text-white flex items-center justify-center shadow-2xl shadow-indigo-500/30 border-4 border-white dark:border-white/10">
                                        <Zap size={40} />
                                    </div>
                                    <div>
                                        <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">{editingSlug ? 'Modifying' : 'Initializing'} Asset Protocol</h2>
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Node Cluster Designation: {editingSlug || 'NEW_SYNT_NODE'}</p>
                                    </div>
                                </div>
                                <button onClick={() => setModalOpen(false)} className="w-16 h-16 rounded-[1.75rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 flex items-center justify-center hover:rotate-90 transition-all hover:bg-slate-900 hover:text-white active:scale-95"><X size={32} /></button>
                            </header>

                            <div className="flex-grow overflow-y-auto p-16 custom-scrollbar-dark relative">
                                {/* Ambient Background Glow */}
                                <div className="absolute top-0 right-10 w-[500px] h-[500px] bg-indigo-600/5 blur-[150px] rounded-full" />

                                <form id="productForm" onSubmit={handleSave} className="grid grid-cols-1 xl:grid-cols-6 gap-20 relative z-10">
                                    {/* Primary Info */}
                                    <div className="xl:col-span-4 space-y-14">
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-3 flex items-center gap-3"><LayoutGrid size={14} className="text-indigo-600" /> Asset Designation</label>
                                            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                                                placeholder="e.g., Enterprise Quantum Hub Node v3.4"
                                                className="w-full h-28 bg-slate-50 dark:bg-white/[0.03] border-4 border-transparent focus:border-indigo-500/30 rounded-[2.5rem] px-12 text-4xl font-black text-slate-900 dark:text-white placeholder:text-slate-200 dark:placeholder:text-slate-800 transition-all outline-none uppercase tracking-tighter" />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                            <div className="space-y-6">
                                                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-3 flex items-center gap-3"><Lock size={14} className="text-indigo-600" /> Registry ID (SKU)</label>
                                                <input required value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })}
                                                    className="w-full h-20 bg-slate-50 dark:bg-white/[0.03] border-2 border-slate-100 dark:border-white/10 rounded-[1.75rem] px-8 font-mono text-sm text-indigo-600 outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-700" placeholder="SKU-NODE-XXXXX" />
                                            </div>
                                            <div className="space-y-6">
                                                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-3 flex items-center gap-3"><Tag size={14} className="text-indigo-600" /> Organizational Unit Cluster</label>
                                                <div className="relative">
                                                    <select required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                                                        className="w-full h-20 bg-slate-50 dark:bg-white/[0.03] border-2 border-slate-100 dark:border-white/10 rounded-[1.75rem] px-8 font-black text-[10px] uppercase tracking-[0.3em] text-slate-900 dark:text-white outline-none transition-all appearance-none cursor-pointer">
                                                        <option value="" className="bg-white dark:bg-slate-900">Select cluster Category...</option>
                                                        {categories.map(c => <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">{c.name}</option>)}
                                                    </select>
                                                    <ChevronRight className="absolute right-8 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={24} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-3 flex items-center gap-3"><Activity size={14} className="text-indigo-600" /> Hardware Specification Manifest</label>
                                            <textarea required rows={6} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                                                className="w-full bg-slate-50 dark:bg-white/[0.03] border-2 border-slate-100 dark:border-white/10 p-10 rounded-[2.5rem] text-lg font-medium text-slate-600 dark:text-slate-400 focus:text-slate-900 dark:focus:text-white outline-none transition-all resize-none leading-relaxed" placeholder="Complete technical documentation for the asset node deployment..." />
                                        </div>
                                    </div>

                                    {/* Sidebar Inputs */}
                                    <div className="xl:col-span-2 space-y-16">
                                        <div className="p-10 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border-2 border-slate-100 dark:border-white/5 space-y-12">
                                            <div className="space-y-6">
                                                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-3">Asset Value Matrix (KSh)</label>
                                                <div className="relative group">
                                                    <input required type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                                                        className="w-full h-24 bg-white dark:bg-white/5 border-4 border-transparent focus:border-emerald-500/30 rounded-[2rem] text-5xl font-black text-emerald-500 outline-none px-6 transition-all tabular-nums text-center" />
                                                    <div className="absolute top-2 right-4 text-[10px] font-black text-emerald-500/30">KSh</div>
                                                </div>
                                            </div>
                                            <div className="space-y-6">
                                                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-3">Operational Command State</label>
                                                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                                                    className="w-full h-20 bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-[1.75rem] px-8 font-black text-[10px] uppercase tracking-[0.3em] text-slate-900 dark:text-white outline-none transition-all cursor-pointer">
                                                    <option value="active" className="bg-white dark:bg-slate-900">Active Node Deployment</option>
                                                    <option value="draft" className="bg-white dark:bg-slate-900">Internal Protocol / Draft</option>
                                                    <option value="discontinued" className="bg-white dark:bg-slate-900 text-rose-600">Decommission Node</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="group relative">
                                            <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-3 mb-6 block">Visual Asset Mapping</label>
                                            <div className="w-full aspect-square rounded-[3.5rem] border-4 border-dashed border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.01] flex flex-col items-center justify-center overflow-hidden transition-all group-hover:border-indigo-600 group-hover:bg-indigo-600/5 relative shadow-2xl">
                                                {imagePreview ? (
                                                    <>
                                                        <img src={imagePreview} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt="Preview" />
                                                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                                                            <Upload size={40} className="mb-4" />
                                                            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Update Signal Map</span>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="text-center p-12">
                                                        <div className="w-24 h-24 rounded-[2rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 flex items-center justify-center mx-auto mb-8 text-slate-300 group-hover:text-indigo-600 group-hover:scale-110 group-hover:rotate-12 transition-all shadow-xl">
                                                            <Upload size={40} />
                                                        </div>
                                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Initialize Visual Uplink</p>
                                                        <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest mt-4">2MB Limit / 2048px Buffer</p>
                                                    </div>
                                                )}
                                                <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageChange} />
                                            </div>
                                        </div>

                                        <div className="p-10 rounded-[2.5rem] bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10">
                                            <label className="flex items-center justify-between cursor-pointer group/toggle">
                                                <div className="flex items-center gap-5">
                                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all border-2 ${form.is_featured ? 'bg-indigo-600 border-indigo-500 text-white shadow-2xl shadow-indigo-600/30' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-300'}`}>
                                                        <Sparkles size={28} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] leading-none mb-1.5">Elite Protocol</p>
                                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mark as Featured Node</p>
                                                    </div>
                                                </div>
                                                <div className={`w-14 h-8 rounded-full relative transition-all duration-500 p-1 border-2 ${form.is_featured ? 'bg-indigo-600 border-indigo-600' : 'bg-slate-200 dark:bg-white/20 border-slate-300 dark:border-white/10'}`}>
                                                    <motion.div
                                                        animate={{ x: form.is_featured ? 24 : 0 }}
                                                        className="w-5 h-5 rounded-full bg-white shadow-xl"
                                                    />
                                                </div>
                                                <input type="checkbox" className="hidden" checked={form.is_featured} onChange={e => setForm({ ...form, is_featured: e.target.checked })} />
                                            </label>
                                        </div>
                                    </div>
                                </form>
                            </div>

                            <footer className="px-16 py-12 border-t-2 border-slate-50 dark:border-white/5 bg-slate-50/30 dark:bg-white/[0.01] flex gap-10 shrink-0">
                                <button type="button" onClick={() => setModalOpen(false)} className="px-12 h-20 rounded-[1.75rem] bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 transition-all">Abort Deployment</button>
                                <button type="submit" form="productForm" disabled={saving} className="flex-1 h-20 rounded-[1.75rem] bg-indigo-600 text-white font-black text-[10px] uppercase tracking-[0.4em] flex items-center justify-center gap-5 shadow-2xl shadow-indigo-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all">
                                    {saving ? <Loader2 size={24} className="animate-spin" /> : <ShieldCheck size={24} />}
                                    {saving ? 'Transmitting Data Matrix...' : (editingSlug ? 'Commit Recalibration' : 'Execute Asset Synthesis')}
                                </button>
                            </footer>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Deletion Matrix (Confirmation) */}
            <AnimatePresence>
                {deleteConfirm && (
                    <div className="fixed inset-0 z-[1100] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-3xl">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative w-full max-w-xl bg-white dark:bg-slate-900 border-2 border-rose-500/20 rounded-[4rem] p-16 text-center shadow-[0_100px_200px_-50px_rgba(239,68,68,0.3)]"
                        >
                            <div className="w-28 h-28 bg-rose-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 border-2 border-rose-500/20 shadow-2xl shadow-rose-500/10">
                                <AlertCircle size={56} className="text-rose-600 animate-pulse" />
                            </div>
                            <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase mb-6">Authorize Asset Purge?</h3>
                            <p className="text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-12">
                                This action will permanently decommission the asset node and erase all linked telemetry from the global register. Protocol is non-reversible.
                            </p>
                            <div className="flex flex-col gap-6">
                                <button onClick={() => handleDelete(deleteConfirm)} className="h-20 rounded-[1.75rem] bg-rose-600 text-white text-[10px] font-black uppercase tracking-[0.4em] shadow-2xl shadow-rose-600/30 hover:scale-[1.02] active:scale-95 transition-all">Execute Node Purge</button>
                                <button onClick={() => setDeleteConfirm(null)} className="h-16 text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">Abort Terminal Command</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Optimization Status */}
            <div className="premium-card p-16 bg-slate-900 border-none relative overflow-hidden group">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-500 rounded-full blur-[200px] -translate-y-1/2 translate-x-1/2" />
                </div>

                <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-16 text-center xl:text-left">
                    <div className="max-w-3xl">
                        <div className="flex items-center justify-center xl:justify-start gap-5 mb-6">
                            <div className="w-20 h-20 rounded-[2rem] bg-white/10 text-white flex items-center justify-center shadow-2xl backdrop-blur-3xl border border-white/20">
                                <HardDrive size={40} />
                            </div>
                            <h4 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">Cluster Optimized.</h4>
                        </div>
                        <p className="text-xl text-slate-400 font-medium leading-relaxed max-w-2xl mx-auto xl:mx-0">
                            Your catalogue matrix is currently hosting <span className="text-indigo-400 font-bold">{products.length} active nodes</span>. Universal retrieval speed and child asset distribution are optimized for maximum throughput.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-6 shrink-0 w-full sm:w-auto">
                        <button className="h-20 px-12 rounded-2xl border-2 border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/5 transition-all">Audit Storage Nodes</button>
                        <button className="h-20 px-14 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl">Catalogue Hub</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProducts;
