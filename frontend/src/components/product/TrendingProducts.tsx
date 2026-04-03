import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { productsAPI } from '../../services/api';
import { ProductCard } from '../product/ProductCard';
import { Loader2, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export const TrendingProducts = () => {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        productsAPI.trending()
            .then(({ data }) => setProducts(data?.slice(0, 8) || []))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div style={{ padding: '24px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="skeleton" style={{ height: '260px', borderRadius: 'var(--radius-lg)' }} />
                ))}
            </div>
        );
    }

    if (products.length === 0) return null;

    return (
        <div>
            <div style={{
                padding: '20px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: '16px',
            }}>
                {products.map((product, i) => (
                    <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.07, duration: 0.35 }}
                        viewport={{ once: true }}
                    >
                        <ProductCard product={product} />
                    </motion.div>
                ))}
            </div>

            <div style={{
                borderTop: '1px solid var(--border)',
                padding: '14px 20px',
                display: 'flex',
                justifyContent: 'center',
            }}>
                <Link
                    to="/trending"
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                        fontSize: '13.5px', fontWeight: 600,
                        color: 'var(--accent)',
                        padding: '9px 20px',
                        border: '1.5px solid var(--accent-border)',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--accent-soft)',
                        transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent-soft)'; e.currentTarget.style.color = 'var(--accent)'; }}
                >
                    View All Trending <TrendingUp size={15} />
                </Link>
            </div>
        </div>
    );
};
