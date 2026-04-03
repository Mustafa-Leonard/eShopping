import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Star, ShoppingCart, ShieldCheck, Truck,
    Minus, Plus, Loader2, Heart,
    Share2, GitCompare,
    RefreshCcw, Shield
} from 'lucide-react';
import { productsAPI, wishlistAPI } from '../services/api';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useCompareStore } from '../store/compareStore';
import { toast } from 'react-hot-toast';
import { formatMediaUrl } from '../utils/media';

export const ProductDetail = () => {
    const { slug } = useParams();
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');
    const [isWishlisted, setIsWishlisted] = useState(false);
    const addItem = useCartStore(state => state.addItem);
    const { isAuthenticated } = useAuthStore();
    const { addItem: addCompare, removeItem: removeCompare, isInCompare } = useCompareStore();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProduct = async () => {
            if (!slug) { setLoading(false); return; }
            try {
                setLoading(true);
                const { data } = await productsAPI.detail(slug);
                setProduct(data);
                // Check if wishlisted if we had a proper API for that, for now local state
            } catch (error) {
                toast.error('Failed to load product details.');
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [slug]);

    const handleAddToCart = () => {
        if (!product) return;
        if (!isAuthenticated) {
            toast.error('Please log in to add items to your cart.');
            navigate('/login?redirect=' + window.location.pathname);
            return;
        }
        addItem({
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: Number(product.price),
            primary_image: product.primary_image || (product.images?.[0]?.image) || null,
            category_name: product.category?.name || 'Uncategorized'
        }, quantity);
        toast.success(`Product added to your cart.`);
    };

    const handleBuyNow = () => {
        if (!product) return;
        if (!isAuthenticated) {
            toast.error('Please log in to checkout.');
            navigate('/login?redirect=' + window.location.pathname);
            return;
        }
        addItem({
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: Number(product.price),
            primary_image: product.primary_image || (product.images?.[0]?.image) || null,
            category_name: product.category?.name || 'Uncategorized'
        }, quantity);
        navigate('/checkout');
    };

    const toggleWishlist = async () => {
        if (!product) return;
        if (!isAuthenticated) { toast.error('Sign in to save items.'); return; }
        try {
            await wishlistAPI.toggle(product.id);
            setIsWishlisted(!isWishlisted);
            toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
        } catch {
            toast.error('Failed to update wishlist.');
        }
    };

    const isComparing = product ? isInCompare(product.id) : false;

    const handleToggleCompare = () => {
        if (!product) return;
        try {
            if (isComparing) {
                removeCompare(product.id);
                toast.success('Removed from comparison list.');
            } else {
                addCompare(product);
                toast.success('Added to comparison list!');
            }
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    if (loading) {
        return (
            <div style={{ height: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 size={40} className="spinner" style={{ color: 'var(--accent)' }} />
                <p style={{ marginTop: '16px', fontWeight: 600, color: 'var(--text-muted)' }}>Loading product details...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div style={{ padding: '80px 20px', textAlign: 'center' }}>
                <h2 style={{ fontSize: '30px', fontWeight: 800, marginBottom: '16px' }}>Product Not Found</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>The item you are looking for might have been removed or is currently unavailable.</p>
                <Link to="/shop" className="btn-primary" style={{ padding: '12px 32px' }}>Back to Catalog</Link>
            </div>
        );
    }

    const allImages = product.images?.length > 0
        ? product.images.map((img: any) => formatMediaUrl(img.image))
        : [formatMediaUrl(product.primary_image) || 'https://via.placeholder.com/600'];

    return (
        <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh' }}>
            
            {/* ── Breadcrumbs ────────────────────────────────────── */}
            <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '24px 20px 0' }}>
                <div className="breadcrumb">
                    <Link to="/">Home</Link>
                    <span className="breadcrumb-sep">/</span>
                    <Link to="/shop">Shop</Link>
                    <span className="breadcrumb-sep">/</span>
                    <Link to={`/shop?category=${product.category_slug}`}>{product.category_name}</Link>
                    <span className="breadcrumb-sep">/</span>
                    <span className="breadcrumb-active">{product.name}</span>
                </div>
            </div>

            {/* ── Main Product Section ───────────────────────────── */}
            <div style={{
                maxWidth: 'var(--content-max)',
                margin: '0 auto',
                padding: '24px 20px 48px',
                display: 'grid',
                gridTemplateColumns: '1fr 420px',
                gap: '32px',
            }}
                className="product-detail-grid"
            >
                {/* ── Left Column: Media & Info ──────────────────── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                    
                    {/* Visual Stack */}
                    <div style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-xl)',
                        padding: '24px',
                        display: 'grid',
                        gridTemplateColumns: '80px 1fr',
                        gap: '24px',
                    }}>
                        {/* Thumbnails */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {allImages.map((img: string, i: number) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedImage(i)}
                                    style={{
                                        width: '80px', height: '80px',
                                        borderRadius: 'var(--radius-md)',
                                        overflow: 'hidden',
                                        border: '2px solid',
                                        borderColor: selectedImage === i ? 'var(--accent)' : 'var(--border)',
                                        background: '#fff',
                                        transition: 'border-color 0.15s',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} />
                                </button>
                            ))}
                        </div>

                        {/* Main Image */}
                        <div style={{
                            position: 'relative',
                            background: '#fff',
                            borderRadius: 'var(--radius-lg)',
                            border: '1px solid var(--border)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            minHeight: '480px',
                        }}>
                            <img
                                src={allImages[selectedImage]}
                                alt={product.name}
                                style={{
                                    maxWidth: '100%', maxHeight: '440px',
                                    objectFit: 'contain', padding: '20px'
                                }}
                            />
                            {/* Floating Tools */}
                            <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <button
                                    onClick={toggleWishlist}
                                    className="btn-icon"
                                    style={{ background: '#fff', boxShadow: 'var(--shadow-md)', color: isWishlisted ? 'var(--error)' : 'var(--text-secondary)' }}
                                >
                                    <Heart size={20} fill={isWishlisted ? 'currentColor' : 'none'} />
                                </button>
                                <button
                                    onClick={handleToggleCompare}
                                    className="btn-icon"
                                    style={{ background: '#fff', boxShadow: 'var(--shadow-md)', color: isComparing ? 'var(--accent)' : 'var(--text-secondary)' }}
                                >
                                    <GitCompare size={20} />
                                </button>
                                <button className="btn-icon" style={{ background: '#fff', boxShadow: 'var(--shadow-md)' }}>
                                    <Share2 size={20} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Product Tabs (Description / Specs / Reviews) */}
                    <div style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-xl)',
                        overflow: 'hidden'
                    }}>
                        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
                            {[
                                { id: 'desc', label: 'Description' },
                                { id: 'specs', label: 'Specifications' },
                                { id: 'reviews', label: 'Reviews' },
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    style={{
                                        padding: '16px 24px',
                                        fontSize: '14px', fontWeight: 700,
                                        color: activeTab === tab.id ? 'var(--accent)' : 'var(--text-secondary)',
                                        borderBottom: '2px solid',
                                        borderColor: activeTab === tab.id ? 'var(--accent)' : 'transparent',
                                        transition: 'all 0.15s',
                                        background: activeTab === tab.id ? 'var(--accent-light)' : 'transparent',
                                    }}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                        <div style={{ padding: '32px' }}>
                            <AnimatePresence mode="wait">
                                {activeTab === 'desc' && (
                                    <motion.div
                                        key="desc" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '15px' }}
                                        dangerouslySetInnerHTML={{ __html: product.description }}
                                    />
                                )}
                                {activeTab === 'specs' && (
                                    <motion.div
                                        key="specs" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}
                                    >
                                        {(product.specifications && typeof product.specifications === 'object') ?
                                            Object.entries(product.specifications).map(([key, val]) => (
                                                <div key={key} style={{ padding: '14px 18px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                                                    <p style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', letterSpacing: '0.05em' }}>
                                                        {key.replace(/_/g, ' ')}
                                                    </p>
                                                    <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{val as string}</p>
                                                </div>
                                            )) : (
                                                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Detailed specs not available for this model.</p>
                                            )
                                        }
                                    </motion.div>
                                )}
                                {activeTab === 'reviews' && (
                                    <motion.div
                                        key="reviews" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        style={{ textAlign: 'center', padding: '40px 0' }}
                                    >
                                        <Star size={40} style={{ color: 'var(--border)', margin: '0 auto 16px' }} />
                                        <h4 style={{ fontWeight: 700, marginBottom: '8px' }}>No reviews yet</h4>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Be the first to share your experience with this product!</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                {/* ── Right Column: Configuration & Purchase ────────── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* Main Pricing & Actions Card */}
                    <div style={{
                        background: 'var(--bg-surface)',
                        border: '1.5px solid var(--border)',
                        borderRadius: 'var(--radius-xl)',
                        padding: '32px',
                        position: 'sticky',
                        top: '100px'
                    }}>
                        <p style={{ fontSize: '12px', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '8px' }}>
                            {product.category_name}
                        </p>
                        <h1 style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.25, marginBottom: '16px', color: 'var(--text-primary)' }}>
                            {product.name}
                        </h1>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', color: 'var(--accent)', alignItems: 'center', gap: '4px' }}>
                                <Star size={16} fill="currentColor" />
                                <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>{Number(product.average_rating || 0).toFixed(1)}</span>
                            </div>
                            <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>| {product.review_count || 0} Ratings</span>
                        </div>

                        {/* Price Display */}
                        <div style={{
                            padding: '24px',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-lg)',
                            border: '1px solid var(--border)',
                            marginBottom: '24px',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                                <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>KSh {Number(product.price).toLocaleString()}</span>
                                {product.compare_at_price && (
                                    <span style={{ fontSize: '18px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                                        KSh {Number(product.compare_at_price).toLocaleString()}
                                    </span>
                                )}
                            </div>
                            <p style={{ fontSize: '12.5px', color: 'var(--success)', fontWeight: 700, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <ShieldCheck size={14} /> In Stock & Ready to Deploy
                            </p>
                        </div>

                        {/* Quantity Selector */}
                        <div style={{ display: 'block', marginBottom: '24px' }}>
                            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '10px' }}>Select Quantity:</p>
                            <div style={{
                                display: 'flex', alignItems: 'center',
                                border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)',
                                width: 'fit-content', background: '#fff'
                            }}>
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    style={{ width: '40px', height: '40px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}
                                ><Minus size={18} /></button>
                                <span style={{ width: '40px', textAlign: 'center', fontWeight: 800, fontSize: '16px' }}>{quantity}</span>
                                <button
                                    onClick={() => setQuantity(quantity + 1)}
                                    style={{ width: '40px', height: '40px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}
                                ><Plus size={18} /></button>
                            </div>
                        </div>

                        {/* Order Buttons */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <button
                                onClick={handleAddToCart}
                                className="btn-primary"
                                style={{ height: '54px', fontSize: '15px' }}
                            >
                                <ShoppingCart size={20} /> Add to Cart
                            </button>
                            <button
                                onClick={handleBuyNow}
                                style={{
                                    height: '54px', borderRadius: 'var(--radius-md)',
                                    background: 'var(--bg-secondary)', border: '2px solid var(--accent)',
                                    color: 'var(--accent)', fontWeight: 800, fontSize: '15px',
                                    transition: 'all 0.15s'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-secondary)'; e.currentTarget.style.color = 'var(--accent)'; }}
                            >
                                Buy Now & Checkout
                            </button>
                        </div>

                        {/* Perks Summary */}
                        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {[
                                { icon: Truck, label: 'Standard Delivery', sub: 'Receive within 2-4 business days' },
                                { icon: Shield, label: 'Official Warranty', sub: '2-year local & global coverage' },
                                { icon: RefreshCcw, label: 'Direct Return', sub: '30-day money back guarantee' },
                            ].map(({ icon: Icon, label, sub }) => (
                                <div key={label} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                                        <Icon size={18} />
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1px' }}>{label}</p>
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{sub}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
