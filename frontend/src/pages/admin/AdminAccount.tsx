import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Shield, Bell, Key, Save, RefreshCw,
    Camera, ChevronRight, Activity, Database, Lock, Eye, EyeOff
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { profileAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import { useNotificationStore } from '../../store/notificationStore';
import { formatMediaUrl, getAvatarFallback } from '../../utils/media';

// Admin-only tabs — no cart, no shipping, no payment
const TABS = [
    { id: 'identity', label: 'Operator Identity', icon: User },
    { id: 'notifications', label: 'Signal Feed', icon: Bell },
    { id: 'security', label: 'Auth & Security', icon: Shield },
    { id: 'system', label: 'Session Info', icon: Activity },
];

const AdminAccount = () => {
    const { user, logout, setUser } = useAuthStore();
    const { notifications, markAsRead, markAllAsRead, discardNotification, fetchNotifications } = useNotificationStore();
    const [activeTab, setActiveTab] = useState('identity');
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const [profileForm, setProfileForm] = useState({
        first_name: '',
        last_name: '',
        phone: '',
    });

    const [passwordForm, setPasswordForm] = useState({
        old_password: '',
        new_password: '',
        confirm_password: '',
    });

    useEffect(() => {
        if (user) {
            setProfileForm({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                phone: user.phone || '',
            });
            fetchNotifications(true); // admin notifications
        }
    }, [user, fetchNotifications]);

    const handleSaveIdentity = async () => {
        setLoading(true);
        try {
            const { data } = await profileAPI.updateMe(profileForm);
            if (user) setUser({ ...user, ...data });
            toast.success('Operator identity updated.');
        } catch {
            toast.error('Failed to update identity.');
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { toast.error('Max 2MB.'); return; }
        setUploading(true);
        const fd = new FormData();
        fd.append('avatar', file);
        try {
            const { data } = await profileAPI.updateMe(fd as any);
            if (user) setUser({ ...user, ...data, avatar: data.avatar_url || data.avatar });
            toast.success('Avatar updated.');
        } catch {
            toast.error('Upload failed.');
        } finally {
            setUploading(false);
        }
    };

    const handleChangePassword = async () => {
        if (passwordForm.new_password !== passwordForm.confirm_password) {
            toast.error('New passwords do not match.');
            return;
        }
        setLoading(true);
        try {
            await profileAPI.changePassword(passwordForm);
            toast.success('Password updated. Re-authenticate on next login.');
            setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
        } catch {
            toast.error('Password change failed.');
        } finally {
            setLoading(false);
        }
    };

    const avatarUrl = formatMediaUrl(user?.avatar || null) || getAvatarFallback(user?.full_name || null);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-indigo-500">System</span>
                    <span className="text-[9px] text-slate-700">/</span>
                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">Operator</span>
                </div>
                <h1 className="text-3xl font-black text-white tracking-tighter">Account Settings</h1>
                <p className="text-[13px] text-slate-500 mt-1">Manage your administrative identity, credentials and session controls.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">

                {/* ── Tab Sidebar ─────────────────────────────────────── */}
                <aside className="lg:w-60 shrink-0 space-y-1">
                    {TABS.map(tab => {
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-4 px-5 py-4 rounded-[1.1rem] text-[11px] font-black uppercase tracking-wider transition-all relative overflow-hidden group ${active ? 'text-white' : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.02]'
                                    }`}
                            >
                                {active && (
                                    <motion.div
                                        layoutId="account-tab-highlight"
                                        className="absolute inset-0 bg-indigo-600/10 border-l-4 border-indigo-500 z-0 shadow-[inset_10px_0_30px_rgba(79,70,229,0.1)]"
                                    />
                                )}
                                <tab.icon
                                    size={18}
                                    className={`relative z-10 shrink-0 transition-all ${active ? 'text-indigo-400 scale-110' : 'opacity-40 group-hover:opacity-100'}`}
                                />
                                <span className="relative z-10 leading-none">{tab.label}</span>
                                {active && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="ml-auto w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(79,70,229,0.8)] relative z-10"
                                    />
                                )}
                            </button>
                        );
                    })}
                </aside>

                {/* ── Content ─────────────────────────────────────────── */}
                <div className="flex-1">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white/[0.02] border border-white/[0.06] rounded-[2rem] p-8 space-y-8"
                        >
                            {/* ── IDENTITY TAB ───────────────────────────────── */}
                            {activeTab === 'identity' && (
                                <div className="space-y-8">
                                    <div>
                                        <h2 className="text-xl font-black text-white tracking-tight">Operator Identity</h2>
                                        <p className="text-[13px] text-slate-500 mt-1">Update your administrative profile credentials.</p>
                                    </div>

                                    {/* Avatar */}
                                    <div className="flex flex-col sm:flex-row items-center gap-8 p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
                                        <div className="relative group">
                                            <div className="w-28 h-28 rounded-[1.5rem] overflow-hidden shadow-2xl border-2 border-white/10">
                                                {uploading ? (
                                                    <div className="w-full h-full flex items-center justify-center bg-indigo-500/10">
                                                        <RefreshCw className="animate-spin text-indigo-400" size={28} />
                                                    </div>
                                                ) : (
                                                    <img src={avatarUrl} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="Avatar" />
                                                )}
                                            </div>
                                            <label className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center cursor-pointer hover:bg-indigo-500 hover:scale-110 transition-all shadow-lg">
                                                <Camera size={16} />
                                                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} disabled={uploading} />
                                            </label>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-slate-600 mb-1">Operator Identity</p>
                                            <p className="text-lg font-black text-white">{user?.full_name}</p>
                                            <p className="text-[12px] text-indigo-400/70 font-bold uppercase tracking-widest">{user?.role}</p>
                                            <p className="text-[11px] text-slate-500 mt-1">{user?.email}</p>
                                        </div>
                                    </div>

                                    {/* Name / Phone fields */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        {[
                                            { label: 'First Name', field: 'first_name', type: 'text' },
                                            { label: 'Last Name', field: 'last_name', type: 'text' },
                                        ].map(({ label, field, type }) => (
                                            <div key={field} className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-[0.35em] text-slate-600">{label}</label>
                                                <input
                                                    type={type}
                                                    value={(profileForm as any)[field]}
                                                    onChange={e => setProfileForm({ ...profileForm, [field]: e.target.value })}
                                                    className="w-full h-12 bg-white/[0.03] border border-white/[0.06] rounded-2xl px-5 text-[13px] font-bold text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/40 focus:bg-indigo-500/[0.02] transition-all"
                                                />
                                            </div>
                                        ))}
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="text-[9px] font-black uppercase tracking-[0.35em] text-slate-600">Phone / Direct Line</label>
                                            <input
                                                type="tel"
                                                value={profileForm.phone}
                                                onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                                                className="w-full h-12 bg-white/[0.03] border border-white/[0.06] rounded-2xl px-5 text-[13px] font-bold text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/40 focus:bg-indigo-500/[0.02] transition-all"
                                                placeholder="+254 XXX XXX XXX"
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <label className="text-[9px] font-black uppercase tracking-[0.35em] text-slate-600">Email — Immutable</label>
                                            <input
                                                type="email"
                                                value={user?.email || ''}
                                                disabled
                                                className="w-full h-12 bg-white/[0.02] border border-white/[0.04] rounded-2xl px-5 text-[13px] font-bold text-slate-600 cursor-not-allowed"
                                            />
                                            <p className="text-[10px] text-slate-700">System-level identifier — cannot be modified via this interface.</p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            onClick={handleSaveIdentity}
                                            disabled={loading}
                                            className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-indigo-600 text-white text-[11px] font-black uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.97] disabled:opacity-50"
                                        >
                                            {loading ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
                                            {loading ? 'Committing...' : 'Commit Changes'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ── NOTIFICATIONS TAB ──────────────────────────── */}
                            {activeTab === 'notifications' && (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h2 className="text-xl font-black text-white tracking-tight">Signal Feed</h2>
                                            <p className="text-[13px] text-slate-500 mt-1">System alerts and administrative notifications.</p>
                                        </div>
                                        {notifications.some(n => !n.read) && (
                                            <button onClick={markAllAsRead} className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors">
                                                Acknowledge All
                                            </button>
                                        )}
                                    </div>
                                    <div className="space-y-3">
                                        {notifications.length === 0 ? (
                                            <div className="py-16 text-center opacity-30">
                                                <Bell size={40} className="mx-auto mb-3" />
                                                <p className="text-sm font-black uppercase tracking-widest">No active signals</p>
                                            </div>
                                        ) : notifications.map(n => (
                                            <div
                                                key={n.id}
                                                className={`p-5 rounded-2xl flex items-start gap-4 transition-all border ${n.read ? 'bg-white/[0.01] border-white/[0.04] opacity-60' : 'bg-indigo-500/5 border-indigo-500/20'
                                                    }`}
                                            >
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${n.read ? 'bg-white/5 text-slate-600' : 'bg-indigo-500/20 text-indigo-400'}`}>
                                                    <Bell size={16} />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <h4 className="text-[12px] font-black text-white">{n.title}</h4>
                                                        <span className="text-[9px] text-slate-600 font-bold">{n.time}</span>
                                                    </div>
                                                    <p className="text-[12px] text-slate-500 leading-relaxed mb-3">{n.message}</p>
                                                    <div className="flex gap-4">
                                                        {!n.read && <button onClick={() => markAsRead(n.id)} className="text-[9px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300">Acknowledge</button>}
                                                        <button onClick={() => discardNotification(n.id)} className="text-[9px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-400">Discard</button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* ── SECURITY TAB ───────────────────────────────── */}
                            {activeTab === 'security' && (
                                <div className="space-y-8">
                                    <div>
                                        <h2 className="text-xl font-black text-white tracking-tight">Auth & Security</h2>
                                        <p className="text-[13px] text-slate-500 mt-1">Manage your administrative credentials and access keys.</p>
                                    </div>

                                    <div className="space-y-5">
                                        <div>
                                            <label className="text-[9px] font-black uppercase tracking-[0.35em] text-slate-600 block mb-2">Current Password</label>
                                            <input
                                                type={showPass ? 'text' : 'password'}
                                                value={passwordForm.old_password}
                                                onChange={e => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
                                                className="w-full h-12 bg-white/[0.03] border border-white/[0.06] rounded-2xl px-5 text-[13px] font-bold text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/40 transition-all"
                                                placeholder="Current password"
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div>
                                                <label className="text-[9px] font-black uppercase tracking-[0.35em] text-slate-600 block mb-2">New Password</label>
                                                <input
                                                    type={showPass ? 'text' : 'password'}
                                                    value={passwordForm.new_password}
                                                    onChange={e => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                                                    className="w-full h-12 bg-white/[0.03] border border-white/[0.06] rounded-2xl px-5 text-[13px] font-bold text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/40 transition-all"
                                                    placeholder="New password"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[9px] font-black uppercase tracking-[0.35em] text-slate-600 block mb-2">Confirm Password</label>
                                                <input
                                                    type={showPass ? 'text' : 'password'}
                                                    value={passwordForm.confirm_password}
                                                    onChange={e => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                                                    className="w-full h-12 bg-white/[0.03] border border-white/[0.06] rounded-2xl px-5 text-[13px] font-bold text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500/40 transition-all"
                                                    placeholder="Confirm new password"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <button
                                                onClick={() => setShowPass(!showPass)}
                                                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-slate-400 transition-colors"
                                            >
                                                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                                                {showPass ? 'Hide' : 'Show'} Input
                                            </button>
                                            <button
                                                onClick={handleChangePassword}
                                                disabled={loading}
                                                className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-indigo-600 text-white text-[11px] font-black uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.97] disabled:opacity-50"
                                            >
                                                {loading ? <RefreshCw size={15} className="animate-spin" /> : <Key size={15} />}
                                                Update Credentials
                                            </button>
                                        </div>
                                    </div>

                                    {/* Security status badges */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/[0.05]">
                                        {[
                                            { label: '2FA Status', val: 'Not Configured', color: 'text-amber-400', icon: Lock },
                                            { label: 'Session Timeout', val: '30 minutes', color: 'text-emerald-400', icon: Activity },
                                        ].map(({ label, val, color, icon: Icon }) => (
                                            <div key={label} className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-xl bg-white/[0.03] flex items-center justify-center ${color}`}>
                                                    <Icon size={18} />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black uppercase tracking-[0.35em] text-slate-600">{label}</p>
                                                    <p className={`text-[13px] font-black ${color}`}>{val}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* ── SESSION INFO TAB ────────────────────────────── */}
                            {activeTab === 'system' && (
                                <div className="space-y-6">
                                    <div>
                                        <h2 className="text-xl font-black text-white tracking-tight">Session Information</h2>
                                        <p className="text-[13px] text-slate-500 mt-1">Current operator session diagnostics and system metadata.</p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {[
                                            { label: 'Operator ID', val: user?.id?.toString().slice(0, 8).toUpperCase() + '...' || 'N/A', icon: Database },
                                            { label: 'Role', val: user?.role?.toUpperCase() || 'ADMIN', icon: Shield },
                                            { label: 'Email', val: user?.email || 'N/A', icon: User },
                                            { label: 'Session Status', val: 'ACTIVE', icon: Activity },
                                            { label: 'Access Level', val: 'FULL CONTROL', icon: Key },
                                            { label: 'System Version', val: 'v4.0.2 SECURE', icon: Lock },
                                        ].map(({ label, val, icon: Icon }) => (
                                            <div key={label} className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-start gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
                                                    <Icon size={17} />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black uppercase tracking-[0.35em] text-slate-600 mb-1">{label}</p>
                                                    <p className="text-[13px] font-black text-white truncate max-w-[180px]">{val}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="pt-4 border-t border-white/[0.05]">
                                        <button
                                            onClick={() => { logout(); }}
                                            className="group flex items-center justify-between w-full px-6 py-5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.3em] bg-white/[0.03] text-rose-500 hover:bg-rose-500/10 border border-white/[0.05] hover:border-rose-500/20 transition-all active:scale-[0.98]"
                                        >
                                            <span className="flex items-center gap-3">
                                                <Lock size={16} className="group-hover:-translate-x-1 transition-transform" />
                                                Terminate Session
                                            </span>
                                            <ChevronRight size={14} className="opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default AdminAccount;
