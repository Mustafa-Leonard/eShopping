import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingCart, Trash2, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { wishlistAPI } from '../services/api';
import { useCartStore } from '../store/cartStore';
import { toast } from 'react-hot-toast';
import { formatMediaUrl } from '../utils/media';

export const Wishlist = () => {
    const [wishlist, setWishlist] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { addItem } = useCartStore();

    const fetchWishlist = async () => {
        try {
            setLoading(true);
            const { data } = await wishlistAPI.getMe();
            setWishlist(data.items || []);
        } catch (error) {
            toast.error('Failed to load wishlist items.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    const handleRemove = async (productId: string) => {
        try {
            await wishlistAPI.toggle(productId);
            setWishlist(prev => prev.filter(item => item.product.id !== productId));
            toast.success('Asset removed from secure wishlist.');
        } catch (error) {
            toast.error('Failed to remove item.');
        }
    };

    const handleAddToCart = (product: any) => {
        addItem({
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: Number(product.price),
            primary_image: product.primary_image,
            category_name: product.category_name
        });
        toast.success('Added to cart.');
    };

    if (loading) {
        return (
            <div style={{ height: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 size={40} className="animate-spin" style={{ color: 'var(--accent)' }} />
                <p style={{ marginTop: '16px', fontWeight: 600, color: 'var(--text-muted)' }}>Synchronizing wishlisted items...</p>
            </div>
        );
    }

    if (wishlist.length === 0) {
        return (
            <div style={{ background: 'var(--bg-secondary)', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', maxWidth: '440px' }}>
                    <div style={{ 
                        width: '100px', height: '100px', borderRadius: '50%', background: 'var(--bg-surface)', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px',
                        color: 'var(--text-light)', border: '1px solid var(--border)'
                    }}>
                        <Heart size={48} />
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '16px' }}>Your wishlist is empty</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: 1.6, marginBottom: '32px' }}>
                        Curate your personal collection of premium products. Add items you love to your wishlist and save them for later.
                    </p>
                    <Link to="/shop" className="btn-primary" style={{ padding: '14px 40px', fontSize: '15px' }}>
                        Browse Products
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh', padding: '60px 20px' }}>
            <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto' }}>
                <div style={{ marginBottom: '48px' }}>
                    <p style={{ fontSize: '12px', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '8px' }}>Your Collection</p>
                    <h1 style={{ fontSize: '36px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Wishlist <span style={{ color: 'var(--text-muted)', fontSize: '20px', fontWeight: 500, marginLeft: '12px' }}>({wishlist.length} Items Saved)</span></h1>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '32px' }}>
                    <AnimatePresence>
                        {wishlist.map((item) => (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                style={{ 
                                    background: 'var(--bg-surface)', border: '1px solid var(--border)', 
                                    borderRadius: 'var(--radius-xl)', overflow: 'hidden',
                                    display: 'flex', flexDirection: 'column'
                                }}
                                className="group hover:shadow-lg transition-all"
                            >
                                <div style={{ position: 'relative', aspectRatio: '1/1', background: '#fff', borderBottom: '1px solid var(--border)' }}>
                                    <img
                                        src={formatMediaUrl(item.product.primary_image) || 'https://via.placeholder.com/400'}
                                        alt={item.product.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '24px' }}
                                    />
                                    <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
                                        <button
                                            onClick={() => handleRemove(item.product.id)}
                                            style={{ 
                                                width: '36px', height: '36px', borderRadius: '50%', 
                                                background: '#fff', border: '1px solid var(--border)', 
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.15s'
                                            }}
                                            onMouseEnter={e => { e.currentTarget.style.color = 'var(--error)'; e.currentTarget.style.borderColor = 'var(--error)'; }}
                                            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ marginBottom: '20px', flex: 1 }}>
                                        <p style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '4px' }}>{item.product.category_name}</p>
                                        <Link to={`/product/${item.product.slug}`} style={{ textDecoration: 'none' }}>
                                            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', margin: 0, lineHeight: 1.3 }}>{item.product.name}</h3>
                                        </Link>
                                        <p style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '8px' }}>KSh {Number(item.product.price).toLocaleString()}</p>
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <button
                                            onClick={() => handleAddToCart(item.product)}
                                            className="btn-primary"
                                            style={{ flex: 1, height: '48px', fontSize: '14px' }}
                                        >
                                            <ShoppingCart size={18} /> Add to Cart
                                        </button>
                                        <Link to={`/product/${item.product.slug}`} style={{ flex: 0.3 }}>
                                            <button style={{ 
                                                width: '100%', height: '48px', borderRadius: 'var(--radius-md)', 
                                                border: '1.5px solid var(--border)', background: 'transparent',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                cursor: 'pointer', transition: 'all 0.15s'
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <ArrowRight size={18} />
                                            </button>
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};
