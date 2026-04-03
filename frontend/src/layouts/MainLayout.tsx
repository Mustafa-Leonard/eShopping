import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { CustomerSidebar } from '../components/common/CustomerSidebar';
import { CartDrawer } from '../components/cart/CartDrawer';
import { ChatWidget } from '../components/chatbot/ChatWidget';
import { ComparisonOverlay } from '../components/product/ComparisonOverlay';
import { Logo } from '../components/common/Logo';
import { toast } from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { adminAPI, authAPI } from '../services/api';
import { Header } from '../components/common/Header';
import {
    Send, Twitter, Instagram, Facebook,
    Truck, RotateCcw, ShieldCheck, Zap
} from 'lucide-react';

export const MainLayout = () => {
    const { setUser, isAuthenticated } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            authAPI.me().then(({ data }) => setUser(data)).catch(() => {});
        }
    }, [isAuthenticated, setUser]);

    const handleSubscribe = async () => {
        if (!email.trim()) return;
        try {
            await adminAPI.subscribeNewsletter(email.trim());
            toast.success("You're in! Exclusive deals incoming.");
            setEmail('');
        } catch {
            toast.error('Subscription failed. Please try again.');
        }
    };

    return (
        <div className="flex min-h-screen flex-col" style={{ background: 'var(--bg-main)', color: 'var(--text-primary)' }}>

            {/* ── Independent Header Component ─────────────────── */}
            <Header onMenuClick={() => setSidebarOpen(true)} />

            <div style={{ 
                display: 'flex', 
                flex: 1, 
                marginTop: 'calc(var(--topbar-height) + var(--navbar-height))' 
            }}>
                {/* ── LEFT SIDEBAR (Sticky on Desktop) ─────────────── */}
                <CustomerSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                {/* ── MAIN CONTENT AREA ────────────────────────────── */}
                <main style={{ 
                    flex: 1,
                    minWidth: 0,
                    height: 'calc(100vh - (var(--topbar-height) + var(--navbar-height)))',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                }} className="custom-scrollbar">
                    
                    {/* Viewport for routes */}
                    <div style={{ flex: 1 }}>
                        <Outlet />
                    </div>

                    {/* ── Perks Strip ──────────────────────────────── */}
                    <div className="perks-strip">
                        <div className="perks-grid">
                            {[
                                { icon: Truck,      label: 'Free Delivery',  sub: 'On orders over KSh 5,000' },
                                { icon: RotateCcw,  label: 'Easy Returns',   sub: '30-day return policy'     },
                                { icon: ShieldCheck,label: 'Secure Payment', sub: '256-bit SSL encryption'   },
                                { icon: Zap,        label: '24/7 Support',   sub: 'Always here for you'      },
                            ].map(({ icon: Icon, label, sub }) => (
                                <div key={label} className="perk-item">
                                    <div className="perk-icon">
                                        <Icon size={19} />
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{label}</p>
                                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{sub}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Footer ──────────────────────────────────── */}
                    <footer className="footer">
                        <div className="footer-cols">
                            {/* Brand */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <Logo size={28} showText />
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.7, maxWidth: '280px' }}>
                                    Premium electronics & peripherals. Quality hardware and a seamless shopping experience since 2024.
                                </p>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {[Twitter, Facebook, Instagram].map((Icon, i) => (
                                        <a
                                            key={i}
                                            href="#"
                                            style={{
                                                width: '34px', height: '34px',
                                                borderRadius: 'var(--radius-md)',
                                                border: '1.5px solid var(--border)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: 'var(--text-muted)',
                                                transition: 'all 0.15s',
                                            }}
                                            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
                                        >
                                            <Icon size={15} />
                                        </a>
                                    ))}
                                </div>
                            </div>

                            {/* Catalog */}
                            <div>
                                <h4 className="footer-heading">Catalog</h4>
                                {[
                                    { label: 'All Products', path: '/shop'       },
                                    { label: 'New Arrivals', path: '/search'     },
                                    { label: 'Special Offers',path: '/deals'    },
                                    { label: 'Compare',      path: '/compare'    },
                                    { label: 'Categories',   path: '/categories' },
                                ].map(l => (
                                    <Link key={l.label} to={l.path} className="footer-link">{l.label}</Link>
                                ))}
                            </div>

                            {/* Support */}
                            <div>
                                <h4 className="footer-heading">Support</h4>
                                {[
                                    { label: 'Help Center', path: '/faq'     },
                                    { label: 'Contact Us',  path: '/contact' },
                                    { label: 'About Us',    path: '/about'   },
                                    { label: 'Returns',     path: '/returns' },
                                    { label: 'Shipping',    path: '/shipping'},
                                ].map(l => (
                                    <Link key={l.label} to={l.path} className="footer-link">{l.label}</Link>
                                ))}
                            </div>

                            {/* Newsletter */}
                            <div>
                                <h4 className="footer-heading">Newsletter</h4>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: 1.6 }}>
                                    Get updates on new arrivals and exclusive discounts.
                                </p>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <input
                                        type="email"
                                        placeholder="your@email.com"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleSubscribe()}
                                        className="input-field"
                                        style={{ flex: 1 }}
                                    />
                                    <button
                                        onClick={handleSubscribe}
                                        className="btn-primary"
                                        style={{ padding: '0 14px', flexShrink: 0 }}
                                        title="Subscribe"
                                    >
                                        <Send size={15} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="footer-bottom">
                            <p>© 2024 EShopping. All rights reserved.</p>
                            <div style={{ display: 'flex', gap: '20px' }}>
                                {[
                                    { label: 'Privacy', path: '/privacy' },
                                    { label: 'Terms',   path: '/terms'   },
                                    { label: 'Security',path: '/security'},
                                ].map(l => (
                                    <Link
                                        key={l.label}
                                        to={l.path}
                                        style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}
                                        onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
                                        onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                                    >
                                        {l.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </footer>
                </main>
            </div>

            {/* ── Overlays ─────────────────────────────────────── */}
            <CartDrawer />
            <ChatWidget />
            <ComparisonOverlay />
        </div>
    );
};
