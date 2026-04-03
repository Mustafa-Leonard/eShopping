import { motion } from 'framer-motion';
import { Star, ShoppingCart, GitCompare, Heart, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import { useCompareStore } from '../../store/compareStore';
import { wishlistAPI } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-hot-toast';
import { useState } from 'react';
import { formatMediaUrl } from '../../utils/media';

interface ProductCardProps {
    product: {
        id: string;
        name: string;
        slug: string;
        price: number | string;
        compare_at_price?: number | string;
        primary_image: string;
        category_name: string;
        average_rating: number;
        review_count: number;
    }
}

export const ProductCard = ({ product }: ProductCardProps) => {
    const addItem = useCartStore(state => state.addItem);
    const isAuthenticated = useAuthStore(state => state.isAuthenticated);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);

    const price = Number(product.price);
    const oldPrice = product.compare_at_price ? Number(product.compare_at_price) : null;
    const discount = oldPrice && oldPrice > price
        ? Math.round(100 - (price / oldPrice) * 100)
        : null;

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isAuthenticated) {
            toast.error('Please login to add items to cart.');
            return;
        }
        addItem({
            id: product.id, name: product.name, slug: product.slug,
            price, primary_image: product.primary_image, category_name: product.category_name
        });
        setAddedToCart(true);
        toast.success(`Added to cart!`);
        setTimeout(() => setAddedToCart(false), 2000);
    };

    const handleToggleWishlist = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isAuthenticated) { toast.error('Sign in to save products.'); return; }
        try {
            await wishlistAPI.toggle(product.id);
            setIsWishlisted(v => !v);
            toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
        } catch { toast.error('Failed to update wishlist.'); }
    };

    const { addItem: addCompare, removeItem: removeCompare, isInCompare } = useCompareStore();
    const isComparing = isInCompare(product.id);

    const handleToggleCompare = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            if (isComparing) { removeCompare(product.id); toast.success('Removed from comparison.'); }
            else { addCompare(product); toast.success('Added to comparison.'); }
        } catch (err: any) { toast.error(err.message); }
    };

    return (
        <div className="product-card">
            {/* Image Section */}
            <div className="product-card-image">
                <Link to={`/product/${product.slug}`} className="w-full h-full">
                    <img
                        src={formatMediaUrl(product.primary_image) || 'https://images.unsplash.com/photo-1523206489230-c012c4d7ec96?auto=format&fit=crop&q=80&w=400'}
                        alt={product.name}
                        loading="lazy"
                    />
                </Link>

                {/* Badge (Discount) */}
                {discount && (
                    <div className="product-card-badge">-{discount}%</div>
                )}

                {/* Quick actions hover overlay */}
                <div style={{
                    position: 'absolute', top: '10px', right: '10px',
                    display: 'flex', flexDirection: 'column', gap: '8px',
                    opacity: 0, transition: 'opacity 0.2s',
                }} className="group-hover:opacity-100">
                    <button
                        onClick={handleToggleWishlist}
                        style={{
                            width: '32px', height: '32px', borderRadius: 'var(--radius-md)',
                            background: '#fff', border: '1px solid var(--border)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: isWishlisted ? 'var(--error)' : 'var(--text-secondary)',
                            boxShadow: 'var(--shadow-sm)', cursor: 'pointer',
                        }}
                    >
                        <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
                    </button>
                    <button
                        onClick={handleToggleCompare}
                        style={{
                            width: '32px', height: '32px', borderRadius: 'var(--radius-md)',
                            background: '#fff', border: '1px solid var(--border)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: isComparing ? 'var(--accent)' : 'var(--text-secondary)',
                            boxShadow: 'var(--shadow-sm)', cursor: 'pointer',
                        }}
                    >
                        <GitCompare size={16} />
                    </button>
                    <Link
                        to={`/product/${product.slug}`}
                        style={{
                            width: '32px', height: '32px', borderRadius: 'var(--radius-md)',
                            background: '#fff', border: '1px solid var(--border)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'var(--text-secondary)',
                            boxShadow: 'var(--shadow-sm)',
                        }}
                    >
                        <Eye size={16} />
                    </Link>
                </div>
            </div>

            {/* Content Section */}
            <div className="product-card-body">
                <p className="product-card-brand">{product.category_name}</p>
                <Link to={`/product/${product.slug}`}>
                    <h3 className="product-card-name" title={product.name}>{product.name}</h3>
                </Link>

                <div className="product-card-stars">
                    {[...Array(5)].map((_, i) => (
                        <Star
                            key={i}
                            size={12}
                            fill={i < Math.round(Number(product.average_rating || 0)) ? 'currentColor' : 'none'}
                            className={i < Math.round(Number(product.average_rating || 0)) ? '' : 'text-slate-200'}
                        />
                    ))}
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '4px' }}>
                        ({product.review_count})
                    </span>
                </div>

                <div className="flex items-baseline gap-2 mt-auto">
                    <span className="product-card-price">KSh {price.toLocaleString()}</span>
                    {oldPrice && oldPrice > price && (
                        <span className="product-card-price-old">KSh {oldPrice.toLocaleString()}</span>
                    )}
                </div>
            </div>

            {/* Footer Action */}
            <div className="product-card-actions">
                <button
                    onClick={handleAddToCart}
                    className="btn-primary w-full"
                    style={{
                        padding: '8px 12px', fontSize: '12.5px',
                        background: addedToCart ? 'var(--success)' : 'var(--accent)',
                    }}
                >
                    <ShoppingCart size={15} />
                    {addedToCart ? 'Added to Cart' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
};
