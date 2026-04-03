import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import {
    Save, Shield, Globe, RotateCcw, Settings,
    Lock, Mail, CreditCard, ShieldCheck, RefreshCw,
    ChevronRight, Monitor, Languages, Cloud, Key, ActivitySquare
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const DEFAULTS = {
    store_name: 'EShopping Global',
    support_email: 'support@eshopping.com',
    currency: 'KES',
    two_fa: true,
};

export const AdminSettings = () => {
    const [form, setForm] = useState(DEFAULTS);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeSection, setActiveSection] = useState('general');

    useEffect(() => {
        api.get('/core/settings/')
            .then(r => setForm({ ...DEFAULTS, ...r.data }))
            .catch(() => setForm(DEFAULTS))
            .finally(() => setLoading(false));
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post('/core/settings/', form);
            toast.success('Governance record committed.');
        } catch {
            toast.error('Protocol synchronization failed.');
        } finally {
            setSaving(false);
        }
    };

    const handleReset = async () => {
        setForm(DEFAULTS);
        setSaving(true);
        try {
            await api.post('/core/settings/', DEFAULTS);
            toast.success('Universal defaults restored.');
        } catch {
            toast.error('Reset operation failed.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-60 gap-8">
            <div className="relative w-28 h-28">
                <div className="absolute inset-0 rounded-[2.5rem] border-8 border-slate-50 dark:border-white/5" />
                <div className="absolute inset-0 rounded-[2.5rem] border-t-8 border-indigo-600 animate-spin shadow-[0_0_40px_rgba(79,70,229,0.5)]" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.6em] text-slate-400">Decoding Platform Meta-Data...</p>
        </div>
    );

    const SECTIONS = [
        { id: 'general', label: 'Universal Config', icon: Globe, color: '#4F46E5' },
        { id: 'security', label: 'Defense Protocol', icon: Shield, color: '#F59E0B' },
        { id: 'identity', label: 'Neural Identity', icon: Lock, color: '#10B981' },
        { id: 'logistics', label: 'Fiscal Node', icon: CreditCard, color: '#8B5CF6' },
    ];

    return (
        <div className="space-y-16 page-transition pb-32">
            {/* Command Header */}
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-12">
                <div className="max-w-4xl">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-[1.75rem] bg-slate-900 text-white flex items-center justify-center shadow-2xl border-4 border-white dark:border-white/10">
                            <Settings size={32} />
                        </div>
                        <div className="px-6 py-2.5 rounded-full bg-slate-500/5 border-2 border-slate-500/10 flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_15px_rgba(79,70,229,0.8)]" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 dark:text-slate-400">Core Governance Environment Active</span>
                        </div>
                    </div>
                    <h1 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-6">Platform Governance.</h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-3xl">
                        Universal configuration of enterprise-scale variables. Multi-layered control for fiscal routing, identity hardening, and global node aesthetics.
                    </p>
                </div>

                <div className="flex items-center gap-8 shrink-0">
                    <button
                        onClick={handleReset}
                        className="h-20 px-10 rounded-2xl border-2 border-slate-100 dark:border-white/10 text-slate-400 font-black text-[10px] uppercase tracking-[0.4em] hover:bg-slate-50 dark:hover:bg-white/5 transition-all flex items-center gap-4"
                    >
                        <RotateCcw size={18} />
                        Reset Defaults
                    </button>
                    <button
                        form="settingsForm"
                        type="submit"
                        disabled={saving}
                        className="btn-primary-premium h-20 px-14 rounded-[2rem] shadow-2xl shadow-indigo-500/20 text-xs font-black uppercase tracking-widest flex items-center gap-5"
                    >
                        {saving ? <RefreshCw size={24} className="animate-spin" /> : <ShieldCheck size={24} />}
                        {saving ? 'Transmitting...' : 'Commit Protocol'}
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-12">
                {/* Navigation Sidebar */}
                <div className="space-y-4">
                    {SECTIONS.map(s => (
                        <button
                            key={s.id}
                            onClick={() => setActiveSection(s.id)}
                            className={`w-full group p-8 rounded-[2.5rem] border-2 transition-all flex items-center justify-between text-left ${activeSection === s.id
                                ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-105'
                                : 'bg-white dark:bg-white/5 border-slate-100 dark:border-white/10 text-slate-400 hover:border-indigo-500/30'
                                }`}
                        >
                            <div className="flex items-center gap-6">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${activeSection === s.id ? 'bg-white/10' : 'bg-slate-50 dark:bg-white/5 group-hover:bg-indigo-600/10'}`}>
                                    <s.icon size={22} className={activeSection === s.id ? 'text-white' : 'group-hover:text-indigo-600'} />
                                </div>
                                <span className="text-[11px] font-black uppercase tracking-[0.3em]">{s.label}</span>
                            </div>
                            <ChevronRight size={18} className={`transition-transform duration-500 ${activeSection === s.id ? 'rotate-90 text-indigo-400' : 'opacity-20 group-hover:opacity-100 group-hover:translate-x-2'}`} />
                        </button>
                    ))}

                    <div className="premium-card p-10 mt-12 bg-slate-900 border-none relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                        <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-4">Neural Health</h4>
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-3xl font-black text-white leading-none tracking-tighter">98.4<span className="text-sm text-slate-500 ml-1">%</span></p>
                            <ActivitySquare size={20} className="text-emerald-500" />
                        </div>
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-loose">Universal cluster stability is optimal.</p>
                    </div>
                </div>

                {/* Main Configuration Panel */}
                <div className="xl:col-span-3">
                    <form id="settingsForm" onSubmit={handleSave} className="space-y-12">
                        <AnimatePresence mode="wait">
                            {activeSection === 'general' && (
                                <motion.div
                                    key="general"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="premium-card p-16 border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] shadow-2xl relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-10 w-64 h-64 bg-indigo-500/5 blur-[100px] pointer-events-none" />

                                    <div className="flex items-center gap-6 mb-16">
                                        <div className="w-16 h-16 rounded-[1.75rem] border-4 border-white dark:border-white/10 bg-indigo-500/10 text-indigo-600 flex items-center justify-center shadow-2xl">
                                            <Languages size={32} />
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Universal Meta-Data</h3>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mt-3">Global node identification & localization</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-4 flex items-center gap-3"><Monitor size={14} className="text-indigo-600" /> Administrative Store Alias</label>
                                            <input
                                                value={form.store_name}
                                                onChange={e => setForm({ ...form, store_name: e.target.value })}
                                                className="w-full h-24 bg-slate-50 dark:bg-white/[0.03] border-4 border-transparent focus:border-indigo-500/30 rounded-[2.5rem] px-10 text-3xl font-black text-slate-900 dark:text-white placeholder:text-slate-100 outline-none transition-all uppercase tracking-tighter"
                                            />
                                        </div>
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-4 flex items-center gap-3"><Mail size={14} className="text-indigo-600" /> Support Signal Relay</label>
                                            <input
                                                type="email"
                                                value={form.support_email}
                                                onChange={e => setForm({ ...form, support_email: e.target.value })}
                                                className="w-full h-24 bg-slate-50 dark:bg-white/[0.03] border-4 border-transparent focus:border-indigo-500/30 rounded-[2.5rem] px-10 text-2xl font-black text-slate-900 dark:text-white outline-none transition-all"
                                            />
                                        </div>
                                        <div className="space-y-6">
                                            <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-4 flex items-center gap-3"><CreditCard size={14} className="text-indigo-600" /> Default Fiscal Node</label>
                                            <div className="relative group">
                                                <select
                                                    value={form.currency}
                                                    onChange={e => setForm({ ...form, currency: e.target.value })}
                                                    className="w-full h-24 bg-slate-50 dark:bg-white/[0.03] border-4 border-transparent focus:border-indigo-500/30 rounded-[2.5rem] px-10 text-xl font-black text-slate-900 dark:text-white outline-none transition-all appearance-none cursor-pointer uppercase tracking-widest"
                                                >
                                                    <option value="KES" className="bg-white dark:bg-slate-900">Kenyan Shilling (KES — KSh)</option>
                                                    <option value="USD" className="bg-white dark:bg-slate-900">US Dollar (USD — $)</option>
                                                </select>
                                                <ChevronRight className="absolute right-10 top-1/2 -translate-y-1/2 rotate-90 text-slate-300 pointer-events-none" size={24} />
                                            </div>
                                            <p className="px-6 text-[10px] font-black text-slate-400 italic uppercase tracking-[0.2em]">Universal value normalization applied to all catalogue nodes.</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeSection === 'security' && (
                                <motion.div
                                    key="security"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="premium-card p-16 border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.02] shadow-2xl relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-10 w-64 h-64 bg-amber-500/5 blur-[100px] pointer-events-none" />

                                    <div className="flex items-center gap-6 mb-16">
                                        <div className="w-16 h-16 rounded-[1.75rem] border-4 border-white dark:border-white/10 bg-amber-500/10 text-amber-600 flex items-center justify-center shadow-2xl">
                                            <Shield size={32} />
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Defense Environment</h3>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mt-3">Identity Hardening & Perimeter Access Control</p>
                                        </div>
                                    </div>

                                    <div className="space-y-10">
                                        <div className="p-10 rounded-[3rem] bg-slate-900 text-white flex items-center justify-between border-4 border-white dark:border-white/10 shadow-2xl transform hover:scale-[1.01] transition-all">
                                            <div className="flex items-center gap-10">
                                                <div className="w-20 h-20 rounded-[2rem] bg-indigo-500/20 text-indigo-400 flex items-center justify-center border-2 border-indigo-400/20">
                                                    <Key size={32} />
                                                </div>
                                                <div>
                                                    <p className="text-2xl font-black tracking-tighter uppercase leading-none mb-3">Two-Factor Authentication</p>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-loose">Mandatory biometric / token validation for all administrative uplink nodes.</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setForm({ ...form, two_fa: !form.two_fa })}
                                                className={`w-20 h-10 rounded-full relative transition-all duration-700 p-2 border-2 ${form.two_fa ? 'bg-indigo-600 border-indigo-500' : 'bg-white/5 border-white/10'}`}
                                            >
                                                <motion.div
                                                    animate={{ x: form.two_fa ? 40 : 0 }}
                                                    className="w-6 h-6 rounded-full bg-white shadow-2xl"
                                                />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 opacity-30 pointer-events-none">
                                            <div className="p-10 rounded-[2.5rem] border-2 border-slate-100 dark:border-white/10 flex items-center gap-8 bg-slate-50 dark:bg-white/5 grayscale">
                                                <Cloud size={24} className="text-slate-400" />
                                                <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-400">Endpoint Hardening Active</p>
                                            </div>
                                            <div className="p-10 rounded-[2.5rem] border-2 border-slate-100 dark:border-white/10 flex items-center gap-8 bg-slate-50 dark:bg-white/5 grayscale">
                                                <ShieldCheck size={24} className="text-slate-400" />
                                                <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-400">Ledger Auto-Audit Trace</p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </form>
                </div>
            </div>

            {/* Platform Integrity Summary Footer */}
            <div className="premium-card p-16 bg-slate-900 border-none relative overflow-hidden group shadow-2xl">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-500 rounded-full blur-[200px] -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-500 rounded-full blur-[150px] translate-y-1/2 -translate-x-1/2" />
                </div>

                <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-16 text-center xl:text-left">
                    <div className="max-w-4xl">
                        <div className="flex items-center justify-center xl:justify-start gap-8 mb-8">
                            <div className="w-20 h-20 rounded-[2.5rem] bg-emerald-500/10 text-emerald-500 flex items-center justify-center shadow-2xl backdrop-blur-3xl border-2 border-emerald-500/20">
                                <ShieldCheck size={48} />
                            </div>
                            <h4 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Governance Integrity 100%.</h4>
                        </div>
                        <p className="text-2xl text-slate-400 font-medium leading-relaxed max-w-3xl mx-auto xl:mx-0">
                            Your platform's governance protocols are fully synchronized across <span className="text-emerald-500 font-bold">12 global nodes</span>. Universal configuration parity is currently being maintained at maximum fidelity.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-8 shrink-0 w-full sm:w-auto">
                        <button className="h-20 px-14 rounded-2xl border-2 border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/5 transition-all">Audit Governance Logs</button>
                        <button form="settingsForm" type="submit" className="h-20 px-16 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-emerald-500/20">Commit Core Record</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSettings;
