import { Outlet, Navigate, useLocation, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import {
    Sun, Moon, Menu, Bell, Search,
    User as UserIcon, LogOut, Settings,
    ShieldCheck, ChevronDown
} from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import { formatMediaUrl } from '../utils/media';
import { motion, AnimatePresence } from 'framer-motion';

const PAGE_TITLES: Record<string, string> = {
    '/admin':               'Dashboard Overview',
    '/admin/analytics':     'Analytics',
    '/admin/logs':          'Audit Logs',
    '/admin/notifications': 'Notifications',
    '/admin/products':      'Products',
    '/admin/categories':    'Categories',
    '/admin/inventory':     'Inventory',
    '/admin/orders':        'Orders',
    '/admin/returns':       'Returns',
    '/admin/shipping':      'Shipping',
    '/admin/deals':         'Deals & Coupons',
    '/admin/ai-recs':       'AI Recommendations',
    '/admin/messages':      'Messages',
    '/admin/customers':     'Customers',
    '/admin/roles':         'Roles & Permissions',
    '/admin/fraud':         'Fraud Detection',
    '/admin/account':       'My Account',
    '/admin/settings':      'System Settings',
};

export const AdminLayout = () => {
    const { user, isAuthenticated, logout } = useAuthStore();
    const { theme, toggleTheme } = useThemeStore();
    const { unreadCount, fetchNotifications } = useNotificationStore();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (isAuthenticated && (user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff')) {
            fetchNotifications(true);
        }
    }, [isAuthenticated, user, fetchNotifications]);

    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (user?.role !== 'admin' && user?.role !== 'manager' && user?.role !== 'staff') {
        return <Navigate to="/" replace />;
    }

    const pageTitle = PAGE_TITLES[location.pathname] ?? 'Admin';

    // Breadcrumb segments
    const segments = location.pathname.replace('/admin', '').split('/').filter(Boolean);

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontFamily: 'var(--font-main)' }}>

            {/* ── Sidebar ───────────────────────────────────────────── */}
            <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* ── Main column ───────────────────────────────────────── */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

                {/* ════════════════════════════════════════════════════
                    TOP BAR
                ════════════════════════════════════════════════════ */}
                <header className="admin-topbar">

                    {/* Mobile trigger */}
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden btn-icon"
                        aria-label="Open sidebar"
                    >
                        <Menu size={20} />
                    </button>

                    {/* Breadcrumb / page title */}
                    <div className="hidden sm:block">
                        {/* Breadcrumb */}
                        <div className="breadcrumb" style={{ marginBottom: '2px' }}>
                            <Link to="/admin" style={{ color: 'var(--accent)', fontSize: '12px', fontWeight: 600 }}>Admin</Link>
                            {segments.map((seg, i) => (
                                <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <span className="breadcrumb-sep">/</span>
                                    <span
                                        className={i === segments.length - 1 ? 'breadcrumb-active' : ''}
                                        style={{ fontSize: '12px', textTransform: 'capitalize' }}
                                    >
                                        {seg.replace(/-/g, ' ')}
                                    </span>
                                </span>
                            ))}
                        </div>
                        <h1 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                            {pageTitle}
                        </h1>
                    </div>

                    {/* Center search */}
                    <div style={{ flex: 1, maxWidth: '420px', margin: '0 auto' }} className="hidden xl:block">
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '10px',
                            background: 'var(--bg-secondary)',
                            border: '1.5px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            padding: '0 12px',
                            height: '38px',
                        }}>
                            <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search orders, products, customers..."
                                style={{
                                    flex: 1, border: 'none', outline: 'none',
                                    background: 'transparent',
                                    fontSize: '13px', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-main)',
                                }}
                            />
                        </div>
                    </div>

                    {/* Right actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto', flexShrink: 0 }}>
                        {/* Theme toggle */}
                        <button onClick={toggleTheme} className="btn-icon" title="Toggle theme">
                            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                        </button>

                        {/* Notifications */}
                        <Link
                            to="/admin/notifications"
                            className="btn-icon"
                            title="Notifications"
                            style={{ position: 'relative' }}
                        >
                            <Bell size={17} />
                            {unreadCount > 0 && <span className="notif-dot" />}
                        </Link>

                        {/* Settings */}
                        <Link to="/admin/settings" className="btn-icon" title="Settings">
                            <Settings size={17} />
                        </Link>

                        {/* Divider */}
                        <div style={{ width: '1px', height: '22px', background: 'var(--border)', margin: '0 4px' }} />

                        {/* Profile dropdown */}
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => setProfileMenuOpen(v => !v)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                    padding: '4px 8px 4px 4px',
                                    borderRadius: 'var(--radius-lg)',
                                    border: '1.5px solid var(--border)',
                                    background: 'var(--bg-surface)',
                                    cursor: 'pointer',
                                }}
                                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
                                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                            >
                                <div style={{
                                    width: '28px', height: '28px',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--accent)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    overflow: 'hidden',
                                    flexShrink: 0,
                                }}>
                                    {user?.avatar ? (
                                        <img src={formatMediaUrl(user.avatar) ?? ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                                    ) : (
                                        <span style={{ color: '#fff', fontSize: '12px', fontWeight: 800 }}>
                                            {user?.full_name?.[0] ?? 'A'}
                                        </span>
                                    )}
                                </div>
                                <div className="hidden md:block text-left">
                                    <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1px' }}>
                                        {user?.full_name}
                                    </p>
                                    <p style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                                        {user?.role}
                                    </p>
                                </div>
                                <ChevronDown
                                    size={12}
                                    className="hidden md:block"
                                    style={{
                                        color: 'var(--text-muted)',
                                        transition: 'transform 0.2s',
                                        transform: profileMenuOpen ? 'rotate(180deg)' : 'rotate(0)',
                                    }}
                                />
                            </button>

                            <AnimatePresence>
                                {profileMenuOpen && (
                                    <>
                                        <div
                                            style={{ position: 'fixed', inset: 0, zIndex: 0 }}
                                            onClick={() => setProfileMenuOpen(false)}
                                        />
                                        <motion.div
                                            initial={{ opacity: 0, y: 6, scale: 0.97 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 6, scale: 0.97 }}
                                            transition={{ duration: 0.14 }}
                                            className="dropdown-menu"
                                            style={{
                                                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                                                zIndex: 10, minWidth: '210px',
                                            }}
                                        >
                                            {/* Identity banner */}
                                            <div style={{ padding: '8px 12px 10px', marginBottom: '4px', borderBottom: '1px solid var(--border)' }}>
                                                <p style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px' }}>
                                                    Administrator
                                                </p>
                                                <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{user?.full_name}</p>
                                                <p style={{ fontSize: '11px', color: 'var(--accent)' }}>{user?.email}</p>
                                            </div>

                                            <Link to="/admin/account" onClick={() => setProfileMenuOpen(false)} className="dropdown-item">
                                                <UserIcon size={14} /> Account Settings
                                            </Link>
                                            <Link to="/admin/settings" onClick={() => setProfileMenuOpen(false)} className="dropdown-item">
                                                <Settings size={14} /> System Config
                                            </Link>
                                            <Link to="/admin/roles" onClick={() => setProfileMenuOpen(false)} className="dropdown-item">
                                                <ShieldCheck size={14} /> Access Control
                                            </Link>
                                            <div className="dropdown-divider" />
                                            <button
                                                onClick={() => { setProfileMenuOpen(false); logout(); }}
                                                className="dropdown-item danger w-full text-left"
                                            >
                                                <LogOut size={14} /> Sign Out
                                            </button>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </header>

                {/* ── MAIN CONTENT ──────────────────────────────────── */}
                <main
                    style={{ flex: 1, overflowY: 'auto', padding: '24px' }}
                    className="custom-scrollbar"
                >
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
