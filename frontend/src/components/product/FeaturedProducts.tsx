import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { productsAPI } from '../../services/api';
import { ProductCard } from '../product/ProductCard';
import { Loader2, ArrowRight, Sparkles, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FeaturedProducts = () => {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                const { data } = await productsAPI.featured();
                setProducts(data || []);
            } catch (error) {
                console.error('Failed to fetch featured products:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchFeatured();
    }, []);

    if (loading) {
        return (
            <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-32">
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <Loader2 className="animate-spin text-[var(--accent)]" size={32} />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-muted)] animate-pulse">Scanning Premium Nodes…</p>
                </div>
            </section>
        );
    }

    if (products.length === 0) return null;

    return (
        <section className="py-32 bg-[var(--bg-surface)] relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />
            <div className="absolute top-1/2 left-0 w-64 h-64 bg-[var(--accent)] opacity-[0.02] blur-[100px] rounded-full" />

            <div className="max-w-[1400px] mx-auto px-4 md:px-8 relative z-10">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
                    <div className="max-w-xl">
                        <div className="flex items-center gap-2 text-[var(--accent)] mb-4">
                            <Target size={16} />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Curated Deployments</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-[var(--text-primary)] tracking-tighter leading-none mb-6">
                            Featured <br /> Selection
                        </h2>
                        <p className="text-lg text-[var(--text-secondary)] font-medium leading-relaxed">
                            Our primary intelligence identifies these units as the current peak of operational efficiency and hardware design.
                        </p>
                    </div>

                    <Link
                        to="/shop"
                        className="group flex items-center gap-4 px-8 py-4 rounded-2xl border border-[var(--border)] bg-white text-[var(--text-primary)] font-black text-[10px] uppercase tracking-[0.2em] transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                        Explore All Modules
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Grid Deployment */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
                    {products.map((product, i) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1, duration: 0.6 }}
                            viewport={{ once: true }}
                        >
                            <ProductCard product={product} />
                        </motion.div>
                    ))}
                </div>

                {/* Footer Micro-Info */}
                <div className="mt-24 flex items-center justify-center gap-12 border-t border-[var(--border)] pt-16">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">Live Stock Metrics</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Sparkles size={14} className="text-blue-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">Verified Genuine</span>
                    </div>
                </div>
            </div>
        </section>
    );
};
