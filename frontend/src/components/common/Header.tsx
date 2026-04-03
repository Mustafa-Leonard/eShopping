import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Logo } from './Logo';
import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useThemeStore } from '../../store/themeStore';
import { formatMediaUrl, getAvatarFallback } from '../../utils/media';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Menu, Sun, Moon, Search, ShoppingCart,
    Heart, User as UserIcon, LogOut,
    ChevronDown, LayoutDashboard, Package,
    Sparkles
} from 'lucide-react';

const NAV_LINKS = [
    { label: 'Home',        path: '/'          },
    { label: 'Shop',        path: '/shop'       },
    { label: 'Categories',  path: '/categories' },
    { label: 'Deals',       path: '/deals'      },
    { label: 'Compare',     path: '/compare'    },
    { label: 'Flash Deals', path: '/trending'   },
];

interface HeaderProps {
    onMenuClick: () => void;
}

export const Header = ({ onMenuClick }: HeaderProps) => {
    const { user, isAuthenticated, logout } = useAuthStore();
    const { items, toggleCart } = useCartStore();
    const { theme, toggleTheme } = useThemeStore();
    const navigate = useNavigate();
    const location = useLocation();
    const count = items.reduce((s: number, i: any) => s + i.quantity, 0);

    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const profileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const h = (e: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
                setProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', h);
        return () => document.removeEventListener('mousedown', h);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    const isActive = (path: string) =>
        path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

    return (
        <div className="header-fixed-container">
            {/* Top Bar */}
            <header style={{
                height: 'var(--topbar-height)',
                background: 'var(--bg-surface)',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 20px',
                gap: '12px',
                boxShadow: 'var(--shadow-xs)',
            }}>
                <button
                    onClick={onMenuClick}
                    className="lg:hidden btn-icon"
                    style={{ width: '32px', height: '32px' }}
                >
                    <Menu size={18} />
                </button>

                <div className="flex items-center shrink-0">
                    <Logo size={24} showText />
                </div>

                <form onSubmit={handleSearch} className="search-bar" style={{ flex: 1, maxWidth: '500px', margin: '0 auto' }}>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search products..."
                        style={{ height: '32px', fontSize: '13px' }}
                    />
                    <button type="submit" className="search-btn" style={{ height: '32px', padding: '0 12px', fontSize: '12px' }}>
                        <Search size={14} />
                        <span className="hidden sm:inline">Search</span>
                    </button>
                </form>

                <div className="flex items-center gap-0.5 ml-auto shrink-0">
                    <button
                        onClick={toggleTheme}
                        className="btn-icon"
                        style={{ width: '32px', height: '32px' }}
                    >
                        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    </button>

                    {isAuthenticated && (
                        <>
                            <Link to="/wishlist" className="btn-icon" style={{ width: '32px', height: '32px' }}>
                                <Heart size={16} />
                            </Link>
                            <button
                                onClick={toggleCart}
                                className="btn-icon"
                                style={{ width: '32px', height: '32px', position: 'relative' }}
                            >
                                <ShoppingCart size={16} />
                                {count > 0 && (
                                    <span style={{
                                        position: 'absolute', top: '2px', right: '2px',
                                        minWidth: '14px', height: '14px',
                                        background: 'var(--accent)', color: '#fff',
                                        fontWeight: 800, fontSize: '9px',
                                        borderRadius: '999px', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                        border: '1.5px solid var(--bg-surface)',
                                    }}>{count}</span>
                                )}
                            </button>
                        </>
                    )}

                    <div style={{ width: '1px', height: '18px', background: 'var(--border)', margin: '0 4px' }} className="hidden sm:block" />

                    {isAuthenticated ? (
                        <div ref={profileRef} style={{ position: 'relative' }}>
                            <button
                                onClick={() => setProfileMenuOpen(v => !v)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: '2px 6px 2px 2px', borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border)', background: 'var(--bg-surface)',
                                    cursor: 'pointer',
                                }}
                            >
                                <div style={{
                                    width: '24px', height: '24px', borderRadius: 'var(--radius-sm)',
                                    overflow: 'hidden', background: 'var(--accent-soft)',
                                }}>
                                    <img
                                        src={formatMediaUrl(user?.avatar || null) || getAvatarFallback(user?.full_name || null)}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        alt=""
                                    />
                                </div>
                                <span className="hidden md:block" style={{ fontSize: '12px', fontWeight: 600 }}>
                                    {user?.first_name}
                                </span>
                                <ChevronDown size={11} style={{
                                    color: 'var(--text-muted)',
                                    transform: profileMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                }} />
                            </button>

                            <AnimatePresence>
                                {profileMenuOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 4, scale: 0.98 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                                        className="dropdown-menu"
                                        style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, minWidth: '180px' }}
                                    >
                                        <div style={{ padding: '6px 10px', borderBottom: '1px solid var(--border)' }}>
                                            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', truncate: true }}>
                                                {user?.email}
                                            </p>
                                        </div>
                                        <Link to="/profile" onClick={() => setProfileMenuOpen(false)} className="dropdown-item" style={{ padding: '6px 10px', fontSize: '12px' }}>
                                            <UserIcon size={13} /> Profile
                                        </Link>
                                        <Link to="/track-order" onClick={() => setProfileMenuOpen(false)} className="dropdown-item" style={{ padding: '6px 10px', fontSize: '12px' }}>
                                            <Package size={13} /> Orders
                                        </Link>
                                        {(user?.role === 'admin' || user?.role === 'staff') && (
                                            <Link to="/admin" onClick={() => setProfileMenuOpen(false)} className="dropdown-item accent" style={{ padding: '6px 10px', fontSize: '12px' }}>
                                                <LayoutDashboard size={13} /> Admin
                                            </Link>
                                        )}
                                        <button onClick={() => { setProfileMenuOpen(false); logout(); navigate('/login'); }} className="dropdown-item danger w-full text-left" style={{ padding: '6px 10px', fontSize: '12px' }}>
                                            <LogOut size={13} /> Sign Out
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5">
                            <Link to="/login" style={{
                                padding: '5px 12px', fontSize: '12px', fontWeight: 600,
                                color: 'var(--text-secondary)', borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--border)',
                            }}>Login</Link>
                            <Link to="/register" className="btn-primary" style={{ padding: '5px 12px', fontSize: '12px' }}>Join</Link>
                        </div>
                    )}
                </div>
            </header>

            {/* Nav Strip */}
            <nav style={{
                height: 'var(--navbar-height)',
                background: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 20px',
                gap: '2px',
                overflowX: 'auto',
                scrollbarWidth: 'none',
            }}>
                {NAV_LINKS.map(({ label, path }) => (
                    <Link
                        key={path}
                        to={path}
                        className={`nav-strip-link${isActive(path) ? ' active' : ''}`}
                        style={{ padding: '0 12px', fontSize: '12px', height: '100%', display: 'flex', alignItems: 'center' }}
                    >
                        {label}
                    </Link>
                ))}

                <Link to="/ai-assistant" className="nav-strip-link" style={{ marginLeft: 'auto', padding: '0 12px', fontSize: '12px', height: '100%', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={13} /> AI Assistant
                </Link>
            </nav>
        </div>
    );
};
