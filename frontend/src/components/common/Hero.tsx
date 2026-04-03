import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    ShoppingBag, Shield, Truck,
    Headphones, Globe, ArrowRight
} from 'lucide-react';
import { useState, useEffect } from 'react';

/* ── Slider data ─────────────────────────────────────────── */
const SLIDES = [
    {
        badge: '🔥 Flash Sale — Limited Time',
        headline: 'Premium Tech,\nAt Your Fingertips.',
        sub: 'Discover thousands of top-rated electronics, gadgets, and accessories — curated for the modern lifestyle.',
        cta: 'Shop Now',
        ctaPath: '/shop',
        secondary: 'View Deals',
        secondaryPath: '/deals',
        bg: 'linear-gradient(135deg,#1e3a5f 0%,#0f6a8e 60%,#0a2a4a 100%)',
        accent: '#F97316',
        image: null,
    },
    {
        badge: '⚡ Lightning Deals',
        headline: 'Best Prices\nGuaranteed.',
        sub: 'Save big on laptops, phones, audio gear and more. New deals added every day — shop before they sell out.',
        cta: 'See Deals',
        ctaPath: '/deals',
        secondary: 'All Categories',
        secondaryPath: '/categories',
        bg: 'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)',
        accent: '#F97316',
        image: null,
    },
    {
        badge: '🎁 New Arrivals Weekly',
        headline: 'Explore What\'s\nNew & Trending.',
        sub: 'Stay ahead with the latest product launches from top brands — electronics, wearables, smart home, and more.',
        cta: 'Explore New',
        ctaPath: '/shop',
        secondary: 'Trending Now',
        secondaryPath: '/trending',
        bg: 'linear-gradient(135deg,#1b2838 0%,#2d1b69 60%,#0d1821 100%)',
        accent: '#F97316',
        image: null,
    },
];

const PERKS = [
    { icon: Shield,     label: '100% Authentic',      sub: 'Every product verified' },
    { icon: Truck,      label: 'Fast Delivery',        sub: 'Free over KSh 5,000'   },
    { icon: Headphones, label: '24/7 Support',         sub: 'Expert help anytime'   },
    { icon: Globe,      label: 'Nationwide Reach',     sub: 'We deliver everywhere' },
];

export const Hero = () => {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const t = setInterval(() => setCurrent(p => (p + 1) % SLIDES.length), 5500);
        return () => clearInterval(t);
    }, []);

    const slide = SLIDES[current];

    return (
        <section style={{ background: 'var(--bg-secondary)', width: '100%' }}>

            {/* ════════════════════════════════════════════
                HERO SLIDER
            ════════════════════════════════════════════ */}
            <div style={{
                maxWidth: 'var(--content-max)',
                margin: '0 auto',
                padding: '0 20px 0',
            }}>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: '340px',
                    borderRadius: 'var(--radius-xl)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-md)',
                }}
                    className="hero-container"
                >

                    {/* ── Right: Promo slider ─────────────────────────── */}
                    <div style={{ position: 'relative', overflow: 'hidden', minHeight: '340px' }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={current}
                                initial={{ opacity: 0, x: 40 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -40 }}
                                transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
                                style={{
                                    background: slide.bg,
                                    height: '100%',
                                    minHeight: '340px',
                                    padding: '40px 48px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    gap: '20px',
                                    position: 'relative',
                                    overflow: 'hidden',
                                }}
                            >
                                {/* Decorative orbs */}
                                <div style={{
                                    position: 'absolute', top: '-60px', right: '-60px',
                                    width: '300px', height: '300px',
                                    background: 'rgba(249,115,22,0.12)',
                                    borderRadius: '50%', filter: 'blur(80px)',
                                    pointerEvents: 'none',
                                }} />
                                <div style={{
                                    position: 'absolute', bottom: '-40px', left: '30%',
                                    width: '200px', height: '200px',
                                    background: 'rgba(255,255,255,0.04)',
                                    borderRadius: '50%', filter: 'blur(60px)',
                                    pointerEvents: 'none',
                                }} />

                                {/* Badge */}
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center',
                                    gap: '8px', width: 'fit-content',
                                    background: 'rgba(249,115,22,0.2)',
                                    border: '1px solid rgba(249,115,22,0.35)',
                                    borderRadius: 'var(--radius-full)',
                                    padding: '5px 14px',
                                    fontSize: '12px', fontWeight: 700,
                                    color: '#FDA06B',
                                }}>
                                    {slide.badge}
                                </div>

                                {/* Headline */}
                                <h1 style={{
                                    fontSize: 'clamp(28px, 4vw, 44px)',
                                    fontWeight: 800,
                                    color: '#ffffff',
                                    lineHeight: 1.1,
                                    letterSpacing: '-0.02em',
                                    whiteSpace: 'pre-line',
                                    margin: 0,
                                }}>
                                    {slide.headline}
                                </h1>

                                {/* Sub text */}
                                <p style={{
                                    fontSize: '14px',
                                    color: 'rgba(255,255,255,0.75)',
                                    maxWidth: '440px',
                                    lineHeight: 1.65,
                                    fontWeight: 400,
                                    margin: 0,
                                }}>
                                    {slide.sub}
                                </p>

                                {/* CTAs */}
                                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                    <Link
                                        to={slide.ctaPath}
                                        style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                                            padding: '11px 24px',
                                            background: 'var(--accent)',
                                            color: '#fff',
                                            fontSize: '14px', fontWeight: 700,
                                            borderRadius: 'var(--radius-md)',
                                            border: 'none',
                                            boxShadow: '0 4px 20px rgba(249,115,22,0.4)',
                                            transition: 'all 0.15s',
                                        }}
                                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--accent-hover)')}
                                        onMouseLeave={e => (e.currentTarget.style.background = 'var(--accent)')}
                                    >
                                        <ShoppingBag size={16} />
                                        {slide.cta}
                                    </Link>
                                    <Link
                                        to={slide.secondaryPath}
                                        style={{
                                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                                            padding: '11px 24px',
                                            background: 'rgba(255,255,255,0.1)',
                                            color: '#fff',
                                            fontSize: '14px', fontWeight: 600,
                                            borderRadius: 'var(--radius-md)',
                                            border: '1px solid rgba(255,255,255,0.2)',
                                            transition: 'all 0.15s',
                                        }}
                                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.18)')}
                                        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                                    >
                                        {slide.secondary}
                                        <ArrowRight size={15} />
                                    </Link>
                                </div>

                                {/* Slide dots */}
                                <div style={{ display: 'flex', gap: '6px', position: 'absolute', bottom: '20px', right: '28px' }}>
                                    {SLIDES.map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setCurrent(i)}
                                            style={{
                                                width: i === current ? '22px' : '8px',
                                                height: '8px',
                                                borderRadius: '99px',
                                                background: i === current ? 'var(--accent)' : 'rgba(255,255,255,0.3)',
                                                border: 'none', cursor: 'pointer',
                                                transition: 'all 0.3s',
                                                padding: 0,
                                            }}
                                        />
                                    ))}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* ════════════════════════════════════════════
                PROMO TILES ROW
            ════════════════════════════════════════════ */}
            <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '16px 20px 0' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '12px',
                }}
                    className="promo-tiles-grid"
                >
                    {[
                        {
                            label: 'New Arrivals',
                            sub: 'Fresh tech just landed',
                            path: '/shop',
                            bg: 'linear-gradient(135deg,#f97316 0%,#fb923c 100%)',
                            emoji: '🚀',
                        },
                        {
                            label: 'Best Sellers',
                            sub: 'Most loved products',
                            path: '/trending',
                            bg: 'linear-gradient(135deg,#1d4ed8 0%,#3b82f6 100%)',
                            emoji: '⭐',
                        },
                        {
                            label: 'Daily Deals',
                            sub: 'Up to 70% off today',
                            path: '/deals',
                            bg: 'linear-gradient(135deg,#16a34a 0%,#22c55e 100%)',
                            emoji: '🏷️',
                        },
                    ].map(tile => (
                        <Link
                            key={tile.label}
                            to={tile.path}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '14px',
                                padding: '18px 20px',
                                background: tile.bg,
                                borderRadius: 'var(--radius-lg)',
                                color: '#ffffff',
                                boxShadow: 'var(--shadow-sm)',
                                transition: 'transform 0.2s, box-shadow 0.2s',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                            }}
                        >
                            <span style={{ fontSize: '28px' }}>{tile.emoji}</span>
                            <div>
                                <p style={{ fontSize: '15px', fontWeight: 700, marginBottom: '2px' }}>{tile.label}</p>
                                <p style={{ fontSize: '12px', opacity: 0.85 }}>{tile.sub}</p>
                            </div>
                            <ArrowRight size={18} style={{ marginLeft: 'auto', opacity: 0.9 }} />
                        </Link>
                    ))}
                </div>
            </div>

            {/* ════════════════════════════════════════════
                TRUST BADGES
            ════════════════════════════════════════════ */}
            <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '16px 20px 24px' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                }}
                    className="trust-badges-grid"
                >
                    {PERKS.map(({ icon: Icon, label, sub }, i) => (
                        <div
                            key={label}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '16px 18px',
                                borderRight: i < PERKS.length - 1 ? '1px solid var(--border)' : 'none',
                            }}
                        >
                            <div style={{
                                width: '38px', height: '38px', flexShrink: 0,
                                borderRadius: 'var(--radius-md)',
                                background: 'var(--accent-soft)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--accent)',
                            }}>
                                <Icon size={18} />
                            </div>
                            <div>
                                <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2px' }}>{label}</p>
                                <p style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{sub}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
