import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield, Plus, Search, Edit2, Trash2, X, Check, Users, Key,
    UserCircle2, ChevronDown, AlertTriangle, Loader2, Eye, EyeOff,
    Sparkles, ShieldCheck, Fingerprint, RefreshCw, Activity, Layers,
    Lock, Terminal
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../services/api';

/* ─────────────────────────────────────────────────────────────
   TYPES
   ───────────────────────────────────────────────────────────── */
type RoleLevel = 'admin' | 'manager' | 'staff';

interface StaffMember {
    id: string;
    name: string;
    email: string;
    role: RoleLevel;
    department: string;
    status: 'active' | 'inactive';
    lastSeen: string;
    avatar_url?: string;
}

interface RoleDefinition {
    id: RoleLevel;
    name: string;
    description: string;
    permissions: string[];
    color: string;
}

/* ─────────────────────────────────────────────────────────────
   CONSTANTS
   ───────────────────────────────────────────────────────────── */
const ROLES: RoleDefinition[] = [
    {
        id: 'admin',
        name: 'Administrator',
        description: 'Unrestricted neural access. Master authority with absolute override.',
        permissions: ['System', 'Security', 'Financials', 'Governance'],
        color: '#2563EB'
    },
    {
        id: 'manager',
        name: 'Manager',
        description: 'Supervisory override for localized operations and logistics clusters.',
        permissions: ['Logistics', 'Inventory', 'Personnel'],
        color: '#8B5CF6'
    },
    {
        id: 'staff',
        name: 'Staff',
        description: 'Standard operational clearance for node management and support.',
        permissions: ['Monitoring', 'Support', 'Updates'],
        color: '#06B6D4'
    }
];

const DEPARTMENTS = ['Technology', 'Operations', 'Security', 'Logistics', 'Finance', 'Neural Analytics'];

/* ─────────────────────────────────────────────────────────────
   MODAL COMPONENT
   ───────────────────────────────────────────────────────────── */
interface StaffFormData {
    name: string; email: string; password: string;
    role: RoleLevel; department: string; status: 'active' | 'inactive';
}

interface StaffModalProps {
    staff: StaffMember | null;
    onClose: () => void;
    onSave: (data: StaffFormData, id?: string) => void;
}

const StaffModal = ({ staff, onClose, onSave }: StaffModalProps) => {
    const [form, setForm] = useState<StaffFormData>({
        name: staff?.name || '',
        email: staff?.email || '',
        password: '',
        role: staff?.role || 'staff',
        department: staff?.department || 'Operations',
        status: staff?.status || 'active'
    });
    const [showPass, setShowPass] = useState(false);
    const [saving, setSaving] = useState(false);

    const isEditing = !!staff;

    const set = (key: keyof StaffFormData, val: string) =>
        setForm(f => ({ ...f, [key]: val }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.email.trim()) { toast.error('Identification credentials required.'); return; }
        if (!isEditing && !form.password.trim()) { toast.error('Security token (password) required for deployment.'); return; }
        setSaving(true);
        try {
            await onSave(form, staff?.id);
        } catch (err) {
            // Error handled by parent
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-xl">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 40 }}
                className="w-full max-w-2xl premium-card p-0 overflow-hidden shadow-2xl bg-white dark:bg-slate-900 border-2 border-white dark:border-white/10"
            >
                {/* Header */}
                <div className="px-10 py-10 border-b-2 border-slate-50 dark:border-white/5 flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.02]">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-blue-600 flex items-center justify-center text-white shadow-2xl shadow-blue-500/30">
                            <Fingerprint size={32} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
                                {isEditing ? 'Modify Identity' : 'Initialize Personnel'}
                            </h2>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-1">Auth Level: {form.role}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 rounded-2xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all">
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-12 space-y-10">
                    <div className="space-y-8">
                        {/* Identity */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Full Legal Name</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={e => set('name', e.target.value)}
                                    className="w-full h-16 px-6 bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-2xl font-bold text-sm focus:outline-none focus:border-blue-500/30 transition-all text-slate-900 dark:text-white"
                                    placeholder="e.g. Satoshi Nakamoto"
                                    required
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Communication Node (Email)</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={e => set('email', e.target.value)}
                                    className="w-full h-16 px-6 bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-2xl font-bold text-sm focus:outline-none focus:border-blue-500/30 transition-all text-slate-900 dark:text-white"
                                    placeholder="satosh@hyperlink.net"
                                    required
                                />
                            </div>
                        </div>

                        {/* Security Token */}
                        <div className="space-y-3">
                            <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">
                                Access Token {!isEditing && '(REQUIRED INITIALIZATION)'}
                            </label>
                            <div className="relative">
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    value={form.password}
                                    onChange={e => set('password', e.target.value)}
                                    className="w-full h-16 px-6 bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-2xl font-bold text-sm focus:outline-none focus:border-blue-500/30 transition-all text-slate-900 dark:text-white pr-14"
                                    placeholder={isEditing ? '••••••••' : 'Initialize password protocol'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(v => !v)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500 transition-colors"
                                >
                                    {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            {isEditing && <p className="mt-2 text-[10px] font-black text-rose-500 uppercase tracking-widest italic px-1">Leave empty to maintain existing security hashes.</p>}
                        </div>

                        {/* clearance & sector */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Level Clearance</label>
                                <div className="relative">
                                    <select
                                        value={form.role}
                                        onChange={e => set('role', e.target.value as RoleLevel)}
                                        className="w-full h-16 px-6 bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] appearance-none focus:outline-none focus:border-blue-500/30 transition-all text-slate-900 dark:text-white"
                                    >
                                        {ROLES.map(r => (
                                            <option key={r.id} value={r.id}>{r.name.toUpperCase()}</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={18} className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Assigned Domain</label>
                                <div className="relative">
                                    <select
                                        value={form.department}
                                        onChange={e => set('department', e.target.value)}
                                        className="w-full h-16 px-6 bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] appearance-none focus:outline-none focus:border-blue-500/30 transition-all text-slate-900 dark:text-white"
                                    >
                                        {DEPARTMENTS.map(d => (
                                            <option key={d} value={d}>{d.toUpperCase()}</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={18} className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
                                </div>
                            </div>
                        </div>

                        {/* Status */}
                        <div className="space-y-4">
                            <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-1">Activation State</label>
                            <div className="flex gap-6">
                                {(['active', 'inactive'] as const).map(s => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => set('status', s)}
                                        className={`flex-1 flex items-center justify-center gap-4 h-18 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.3em] transition-all border-2 ${form.status === s
                                            ? (s === 'active' ? 'bg-emerald-500/5 border-emerald-500 text-emerald-500 shadow-2xl shadow-emerald-500/10' : 'bg-rose-500/5 border-rose-500 text-rose-500 shadow-2xl shadow-rose-500/10')
                                            : 'bg-slate-50 dark:bg-white/5 border-transparent text-slate-400 hover:border-slate-200'
                                            }`}
                                    >
                                        <div className={`w-3 h-3 rounded-full ${s === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                        {s} PROTOCOL
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-6 pt-10 border-t-2 border-slate-50 dark:border-white/5 border-dashed">
                        <button type="button" onClick={onClose} className="flex-1 h-18 rounded-2xl font-black text-[10px] uppercase tracking-[0.4em] text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-all outline-none">
                            Abort
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex-[1.8] h-18 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-4 shadow-2xl shadow-black/20"
                        >
                            {saving ? <Loader2 size={18} className="animate-spin" /> : (isEditing ? <RefreshCw size={18} /> : <Check size={18} />)}
                            {isEditing ? 'Commit Identity Data' : 'Execute Initial Deployment'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

const DeleteModal = ({ staff, onClose, onConfirm }: { staff: StaffMember; onClose: () => void; onConfirm: () => void }) => (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-xl">
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-md premium-card p-12 text-center bg-white dark:bg-slate-900 border-2 border-rose-500/20"
        >
            <div className="w-24 h-24 rounded-[2.5rem] bg-rose-500/10 flex items-center justify-center mx-auto mb-10 border-2 border-rose-500/20 shadow-2xl shadow-rose-500/10">
                <AlertTriangle size={48} className="text-rose-500" />
            </div>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-4">Terminate Identity?</h3>
            <p className="text-base text-slate-500 dark:text-slate-400 font-medium mb-12 leading-relaxed">
                You are about to purge <span className="font-black text-rose-500">{staff.name.toUpperCase()}</span> from the central operational database. This protocol is non-reversible.
            </p>
            <div className="flex gap-6">
                <button onClick={onClose} className="flex-1 h-18 font-black text-[10px] uppercase tracking-[0.4em] text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 rounded-2xl transition-all outline-none">Cancel</button>
                <button
                    onClick={onConfirm}
                    className="flex-1 h-18 bg-rose-600 text-white font-black text-[10px] uppercase tracking-[0.4em] rounded-2xl hover:bg-rose-700 transition-all shadow-2xl shadow-rose-500/30"
                >
                    Confirm Purge
                </button>
            </div>
        </motion.div>
    </div>
);

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
   ───────────────────────────────────────────────────────────── */
const AdminRoles = () => {
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<RoleLevel | 'all'>('all');
    const [editTarget, setEditTarget] = useState<StaffMember | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchStaff = async () => {
        setLoading(true);
        try {
            const { data } = await adminAPI.staff();
            const mapped = (data.results || data).map((u: any) => ({
                id: u.id,
                name: u.full_name,
                email: u.email,
                role: u.role,
                department: u.department || 'Operations',
                status: u.is_active ? 'active' : 'inactive',
                lastSeen: u.last_login ? new Date(u.last_login).toLocaleDateString() : 'Never'
            }));
            setStaff(mapped);
        } catch (error) {
            toast.error('Sync failure: Could not obtaining personnel readout.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStaff();
    }, []);

    const handleSave = async (data: StaffFormData, id?: string) => {
        try {
            if (id) {
                await adminAPI.updateStaff(id, {
                    first_name: data.name.split(' ')[0],
                    last_name: data.name.split(' ').slice(1).join(' '),
                    email: data.email,
                    role: data.role,
                    department: data.department,
                    is_active: data.status === 'active',
                    password: data.password || undefined
                });
                toast.success('Identity recalibration successful.');
            } else {
                await adminAPI.createStaff({
                    first_name: data.name.split(' ')[0],
                    last_name: data.name.split(' ').slice(1).join(' '),
                    email: data.email,
                    password: data.password,
                    password_confirm: data.password,
                    role: data.role,
                    department: data.department
                });
                toast.success('New neural node deployed successfully.');
            }
            fetchStaff();
            setIsModalOpen(false);
            setEditTarget(null);
        } catch (error: any) {
            const msg = error.response?.data?.detail || 'Identity initialization error.';
            toast.error(msg);
            throw error;
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await adminAPI.deleteStaff(deleteTarget.id);
            toast.success('Personnel successfully purged from core.');
            fetchStaff();
        } catch (error) {
            toast.error('Termination protocols failed.');
        }
        setDeleteTarget(null);
    };

    const filtered = staff.filter(s => {
        const q = search.toLowerCase();
        const matchSearch = s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
        const matchRole = roleFilter === 'all' || s.role === roleFilter;
        return matchSearch && matchRole;
    });

    const roleConfig = (r: RoleLevel) => {
        return ROLES.find(role => role.id === r) || ROLES[2];
    };

    if (loading && staff.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
                <Loader2 className="animate-spin text-blue-500" size={48} />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Syncing Personnel Grid...</p>
            </div>
        );
    }

    return (
        <div className="space-y-16 page-transition">
            <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                <div className="max-w-3xl">
                    <div className="flex items-center gap-3 text-blue-500 mb-6 bg-blue-500/5 w-fit px-5 py-2 rounded-full border border-blue-500/10">
                        <Lock size={14} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Security Governance Matrix</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-4">Auth Hierarchy.</h1>
                    <p className="text-xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                        Authorized personnel management system. Recalibrate access levels, oversee organizational domains, and initiate security identity deployments.
                    </p>
                </div>
                <button onClick={() => { setEditTarget(null); setIsModalOpen(true); }} className="btn-primary-premium h-20 px-12 rounded-[2rem] shadow-2xl shadow-blue-500/20 group">
                    <Plus size={22} className="group-hover:rotate-90 transition-transform duration-500" />
                    Deploy Identifier
                </button>
            </header>

            {/* Role Intelligence Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {ROLES.map((role, i) => {
                    const count = staff.filter(s => s.role === role.id).length;
                    const isActive = roleFilter === role.id;
                    return (
                        <motion.div
                            key={role.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            onClick={() => setRoleFilter(isActive ? 'all' : role.id)}
                            className={`premium-card p-12 cursor-pointer group transition-all relative overflow-hidden bg-white dark:bg-white/[0.02] border-2 ${isActive ? 'border-blue-500 shadow-2xl shadow-blue-500/10 scale-[1.02]' : 'border-slate-50 dark:border-white/5 hover:-translate-y-2'}`}
                        >
                            <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-10 transition-all duration-700">
                                <Shield size={160} />
                            </div>

                            <div className="flex items-center justify-between mb-10 relative z-10">
                                <div
                                    className="w-18 h-18 rounded-[1.75rem] flex items-center justify-center transition-all group-hover:shadow-2xl"
                                    style={{ background: `${role.color}15`, color: role.color }}
                                >
                                    <Shield size={32} />
                                </div>
                                <span className="text-6xl font-black tracking-tighter leading-none" style={{ color: role.color }}>
                                    {count.toString().padStart(2, '0')}
                                </span>
                            </div>

                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3 uppercase tracking-tighter group-hover:text-blue-500 transition-colors">{role.name}</h3>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed max-w-[200px]">
                                {role.description}
                            </p>

                            {isActive && (
                                <motion.div layoutId="active-ind" className="absolute bottom-0 left-0 w-full h-2 bg-blue-500" />
                            )}
                        </motion.div>
                    );
                })}
            </div>

            {/* Personnel Registry */}
            <div className="premium-card overflow-hidden border-2 border-slate-50 dark:border-white/5 bg-white dark:bg-white/[0.01]">
                <div className="flex flex-col xl:flex-row items-center justify-between gap-10 px-12 py-10 bg-slate-50/50 dark:bg-white/[0.02] border-b-2 border-slate-100 dark:border-white/10">
                    <div className="relative w-full xl:max-w-xl group">
                        <Search size={22} className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Locate identity node or communication hash…"
                            className="w-full h-18 pl-16 pr-8 bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 rounded-[2rem] font-bold text-sm focus:outline-none focus:border-blue-500/30 transition-all text-slate-900 dark:text-white shadow-sm"
                        />
                    </div>

                    <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-2">
                        {(['all', 'admin', 'manager', 'staff'] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setRoleFilter(f)}
                                className={`h-14 px-8 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all border-2 flex items-center gap-3 shrink-0 ${roleFilter === f
                                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-2xl'
                                    : 'bg-white dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-white/10 hover:border-blue-500/30 hover:text-blue-500'
                                    }`}
                            >
                                <Terminal size={12} />
                                {f === 'all' ? 'Universal Registry' : f}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-white/[0.01] text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b-2 border-slate-100 dark:border-white/10">
                                <th className="px-12 py-8 text-left">Identity Node</th>
                                <th className="px-12 py-8 text-left">Clearance Profile</th>
                                <th className="px-12 py-8 text-left">Domain Cluster</th>
                                <th className="px-12 py-8 text-left">Neural Signal</th>
                                <th className="px-12 py-8 text-right">Ops Control</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-slate-100 dark:divide-white/5">
                            <AnimatePresence mode="popLayout">
                                {filtered.map(member => (
                                    <motion.tr
                                        key={member.id}
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors"
                                    >
                                        <td className="px-12 py-10">
                                            <div className="flex items-center gap-6">
                                                <div
                                                    className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center font-black text-white text-xl shadow-2xl group-hover:scale-110 transition-transform relative"
                                                    style={{ background: `linear-gradient(135deg, ${roleConfig(member.role).color}, ${roleConfig(member.role).color}aa)` }}
                                                >
                                                    {member.name[0].toUpperCase()}
                                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center p-1 border-2 border-slate-100 dark:border-white/10">
                                                        <Fingerprint size={10} className="text-slate-400" />
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none mb-1">{member.name}</p>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{member.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-12 py-10">
                                            <div
                                                className="inline-flex items-center gap-3 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border-2"
                                                style={{ background: `${roleConfig(member.role).color}10`, color: roleConfig(member.role).color, borderColor: `${roleConfig(member.role).color}20` }}
                                            >
                                                <Key size={14} />
                                                {roleConfig(member.role).name}
                                            </div>
                                        </td>
                                        <td className="px-12 py-10">
                                            <div className="flex items-center gap-3">
                                                <Layers size={14} className="text-slate-300" />
                                                <span className="text-[11px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-[0.1em]">{member.department}</span>
                                            </div>
                                        </td>
                                        <td className="px-12 py-10">
                                            <div className={`inline-flex items-center gap-4 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border-2 ${member.status === 'active' ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20 shadow-lg shadow-emerald-500/5' : 'bg-rose-500/5 text-rose-500 border-rose-500/20'
                                                }`}>
                                                <div className={`w-2.5 h-2.5 rounded-full ${member.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                                                {member.status}
                                            </div>
                                        </td>
                                        <td className="px-12 py-10 text-right">
                                            <div className="flex items-center justify-end gap-3 translate-x-10 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                                                <button
                                                    onClick={() => { setEditTarget(member); setIsModalOpen(true); }}
                                                    className="w-12 h-12 rounded-xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:text-blue-500 hover:border-blue-500 transition-all shadow-sm flex items-center justify-center active:scale-90"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(member)}
                                                    className="w-12 h-12 rounded-xl bg-white dark:bg-white/5 border-2 border-slate-100 dark:border-white/10 text-slate-400 hover:text-rose-500 hover:border-rose-500 transition-all shadow-sm flex items-center justify-center active:scale-90"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-48 text-center bg-slate-50/30 dark:bg-white/[0.01]">
                                        <div className="w-24 h-24 rounded-[3rem] bg-slate-50 dark:bg-white/5 flex items-center justify-center mx-auto mb-8 border-2 border-white dark:border-white/10 shadow-xl">
                                            <Users size={48} className="text-slate-200 dark:text-white/10" />
                                        </div>
                                        <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Zero Result Payload.</h4>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">No identity nodes intersect with current search parameters.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="premium-card p-12 bg-slate-900 border-2 border-slate-800 flex flex-col xl:flex-row items-center justify-between gap-12 group">
                <div className="flex items-center gap-10 text-left">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-2xl group-hover:rotate-12 transition-transform duration-500 shrink-0">
                        <Activity size={48} />
                    </div>
                    <div>
                        <h4 className="text-3xl font-black text-white tracking-tighter uppercase mb-2">Operational Integrity Audit.</h4>
                        <p className="text-slate-400 font-medium max-w-2xl text-lg leading-relaxed">The governance system is currently monitoring <span className="text-blue-400 font-bold">{staff.length} active nodes</span>. All clearance levels are verified and synchronized across the global cluster.</p>
                    </div>
                </div>
                <div className="flex gap-6 shrink-0">
                    <button className="h-18 px-10 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/10 transition-all">
                        Security Logs
                    </button>
                    <button className="h-18 px-12 rounded-2xl bg-white text-slate-900 font-black text-[10px] uppercase tracking-[0.4em] hover:scale-105 transition-all shadow-2xl shadow-blue-500/30">
                        Identity Hub
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <StaffModal
                        staff={editTarget}
                        onClose={() => { setIsModalOpen(false); setEditTarget(null); }}
                        onSave={handleSave}
                    />
                )}
                {deleteTarget && (
                    <DeleteModal
                        staff={deleteTarget}
                        onClose={() => setDeleteTarget(null)}
                        onConfirm={handleDelete}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminRoles;
