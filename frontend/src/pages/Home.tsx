import { Hero } from '../components/common/Hero';
import { motion } from 'framer-motion';
import {
    Smartphone, Laptop, Cpu, Headset, Watch,
    ChevronRight, Tablet, Monitor, MousePointer2,
    ArrowRight, Zap, ShieldCheck, RefreshCcw, Tag
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { productsAPI } from '../services/api';
import { Link } from 'react-router-dom';
import { TrendingProducts } from '../components/product/TrendingProducts';
import { ProductCard } from '../components/product/ProductCard';

/* ── Flash deals countdown component ──────────────────────── */
const FlashCountdown = () => {
    const [time, setTime] = useState({ h: 5, m: 47, s: 32 });
    useEffect(() => {
        const t = setInterval(() => {
            setTime(prev => {
                let { h, m, s } = prev;
                s--;
                if (s < 0) { s = 59; m--; }
                if (m < 0) { m = 59; h--; }
                if (h < 0) { h = 23; m = 59; s = 59; }
                return { h, m, s };
            });
        }, 1000);
        return () => clearInterval(t);
    }, []);

    const pad = (n: number) => String(n).padStart(2, '0');

    return (
        <div className="countdown-box">
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff', marginRight: '4px' }}>Ends in:</span>
            {[{ v: time.h, l: 'H' }, { v: time.m, l: 'M' }, { v: time.s, l: 'S' }].map(({ v, l }, i) => (
                <span key={l} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {i > 0 && <span className="countdown-sep" style={{ color: '#fff', opacity: 0.5 }}>:</span>}
                    <span className="countdown-unit">
                        <span className="countdown-num">{pad(v)}</span>
                        <span className="countdown-label" style={{ color: 'rgba(255,255,255,0.7)' }}>{l}</span>
                    </span>
                </span>
            ))}
        </div>
    );
};

export const Home = () => {
    const [categories, setCategories] = useState<any[]>([]);
    const [newProducts, setNewProducts] = useState<any[]>([]);
    const [loadingCats, setLoadingCats] = useState(true);
    const [loadingProducts, setLoadingProducts] = useState(true);

    useEffect(() => {
        productsAPI.categories()
            .then(({ data }) => {
                const fetched = Array.isArray(data) ? data : (data.results || []);
                setCategories(fetched.slice(0, 8));
            })
            .catch(console.error)
            .finally(() => setLoadingCats(false));

        productsAPI.list({ ordering: '-created_at', page_size: 8 })
            .then(({ data }) => {
                const fetched = data.results || data || [];
                setNewProducts(fetched.slice(0, 8));
            })
            .catch(console.error)
            .finally(() => setLoadingProducts(false));
    }, []);

    const getIcon = (name: string) => {
        const n = name.toLowerCase();
        if (n.includes('phone') || n.includes('mobile')) return Smartphone;
        if (n.includes('laptop') || n.includes('computer')) return Laptop;
        if (n.includes('watch') || n.includes('wear')) return Watch;
        if (n.includes('audio') || n.includes('sound') || n.includes('headphone')) return Headset;
        if (n.includes('tablet') || n.includes('ipad')) return Tablet;
        if (n.includes('monitor') || n.includes('screen')) return Monitor;
        if (n.includes('accessory') || n.includes('peripher')) return MousePointer2;
        return Cpu;
    };

    return (
        <div style={{ background: 'var(--bg-secondary)' }}>

            {/* ════════════════════════════════════════════
                HERO SECTION
            ════════════════════════════════════════════ */}
            <Hero />

            {/* ════════════════════════════════════════════
                SHOP BY CATEGORY
            ════════════════════════════════════════════ */}
            <section style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '32px 20px 0' }}>

                {/* Section title */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div className="section-title" style={{ margin: 0 }}>
                        <h2>Shop by Category</h2>
                    </div>
                    <Link
                        to="/categories"
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            fontSize: '13px', fontWeight: 600, color: 'var(--accent)',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                        onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
                    >
                        View All <ChevronRight size={14} />
                    </Link>
                </div>

                {loadingCats ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '12px' }}>
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="skeleton" style={{ height: '100px', borderRadius: 'var(--radius-lg)' }} />
                        ))}
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                        gap: '12px',
                    }}>
                        {categories.map((cat, i) => {
                            const Icon = getIcon(cat.name);
                            return (
                                <motion.div
                                    key={cat.id}
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <Link
                                        to={`/shop?category=${cat.slug}`}
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: '10px',
                                            padding: '20px 12px',
                                            background: 'var(--bg-surface)',
                                            border: '1.5px solid var(--border)',
                                            borderRadius: 'var(--radius-lg)',
                                            textAlign: 'center',
                                            transition: 'all 0.15s',
                                            cursor: 'pointer',
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.borderColor = 'var(--accent)';
                                            e.currentTarget.style.background = 'var(--accent-light)';
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.borderColor = 'var(--border)';
                                            e.currentTarget.style.background = 'var(--bg-surface)';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={{
                                            width: '44px', height: '44px',
                                            borderRadius: 'var(--radius-md)',
                                            background: 'var(--accent-soft)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: 'var(--accent)',
                                        }}>
                                            {cat.image
                                                ? <img src={cat.image} alt={cat.name} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                                                : <Icon size={22} />
                                            }
                                        </div>
                                        <p style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
                                            {cat.name}
                                        </p>
                                        {cat.product_count != null && (
                                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{cat.product_count} items</span>
                                        )}
                                    </Link>
                                </motion.div>
                            );
                        })}

                        {/* Fallback: generic categories if API returns nothing */}
                        {categories.length === 0 && !loadingCats && (
                            [
                                { icon: Smartphone,  label: 'Phones',       path: '/shop?category=phones' },
                                { icon: Laptop,      label: 'Laptops',      path: '/shop?category=laptops' },
                                { icon: Headset,     label: 'Audio',        path: '/shop?category=audio' },
                                { icon: Monitor,     label: 'Monitors',     path: '/shop?category=monitors' },
                                { icon: Tablet,      label: 'Tablets',      path: '/shop?category=tablets' },
                                { icon: Watch,       label: 'Wearables',    path: '/shop?category=wearables' },
                                { icon: MousePointer2, label: 'Accessories', path: '/shop?category=accessories' },
                                { icon: Cpu,         label: 'Components',   path: '/shop?category=components' },
                            ].map(({ icon: Icon, label, path }) => (
                                <Link
                                    key={label}
                                    to={path}
                                    style={{
                                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
                                        padding: '20px 12px', background: 'var(--bg-surface)',
                                        border: '1.5px solid var(--border)', borderRadius: 'var(--radius-lg)',
                                        textAlign: 'center', transition: 'all 0.15s',
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-light)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-surface)'; }}
                                >
                                    <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-md)', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                                        <Icon size={22} />
                                    </div>
                                    <p style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</p>
                                </Link>
                            ))
                        )}
                    </div>
                )}
            </section>

            {/* ════════════════════════════════════════════
                FLASH DEALS
            ════════════════════════════════════════════ */}
            <section style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '32px 20px 0' }}>
                <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                    {/* Header */}
                    <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        background: 'var(--accent)', padding: '14px 20px', flexWrap: 'wrap', gap: '12px',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Zap size={20} style={{ color: '#fff' }} />
                            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: 0 }}>Flash Deals</h3>
                        </div>
                        <FlashCountdown />
                        <Link
                            to="/deals"
                            style={{
                                fontSize: '12.5px', fontWeight: 700, color: 'rgba(255,255,255,0.9)',
                                background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-md)',
                                padding: '6px 14px', border: '1px solid rgba(255,255,255,0.3)',
                                display: 'flex', alignItems: 'center', gap: '5px',
                            }}
                        >
                            View All Deals <ArrowRight size={13} />
                        </Link>
                    </div>
                    {/* Product grid */}
                    <TrendingProducts />
                </div>
            </section>

            {/* ════════════════════════════════════════════
                NEW ARRIVALS
            ════════════════════════════════════════════ */}
            <section style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '32px 20px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div className="section-title" style={{ margin: 0 }}>
                        <h2>New Arrivals</h2>
                    </div>
                    <Link
                        to="/shop"
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--accent)' }}
                    >
                        Shop All <ChevronRight size={14} />
                    </Link>
                </div>

                {loadingProducts ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="skeleton" style={{ height: '280px', borderRadius: 'var(--radius-lg)' }} />
                        ))}
                    </div>
                ) : newProducts.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                        {newProducts.map((product, i) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.06, duration: 0.4 }}
                                viewport={{ once: true }}
                            >
                                <ProductCard product={product} />
                            </motion.div>
                        ))}
                    </div>
                ) : null}
            </section>

            {/* ════════════════════════════════════════════
                FEATURES STRIP
            ════════════════════════════════════════════ */}
            <section style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '32px 20px' }}>
                <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px',
                }}
                    className="features-strip"
                >
                    {[
                        {
                            icon: ShieldCheck,
                            title: 'Shop with Confidence',
                            desc: 'All products are 100% authentic and fully guaranteed. We source directly from verified suppliers.',
                            bg: '#EFF6FF', color: '#2563EB',
                        },
                        {
                            icon: RefreshCcw,
                            title: 'Hassle-Free Returns',
                            desc: '30-day return policy with no questions asked. Your satisfaction is our top priority.',
                            bg: '#F0FDF4', color: '#16A34A',
                        },
                        {
                            icon: Tag,
                            title: 'Best Price Guarantee',
                            desc: 'We pride ourselves on competitive pricing. Found it cheaper? We\'ll match the price.',
                            bg: '#FFF7ED', color: '#EA580C',
                        },
                    ].map(({ icon: Icon, title, desc, bg, color }) => (
                        <div
                            key={title}
                            style={{
                                background: 'var(--bg-surface)',
                                border: '1.5px solid var(--border)',
                                borderRadius: 'var(--radius-lg)',
                                padding: '24px',
                                display: 'flex', gap: '16px',
                            }}
                        >
                            <div style={{
                                width: '48px', height: '48px', flexShrink: 0,
                                borderRadius: 'var(--radius-md)',
                                background: bg, color: color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Icon size={22} />
                            </div>
                            <div>
                                <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>{title}</h4>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ════════════════════════════════════════════
                CTA BANNER
            ════════════════════════════════════════════ */}
            <section style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '0 20px 40px' }}>
                <div style={{
                    background: 'linear-gradient(135deg,#F97316 0%,#EA580C 100%)',
                    borderRadius: 'var(--radius-xl)',
                    padding: '40px 48px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    gap: '24px', flexWrap: 'wrap',
                    boxShadow: 'var(--shadow-orange)',
                }}>
                    <div>
                        <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#fff', marginBottom: '8px', lineHeight: 1.25 }}>
                            Ready to upgrade your setup?
                        </h2>
                        <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.85)', margin: 0, maxWidth: '500px' }}>
                            Join thousands of happy customers. Explore our full catalog and find the perfect tech for your needs.
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', flexShrink: 0, flexWrap: 'wrap' }}>
                        <Link
                            to="/shop"
                            style={{
                                padding: '12px 28px',
                                background: '#fff',
                                color: 'var(--accent)',
                                fontWeight: 700, fontSize: '14px',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex', alignItems: 'center', gap: '8px',
                                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                                transition: 'transform 0.15s',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.03)')}
                            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                        >
                            Explore Products <ArrowRight size={16} />
                        </Link>
                        <Link
                            to="/register"
                            style={{
                                padding: '12px 28px',
                                background: 'rgba(255,255,255,0.15)',
                                color: '#fff',
                                fontWeight: 600, fontSize: '14px',
                                borderRadius: 'var(--radius-md)',
                                border: '1.5px solid rgba(255,255,255,0.3)',
                                display: 'flex', alignItems: 'center', gap: '8px',
                                transition: 'background 0.15s',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.25)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
                        >
                            Create Free Account
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};
