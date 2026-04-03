import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Home, ShoppingBag, LayoutGrid, Zap, Search,
    Heart, User, ShieldCheck, HelpCircle, Sparkles,
    MessageSquare, Star, Package, X,
    LogOut, ChevronRight, TrendingUp, Tag,
    RotateCcw, Smartphone, Monitor,
    Headphones, Camera, Gamepad2, Laptop
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

const NAV_GROUPS = [
    {
        label: 'Promotions & Tools',
        items: [
            { icon: Zap,         label: 'Deals',      path: '/deals'      },
            { icon: Tag,         label: 'Compare',    path: '/compare'    },
            { icon: TrendingUp,  label: 'Trending',     path: '/trending'     },
            { icon: Sparkles,    label: 'AI Assistant', path: '/ai-assistant' },
        ],
    },
    {
        label: 'My Account',
        items: [
            { icon: User,        label: 'Profile',    path: '/profile'     },
            { icon: Heart,       label: 'Wishlist',   path: '/wishlist'    },
            { icon: Package,     label: 'My Orders',  path: '/track-order' },
            { icon: Star,        label: 'My Reviews', path: '/reviews'     },
            { icon: ShieldCheck, label: 'Security',   path: '/security'    },
        ],
    },
    {
        label: 'Support',
        items: [
            { icon: HelpCircle,   label: 'FAQ',           path: '/faq'        },
            { icon: MessageSquare,label: 'Contact Us',     path: '/contact'    },
            { icon: RotateCcw,    label: 'Returns',        path: '/returns'    },
        ],
    },
];

export const CustomerSidebar = ({ isOpen, onClose }: Props) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, logout } = useAuthStore();

    const isActive = (path: string) =>
        path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

    const handleLogout = () => {
        logout();
        navigate('/login');
        onClose();
    };

    const SidebarContent = () => (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-surface)' }}>

            {/* ── Main navigation ──────────────────────────────── */}
            <div style={{ flex: 1, padding: '8px 0' }}>
                {NAV_GROUPS.map(group => (
                    <div key={group.label}>
                        <p className="sidebar-group-label">{group.label}</p>
                        {group.items.map(item => {
                            const active = isActive(item.path);
                            const isAccountItem = ['/profile','/wishlist','/track-order','/reviews','/security'].includes(item.path);
                            if (isAccountItem && !isAuthenticated) return null;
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
                                        <ChevronRight size={13} style={{ marginLeft: 'auto', color: 'var(--accent)' }} />
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* ── Footer ───────────────────────────────────────── */}
            <div style={{
                padding: '12px',
                borderTop: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                flexShrink: 0,
            }}>
                {isAuthenticated ? (
                    <button
                        onClick={handleLogout}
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
                ) : (
                    <Link
                        to="/login"
                        onClick={onClose}
                        className="btn-primary w-full"
                        style={{ justifyContent: 'center', padding: '9px 14px' }}
                    >
                        <User size={15} /> Sign In
                    </Link>
                )}
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile backdrop */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed', inset: 0,
                            zIndex: 100,
                            background: 'rgba(0,0,0,0.45)',
                            backdropFilter: 'blur(3px)',
                        }}
                        className="lg:hidden"
                        onClick={onClose}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside style={{
                width: 'var(--sidebar-width)',
                minWidth: 'var(--sidebar-width)',
                borderRight: '1px solid var(--border)',
                background: 'var(--bg-surface)',
                flexShrink: 0,
                // On desktop: fit between header and bottom
                height: 'calc(100vh - (var(--topbar-height) + var(--navbar-height)))',
                position: 'sticky',
                top: 'calc(var(--topbar-height) + var(--navbar-height))',
                zIndex: 30,
            }}
                className={`
                    fixed lg:sticky left-0 transition-transform duration-300 lg:translate-x-0
                    ${isOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full'}
                    lg:h-auto /* Height is managed by style for precision */
                `}
            >
                <div style={{ height: '100%', overflowY: 'auto', scrollBehavior: 'smooth' }} className="custom-scrollbar">
                    <SidebarContent />
                </div>
            </aside>
        </>
    );
};
