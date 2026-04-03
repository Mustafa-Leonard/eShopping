import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, MapPin, CreditCard, Shield, Bell,
  LogOut, RefreshCw, Save, ChevronRight, Check, Camera
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { profileAPI } from '../services/api';
import { toast } from 'react-hot-toast';
import { useNotificationStore } from '../store/notificationStore';
import { formatMediaUrl, getAvatarFallback } from '../utils/media';

const TABS = [
  { id: 'profile', label: 'Personal Info', icon: User },
  { id: 'addresses', label: 'Shipping Addresses', icon: MapPin },
  { id: 'payments', label: 'Payment Info', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
];

const ProfileSettings = () => {
  const { user, logout, setUser, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  // Redirect admins to their dedicated interface
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      navigate('/admin/account', { replace: true });
    }
  }, [user, isAuthenticated, navigate]);

  const { notifications, markAsRead, markAllAsRead, discardNotification, fetchNotifications } = useNotificationStore();
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    if (user) {
      fetchNotifications(false); // isAdmin = false
    }
  }, [user, fetchNotifications]);

  const [loading, setLoading] = useState(false);

  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await profileAPI.updateMe(profileForm);
      if (user) {
        setUser({ ...user, ...data });
      }
      toast.success('Profile updated successfully.');
    } catch {
      toast.error('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const [uploading, setUploading] = useState(false);
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size too large. Max 2MB.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const { data } = await profileAPI.updateMe(formData as any);
      if (user) {
        // Use the absolute URL returned by the backend
        const updatedUser = { ...user, ...data, avatar: data.avatar_url || data.avatar };
        setUser(updatedUser);
      }
      toast.success('Profile picture updated!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const avatarUrl = formatMediaUrl(user?.avatar || null) || getAvatarFallback(user?.full_name || null);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col lg:flex-row gap-10">

        {/* ── Sidebar ─────────────────────────────────────────── */}
        <aside className="w-full lg:w-64 shrink-0 space-y-1">
          <div className="mb-8 px-2">
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Settings</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Manage your personal details</p>
          </div>

          {TABS.map(tab => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                <tab.icon size={18} />
                <span className="flex-1 text-left">{tab.label}</span>
                {active && <ChevronRight size={14} />}
              </button>
            );
          })}

          <div className="pt-6 mt-6 px-4" style={{ borderTop: '1px solid var(--border)' }}>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-[var(--error)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* ── Main Content ────────────────────────────────────── */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl p-6 md:p-10"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-lg)'
              }}
            >
              {activeTab === 'profile' && (
                <div className="max-w-2xl space-y-8">
                  <header>
                    <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Personal Information</h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Update your profile details and contact information.</p>
                  </header>

                  {/* Avatar Upload */}
                  <div className="flex flex-col sm:flex-row items-center gap-8 p-6 rounded-3xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-[2.5rem] overflow-hidden shadow-xl ring-4 ring-white" style={{ background: 'var(--surface)' }}>
                        {uploading ? (
                          <div className="w-full h-full flex items-center justify-center bg-black/5">
                            <RefreshCw className="animate-spin text-[var(--accent)]" size={32} />
                          </div>
                        ) : (
                          <img src={avatarUrl} alt="User avatar" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                        )}
                      </div>
                      <label className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shadow-lg transition-all hover:scale-110 cursor-pointer hover:shadow-indigo-500/50">
                        <Camera size={20} />
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          disabled={uploading}
                        />
                      </label>
                    </div>
                    <div className="text-center sm:text-left space-y-2">
                      <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Profile Identity</h3>
                      <p className="text-sm font-medium leading-relaxed max-w-[240px]" style={{ color: 'var(--text-secondary)' }}>
                        Upload a distinct photo to personalize your account.
                        <span className="block mt-1 text-xs opacity-60">Supports JPG, PNG or GIF. Max 800KB.</span>
                      </p>
                    </div>
                  </div>

                  <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>First Name</label>
                        <input
                          type="text"
                          value={profileForm.first_name}
                          onChange={e => setProfileForm({ ...profileForm, first_name: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Last Name</label>
                        <input
                          type="text"
                          value={profileForm.last_name}
                          onChange={e => setProfileForm({ ...profileForm, last_name: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Phone Number</label>
                        <input
                          type="tel"
                          value={profileForm.phone}
                          onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                          className="input-field"
                          placeholder="+254 XXX XXX XXX"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Email Address</label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="input-field opacity-60 cursor-not-allowed"
                      />
                      <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Your email is tied to your account and cannot be changed.</p>
                    </div>

                    <div className="pt-6 flex justify-end">
                      <button
                        type="button"
                        onClick={handleSave}
                        disabled={loading}
                        className="btn-primary min-w-[160px]"
                      >
                        {loading ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
                        {loading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'addresses' && (
                <div className="space-y-8">
                  <header className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Shipping Addresses</h2>
                      <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Manage your delivery locations.</p>
                    </div>
                    <button className="btn-outline px-4 py-2 text-xs">Add New Address</button>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-6 rounded-2xl relative" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                      <div className="absolute top-4 right-4 text-[var(--accent)] flex items-center gap-1.5 font-bold text-[10px]">
                        <Check size={12} /> DEFAULT
                      </div>
                      <p className="font-bold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Nairobi Office</p>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        123 Westlands Tech Park<br />
                        Nairobi, Kenya, 00100
                      </p>
                      <div className="mt-4 flex gap-3">
                        <button className="text-[10px] font-bold uppercase tracking-widest hover:text-[var(--accent)]" style={{ color: 'var(--text-secondary)' }}>Edit</button>
                        <button className="text-[10px] font-bold uppercase tracking-widest hover:text-[var(--error)]" style={{ color: 'var(--text-secondary)' }}>Remove</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-8">
                  <header className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Notification Center</h2>
                      <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Stay updated with your account activity.</p>
                    </div>
                    {notifications.some(n => !n.read) && (
                      <button onClick={markAllAsRead} className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent)] hover:underline">
                        Mark all as read
                      </button>
                    )}
                  </header>

                  <div className="space-y-4">
                    {notifications.length === 0 ? (
                      <div className="py-20 text-center opacity-40">
                        <Bell size={48} className="mx-auto mb-4" />
                        <h3 className="text-lg font-bold">All caught up!</h3>
                        <p className="text-sm">No new notifications at this time.</p>
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          className="p-5 rounded-2xl flex items-start gap-5 transition-all"
                          style={{
                            background: n.read ? 'var(--bg-secondary)' : 'var(--accent-soft)',
                            border: '1px solid var(--border)',
                            opacity: n.read ? 0.7 : 1
                          }}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${n.read ? 'bg-[var(--surface)] text-[var(--text-muted)]' : 'bg-white text-[var(--accent)]'}`}>
                            <Bell size={18} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{n.title}</h4>
                              <span className="text-[10px] opacity-60 font-medium">{n.time}</span>
                            </div>
                            <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>{n.message}</p>
                            <div className="flex gap-4">
                              {!n.read && (
                                <button onClick={() => markAsRead(n.id)} className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent)]">Acknowledge</button>
                              )}
                              <button onClick={() => discardNotification(n.id)} className="text-[10px] font-bold uppercase tracking-widest text-[var(--error)]">Discard</button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {['payments', 'security'].includes(activeTab) && (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                  <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mb-4">
                    <Shield size={28} />
                  </div>
                  <h3 className="text-lg font-bold">Coming Soon</h3>
                  <p className="text-sm mt-1">This module is currently being finalized.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
