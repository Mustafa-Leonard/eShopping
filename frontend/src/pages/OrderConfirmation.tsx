import { motion } from 'framer-motion';
import { CheckCircle2, Package, Truck, ArrowRight, ShoppingBag, ShieldCheck, Mail } from 'lucide-react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useEffect } from 'react';

const OrderConfirmation = () => {
    const location = useLocation();
    const order = location.state?.order;
    const clearCart = useCartStore(state => state.clearCart);

    useEffect(() => {
        if (order) {
            clearCart();
        }
    }, [order, clearCart]);

    if (!order) {
        return <Navigate to="/" replace />;
    }

    return (
        <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh', padding: '60px 20px' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                {/* Success Message */}
                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        style={{ 
                            width: '80px', height: '80px', background: 'var(--success-light)', 
                            color: 'var(--success)', borderRadius: 'var(--radius-xl)', 
                            display: 'flex', alignItems: 'center', justifySelf: 'center',
                            justifyContent: 'center', margin: '0 auto 24px',
                            boxShadow: '0 10px 30px var(--success-soft)'
                        }}
                    >
                        <CheckCircle2 size={40} />
                    </motion.div>
                    <h1 style={{ fontSize: '36px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '12px' }}>Order Confirmed!</h1>
                    <p style={{ fontSize: '16px', color: 'var(--text-muted)', fontWeight: 500 }}>
                        Thank you for choosing EShopping. Your order <span style={{ color: 'var(--accent)', fontWeight: 800 }}>#{order.order_number}</span> has been received and is being prepared for deployment.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
                    {/* Order Summary Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{ 
                            background: '#fff', border: '1px solid var(--border)', 
                            borderRadius: 'var(--radius-xl)', padding: '40px',
                            boxShadow: 'var(--shadow-sm)'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
                            <Package style={{ color: 'var(--accent)' }} size={24} />
                            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>Logistics Summary</h2>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            {order.items?.map((item: any) => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div style={{ width: '48px', height: '48px', background: 'var(--bg-secondary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Package size={20} style={{ color: 'var(--text-muted)' }} />
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{item.product_name}</p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Quantity: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>KSh {Number(item.total_price).toLocaleString()}</span>
                                </div>
                            ))}
                        </div>

                        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '2px dashed var(--border)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>
                                <span>Shipping & Handling</span>
                                <span style={{ color: 'var(--text-primary)' }}>KSh {Number(order.shipping_cost).toLocaleString()}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '8px' }}>
                                <span>Total Paid</span>
                                <span style={{ color: 'var(--accent)' }}>KSh {Number(order.total_amount).toLocaleString()}</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Meta Info Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
                        <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '24px', background: '#fff' }}>
                            <p style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.05em' }}>Delivery Destination</p>
                            <p style={{ fontSize: '14px', fontWeight: 700, lineHeight: 1.6, margin: 0, color: 'var(--text-primary)' }}>
                                {order.shipping_name}<br />
                                {order.shipping_street}<br />
                                {order.shipping_city}, {order.shipping_country}
                            </p>
                        </div>
                        <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '24px', background: '#fff' }}>
                            <p style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.05em' }}>Estimated Deployment</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--success)' }}>
                                <Truck size={24} />
                                <div>
                                    <p style={{ fontSize: '15px', fontWeight: 800, margin: 0 }}>2-4 Business Days</p>
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Global Priority Logistics</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Support & Next Steps */}
                    <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '24px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', boxShadow: 'var(--shadow-sm)' }}>
                            <Mail size={24} />
                        </div>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', margin: 0 }}>
                            An order confirmation with digital Receipt ID has been transmitted to your registered email address.
                        </p>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                        <Link to="/account/orders" style={{ flex: 1, textDecoration: 'none' }}>
                            <button className="btn-primary" style={{ width: '100%', height: '56px', fontSize: '15px' }}>
                                Track Order Status <ArrowRight size={20} />
                            </button>
                        </Link>
                        <Link to="/shop" style={{ flex: 1, textDecoration: 'none' }}>
                            <button style={{ 
                                width: '100%', height: '56px', borderRadius: 'var(--radius-md)', 
                                border: '2.5px solid var(--accent)', background: 'transparent', 
                                color: 'var(--accent)', fontWeight: 800, fontSize: '15px', cursor: 'pointer',
                                transition: 'all 0.15s'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent', e.currentTarget.style.color = 'var(--accent)' }}
                            >
                                <ShoppingBag size={20} /> Continue Shopping
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;
