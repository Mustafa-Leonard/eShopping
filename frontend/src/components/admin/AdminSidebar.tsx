import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, ShoppingCart, Users, BarChart3,
    LogOut, Box, RotateCcw, Sparkles, ShieldAlert,
    ShieldCheck, Terminal, Tag, Settings, ChevronRight, MessageSquare,
    X, User as UserIcon, Layers, Bell, Truck
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Logo } from '../common/Logo';
import { AnimatePresence, motion } from 'framer-motion';

interface AdminSidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const GROUPS = [
    {
        label: 'Dashboard',
        items: [
            { icon: LayoutDashboard, label: 'Overview',        path: '/admin'           },
            { icon: BarChart3,       label: 'Analytics',        path: '/admin/analytics' },
            { icon: Terminal,        label: 'Audit Logs',       path: '/admin/logs'      },
            { icon: Bell,            label: 'Notifications',    path: '/admin/notifications' },
        ],
    },
    {
        label: 'Catalog',
        items: [
            { icon: Box,    label: 'Products',   path: '/admin/products'   },
            { icon: Layers, label: 'Categories', path: '/admin/categories' },
            { icon: Box,    label: 'Inventory',  path: '/admin/inventory'  },
        ],
    },
    {
        label: 'Orders',
        items: [
            { icon: ShoppingCart, label: 'All Orders', path: '/admin/orders'   },
            { icon: RotateCcw,    label: 'Returns',    path: '/admin/returns'  },
            { icon: Truck,        label: 'Shipping',   path: '/admin/shipping' },
        ],
    },
    {
        label: 'Marketing',
        items: [
            { icon: Tag,      label: 'Deals & Coupons', path: '/admin/deals'     },
            { icon: Sparkles, label: 'AI Recommend.',   path: '/admin/ai-recs'   },
            { icon: MessageSquare, label: 'Messages',   path: '/admin/messages'  },
        ],
    },
    {
        label: 'Customers',
        items: [
            { icon: Users,       label: 'Customers',  path: '/admin/customers' },
            { icon: ShieldCheck, label: 'Roles',      path: '/admin/roles'     },
            { icon: ShieldAlert, label: 'Fraud',       path: '/admin/fraud'    },
        ],
    },
    {
        label: 'Settings',
        items: [
            { icon: UserIcon, label: 'My Account',      path: '/admin/account'   },
            { icon: Settings, label: 'System Settings', path: '/admin/settings'  },
        ],
    },
];

export const AdminSidebar = ({ isOpen, onClose }: AdminSidebarProps) => {
    const location = useLocation();
    const logout   = useAuthStore(state => state.logout);

    const isActive = (path: string) =>
        path === '/admin'
            ? location.pathname === '/admin'
            : location.pathname.startsWith(path);

    const SidebarContent = () => (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-surface)' }}>

            {/* ── Header ──────────────────────────────────────── */}
            <div className="admin-sidebar-header" style={{ flexShrink: 0 }}>
                <Logo isAdmin={true} size={26} showText />
                <button
                    onClick={onClose}
                    className="lg:hidden btn-icon"
                    style={{ marginLeft: 'auto' }}
                >
                    <X size={18} />
                </button>
            </div>

            {/* ── Navigation ───────────────────────────────────── */}
            <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }} className="custom-scrollbar">
                {GROUPS.map(group => (
                    <div key={group.label}>
                        <p className="sidebar-group-label">{group.label}</p>
                        {group.items.map(item => {
                            const active = isActive(item.path);
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={onClose}
                                    className={`sidebar-item${active ? ' active' : ''}`}
                                >
                                    <item.icon size={15} className="s-icon" />
                                    {item.label}
                                    {active && (
                                        <ChevronRight size={12} style={{ marginLeft: 'auto', color: 'var(--accent)' }} />
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            {/* ── Footer ───────────────────────────────────────── */}
            <div style={{
                padding: '12px',
                borderTop: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                flexShrink: 0,
            }}>
                <button
                    onClick={logout}
                    style={{
                        width: '100%', padding: '9px 14px',
                        display: 'flex', alignItems: 'center', gap: '8px',
                        fontSize: '13px', fontWeight: 600,
                        color: 'var(--error)',
                        background: 'rgba(239,68,68,0.06)',
                        border: '1.5px solid rgba(239,68,68,0.15)',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.12)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.06)')}
                >
                    <LogOut size={15} /> Sign Out
                </button>
            </div>
        </div>
    );

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed', inset: 0, zIndex: 100,
                            background: 'rgba(0,0,0,0.45)',
                            backdropFilter: 'blur(3px)',
                        }}
                        className="lg:hidden"
                        onClick={onClose}
                    />
                )}
            </AnimatePresence>

            <aside
                style={{
                    width: '240px',
                    minWidth: '240px',
                    borderRight: '1px solid var(--border)',
                    background: 'var(--bg-surface)',
                    flexShrink: 0,
                }}
                className={`
                    fixed lg:sticky top-0 left-0 z-[110] lg:z-[30] h-screen
                    flex flex-col transition-transform duration-300 lg:translate-x-0 overflow-hidden
                    ${isOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full'}
                `}
            >
                <SidebarContent />
            </aside>
        </>
    );
};
