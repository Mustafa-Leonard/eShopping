import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    ShoppingCart, User, Menu, Search, LogOut,
    Package, LayoutDashboard, Sun, Moon, Heart,
    Home, ShoppingBag, LayoutGrid, Zap, ChevronDown
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Logo } from './Logo';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useThemeStore } from '../../store/themeStore';
import { formatMediaUrl, getAvatarFallback } from '../../utils/media';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    onMenuClick?: () => void;
}

const NAV_LINKS = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Shop', path: '/shop', icon: ShoppingBag },
    { label: 'Categories', path: '/categories', icon: LayoutGrid },
    { label: 'Deals', path: '/deals', icon: Zap },
];

export const Navbar = ({ onMenuClick }: Props) => {
    const { isAuthenticated, user, logout } = useAuthStore();
    const { items, toggleCart } = useCartStore();
    const count = items.reduce((s: number, i: any) => s + i.quantity, 0);
    const { theme, toggleTheme } = useThemeStore();
    const navigate = useNavigate();
    const location = useLocation();

    const [searchQuery, setSearchQuery] = useState('');
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
                setIsProfileOpen(false);
            }
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setIsSearchOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
            setIsSearchOpen(false);
        }
    };

    return (
        <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${isScrolled ? 'py-2' : 'py-3'}`}>
            <div className="max-w-[1440px] mx-auto px-4 md:px-6">
                <div
                    className={`relative px-4 md:px-6 h-[60px] md:h-[68px] rounded-2xl flex items-center justify-between transition-all duration-300 ${isScrolled
                            ? 'bg-[var(--navbar-bg)] backdrop-blur-2xl border border-[var(--border)] shadow-lg shadow-black/5'
                            : 'bg-transparent'
                        }`}
                >
                    {/* ── LEFT: Mobile menu + Logo ────────────────────────── */}
                    <div className="flex items-center gap-3">
                        {/* Mobile hamburger */}
                        <button
                            onClick={onMenuClick}
                            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-all"
                            aria-label="Open menu"
                        >
                            <Menu size={20} />
                        </button>

                        <Link to="/" className="flex items-center gap-2.5 shrink-0">
                            <Logo size={32} showText />
                        </Link>
                    </div>

                    {/* ── CENTER: Desktop Nav Links + Search ─────────────── */}
                    <div className="hidden lg:flex items-center gap-1 ml-6">
                        {NAV_LINKS.map(({ label, path }) => {
                            const active = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
                            return (
                                <Link
                                    key={path}
                                    to={path}
                                    className={`relative px-4 py-2 rounded-xl text-[13px] font-semibold transition-all ${active
                                            ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
                                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                                        }`}
                                >
                                    {label}
                                    {active && (
                                        <motion.span
                                            layoutId="nav-active-dot"
                                            className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--accent)]"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Search (desktop expandable) */}
                    <div ref={searchRef} className="hidden lg:flex flex-1 max-w-sm mx-4">
                        <form onSubmit={handleSearch} className="w-full relative">
                            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search products..."
                                className="w-full h-10 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl pl-10 pr-4 text-[13px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:bg-[var(--bg-surface)] focus:ring-2 focus:ring-[var(--accent)]/10 transition-all"
                            />
                        </form>
                    </div>

                    {/* ── RIGHT: Action Controls ──────────────────────────── */}
                    <div className="flex items-center gap-1 md:gap-2">

                        {/* Mobile search */}
                        <button
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-all"
                        >
                            <Search size={18} />
                        </button>

                        {/* Theme toggle */}
                        <button
                            onClick={toggleTheme}
                            className="w-9 h-9 flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-all"
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                        </button>

                        {/* Wishlist (authenticated) */}
                        {isAuthenticated && (
                            <Link
                                to="/wishlist"
                                className="hidden sm:flex w-9 h-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
                                aria-label="Wishlist"
                            >
                                <Heart size={18} />
                            </Link>
                        )}

                        {/* Cart */}
                        {isAuthenticated && (
                            <button
                                onClick={toggleCart}
                                className="relative w-9 h-9 flex items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-md hover:scale-105 active:scale-95 transition-all"
                                aria-label="Cart"
                            >
                                <ShoppingCart size={17} />
                                {count > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center bg-rose-500 text-white font-black rounded-full text-[9px] border-2 border-[var(--bg-surface)] animate-bounce">
                                        {count}
                                    </span>
                                )}
                            </button>
                        )}

                        <div className="w-px h-6 bg-[var(--border)] mx-1 hidden sm:block" />

                        {/* Profile / Auth */}
                        {isAuthenticated ? (
                            <div className="relative" ref={profileRef}>
                                <button
                                    onClick={() => setIsProfileOpen(v => !v)}
                                    className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-2xl hover:bg-[var(--bg-hover)] transition-all group"
                                >
                                    <div className="w-8 h-8 rounded-xl bg-[var(--accent)] flex items-center justify-center overflow-hidden border-2 border-[var(--border)] shadow-sm">
                                        <img
                                            src={formatMediaUrl(user?.avatar || null) || getAvatarFallback(user?.full_name || null)}
                                            className="w-full h-full object-cover"
                                            alt={user?.first_name || 'User'}
                                        />
                                    </div>
                                    <span className="hidden md:block text-[12px] font-bold text-[var(--text-primary)]">{user?.first_name}</span>
                                    <ChevronDown size={13} className={`hidden md:block text-[var(--text-muted)] transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                                </button>

                                <AnimatePresence>
                                    {isProfileOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute top-[calc(100%+8px)] right-0 w-60 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border)] shadow-xl shadow-black/10 p-2 z-50"
                                        >
                                            {/* Identity header */}
                                            <div className="px-3 py-3 mb-1 bg-[var(--bg-secondary)] rounded-xl">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-0.5">Signed in as</p>
                                                <p className="text-[13px] font-bold text-[var(--text-primary)] truncate">{user?.email}</p>
                                            </div>

                                            <div className="space-y-0.5 mb-1">
                                                <DropItem icon={User} label="My Profile" to="/profile" onClose={() => setIsProfileOpen(false)} />
                                                <DropItem icon={Package} label="My Orders" to="/track-order" onClose={() => setIsProfileOpen(false)} />
                                                <DropItem icon={Heart} label="Wishlist" to="/wishlist" onClose={() => setIsProfileOpen(false)} />
                                                {(user?.role === 'admin' || user?.role === 'staff') && (
                                                    <DropItem icon={LayoutDashboard} label="Admin Panel" to="/admin" onClose={() => setIsProfileOpen(false)} accent />
                                                )}
                                            </div>

                                            <div className="h-px bg-[var(--border)] mx-1 mb-1" />

                                            <button
                                                onClick={() => { logout(); setIsProfileOpen(false); }}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[12px] font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
                                            >
                                                <LogOut size={15} /> Sign Out
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    to="/login"
                                    className="hidden sm:block px-4 py-2 rounded-xl text-[12px] font-bold text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-all"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-[12px] font-bold shadow-md hover:bg-[var(--accent-hover)] hover:scale-105 active:scale-95 transition-all"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile search bar (expands below navbar) */}
                <AnimatePresence>
                    {isSearchOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <form onSubmit={handleSearch} className="px-2 pb-2 pt-1">
                                <div className="relative">
                                    <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                                    <input
                                        autoFocus
                                        type="text"
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        placeholder="Search products..."
                                        className="w-full h-11 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl pl-10 pr-4 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-all shadow-sm"
                                    />
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </nav>
    );
};

function DropItem({ icon: Icon, label, to, onClose, accent = false }: {
    icon: any; label: string; to: string; onClose: () => void; accent?: boolean;
}) {
    return (
        <Link
            to={to}
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[12px] font-semibold transition-all ${accent
                    ? 'text-[var(--accent)] bg-[var(--accent-soft)] hover:bg-[var(--accent)] hover:text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
        >
            <Icon size={15} />
            {label}
        </Link>
    );
}
