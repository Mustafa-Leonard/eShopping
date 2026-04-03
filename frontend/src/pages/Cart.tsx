import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
    Trash2, Plus, Minus, ArrowLeft, ShoppingCart,
    Tag, ChevronRight, Lock, Truck, RotateCcw, ShieldCheck,
    CreditCard, Package
} from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { formatMediaUrl } from '../utils/media';

export const Cart = () => {
    const { items, removeItem, updateQty, total, clearCart } = useCartStore();
    const { isAuthenticated } = useAuthStore();
    const navigate = useNavigate();

    const subtotal = total();
    const shipping = subtotal > 10000 ? 0 : 500;
    const tax = subtotal * 0.16;
    const grandTotal = subtotal + shipping + tax;
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login?redirect=/cart');
        }
    }, [isAuthenticated, navigate]);

    if (!isAuthenticated) return null;

    if (items.length === 0) {
        return (
            <div style={{ background: 'var(--bg-secondary)', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ textAlign: 'center', maxWidth: '440px' }}
                >
                    <div style={{ 
                        width: '100px', height: '100px', borderRadius: '50%', background: 'var(--bg-surface)', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px',
                        color: 'var(--text-light)', border: '1px solid var(--border)'
                    }}>
                        <ShoppingCart size={48} />
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '16px' }}>Your cart is empty</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: 1.6, marginBottom: '32px' }}>
                        Looks like you haven't added anything to your cart yet. Explore our latest products and find something premium today.
                    </p>
                    <Link to="/shop" className="btn-primary" style={{ padding: '14px 40px', fontSize: '15px' }}>
                        Start Shopping
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh' }}>
            {/* Page Header */}
            <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '40px 20px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <Link to="/shop" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
                            <ArrowLeft size={16} /> Continue Shopping
                        </Link>
                        <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                            Shopping Cart <span style={{ color: 'var(--text-muted)', fontSize: '18px', fontWeight: 500, marginLeft: '12px' }}>({itemCount} items)</span>
                        </h1>
                    </div>
                    <button 
                        onClick={clearCart}
                        style={{ 
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
                            background: 'var(--bg-surface)', border: '1.5px solid var(--border)', 
                            borderRadius: 'var(--radius-md)', color: 'var(--error)', fontSize: '13px', fontWeight: 700, 
                            cursor: 'pointer', transition: 'all 0.15s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--error-light)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-surface)'}
                    >
                        <Trash2 size={16} /> Clear Cart
                    </button>
                </div>
            </div>

            {/* Main Cart Content */}
            <div style={{ 
                maxWidth: 'var(--content-max)', margin: '0 auto', padding: '0 20px 80px',
                display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px'
            }} className="cart-grid">
                
                {/* Items List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <AnimatePresence>
                        {items.map((item, idx) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ delay: idx * 0.05 }}
                                style={{ 
                                    background: 'var(--bg-surface)', border: '1px solid var(--border)', 
                                    borderRadius: 'var(--radius-xl)', padding: '24px', display: 'flex', gap: '24px',
                                    position: 'relative'
                                }}
                            >
                                {/* Product Image */}
                                <Link to={`/product/${item.slug}`} style={{ width: '120px', height: '120px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: '#fff', border: '1px solid var(--border)', flexShrink: 0 }}>
                                    <img src={formatMediaUrl(item.primary_image) || 'https://via.placeholder.com/150'} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '10px' }} />
                                </Link>

                                {/* Product Info */}
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ paddingRight: '40px' }}>
                                            <p style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '4px' }}>{item.category_name}</p>
                                            <Link to={`/product/${item.slug}`} style={{ textDecoration: 'none' }}>
                                                <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', margin: 0, lineHeight: 1.3 }}>{item.name}</h3>
                                            </Link>
                                        </div>
                                        <button 
                                            onClick={() => removeItem(item.id)}
                                            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                                            onMouseEnter={e => e.currentTarget.style.color = 'var(--error)'}
                                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                            {/* Quantity Selector */}
                                            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', background: '#fff' }}>
                                                <button 
                                                    onClick={() => updateQty(item.id, item.quantity - 1)}
                                                    style={{ width: '32px', height: '32px', border: 'none', background: 'transparent', cursor: 'pointer' }}
                                                ><Minus size={14} /></button>
                                                <span style={{ width: '32px', textAlign: 'center', fontWeight: 800, fontSize: '14px' }}>{item.quantity}</span>
                                                <button 
                                                    onClick={() => updateQty(item.id, item.quantity + 1)}
                                                    style={{ width: '32px', height: '32px', border: 'none', background: 'transparent', cursor: 'pointer' }}
                                                ><Plus size={14} /></button>
                                            </div>
                                            
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <p style={{ margin: 0, fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Price</p>
                                                <p style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>KSh {item.price.toLocaleString()}</p>
                                            </div>
                                        </div>

                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ margin: 0, fontSize: '11px', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase' }}>Subtotal</p>
                                            <p style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>KSh {(item.price * item.quantity).toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Summary Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ 
                        background: 'var(--bg-surface)', border: '1.5px solid var(--border)', 
                        borderRadius: 'var(--radius-xl)', padding: '32px', position: 'sticky', top: '100px',
                        boxShadow: 'var(--shadow-sm)'
                    }}>
                        <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '24px' }}>Order Summary</h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                <span>Cart Subtotal ({itemCount} units)</span>
                                <span style={{ color: 'var(--text-primary)' }}>KSh {subtotal.toLocaleString()}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                <span>Shipping Fee</span>
                                <span style={{ color: shipping === 0 ? 'var(--success)' : 'var(--text-primary)' }}>
                                    {shipping === 0 ? 'FREE' : `KSh ${shipping.toLocaleString()}`}
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                <span>VAT (16%)</span>
                                <span style={{ color: 'var(--text-primary)' }}>KSh {tax.toLocaleString()}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
                            <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>Grand Total</span>
                            <span style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent)' }}>KSh {grandTotal.toLocaleString()}</span>
                        </div>

                        <button 
                            onClick={() => navigate('/checkout')}
                            className="btn-primary"
                            style={{ width: '100%', height: '56px', fontSize: '16px', marginBottom: '24px' }}
                        >
                            Checkout Now <ChevronRight size={20} />
                        </button>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                                    <ShieldCheck size={18} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '12px', fontWeight: 700, margin: 0 }}>Secure Checkout</p>
                                    <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: 0 }}>256-bit SSL Data Encryption</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                                    <Truck size={18} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '12px', fontWeight: 700, margin: 0 }}>Free Delivery</p>
                                    <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: 0 }}>On orders above KSh 10,000</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
