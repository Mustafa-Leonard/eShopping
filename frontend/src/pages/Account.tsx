import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
    User, ShoppingBag, MapPin, Lock, Edit3, X,
    CheckCircle2, Package, Trash2, Plus, Eye, LogOut,
    Phone, Mail, RefreshCw,
    Truck, 
    Clock
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { profileAPI, ordersAPI } from '../services/api';
import { toast } from 'react-hot-toast';

type Tab = 'overview' | 'orders' | 'addresses' | 'security';

const STATUS_COLORS: Record<string, { bg: string, text: string, dot: string }> = {
    pending: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
    confirmed: { bg: '#DBEAFE', text: '#1E40AF', dot: '#3B82F6' },
    processing: { bg: '#F3E8FF', text: '#6B21A8', dot: '#A855F7' },
    shipped: { bg: '#CFFAFE', text: '#155E75', dot: '#06B6D4' },
    delivered: { bg: '#DCFCE7', text: '#166534', dot: '#22C55E' },
    cancelled: { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444' },
};

const ORDER_STEPS = [
    { key: 'pending', label: 'Order Placed', icon: Clock },
    { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
    { key: 'processing', label: 'Processing', icon: RefreshCw },
    { key: 'shipped', label: 'Shipped', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: Package },
];

const OrderDetailPanel = ({ order, onClose }: { order: any; onClose: () => void }) => {
    const steps = ORDER_STEPS;
    const currentIdx = steps.findIndex(s => s.key === order.status);
    const status = STATUS_COLORS[order.status] || { bg: 'var(--bg-secondary)', text: 'var(--text-muted)', dot: 'var(--text-light)' };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-surface)' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <p style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Order #{order.id.slice(0,8)}</p>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>Order Details</h2>
                </div>
                <button onClick={onClose} className="btn-icon"><X size={20} /></button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }} className="custom-scrollbar">
                
                <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '24px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Status</span>
                        <div style={{ 
                            background: status.bg, color: status.text, 
                            padding: '4px 12px', borderRadius: 'var(--radius-full)', 
                            fontSize: '11px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' 
                        }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: status.dot }} />
                            {String(order.status).toUpperCase()}
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Date</span>
                        <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 700 }}>{new Date(order.created_at).toLocaleDateString()}</span>
                    </div>
                </div>

                <div style={{ marginBottom: '32px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '20px' }}>Order Progress</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'relative' }}>
                        <div style={{ position: 'absolute', left: '19px', top: '10px', bottom: '10px', width: '2px', background: 'var(--border)' }} />
                        {steps.map((step, i) => {
                            const active = i <= currentIdx;
                            const Icon = step.icon;
                            return (
                                <div key={step.key} style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative', zIndex: 1 }}>
                                    <div style={{ 
                                        width: '40px', height: '40px', borderRadius: '50%', 
                                        background: active ? 'var(--accent)' : 'var(--bg-surface)',
                                        border: '2px solid', borderColor: active ? 'var(--accent)' : 'var(--border)',
                                        color: active ? '#fff' : 'var(--text-light)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        <Icon size={18} />
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '14px', fontWeight: 700, color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}>{step.label}</p>
                                        {i === currentIdx && <p style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 600 }}>Current Status</p>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div style={{ marginBottom: '32px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 800, marginBottom: '16px' }}>Items ({order.items?.length})</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {order.items?.map((item: any) => (
                            <div key={item.id} style={{ display: 'flex', gap: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px' }}>
                                <div style={{ width: '50px', height: '50px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Package size={20} style={{ color: 'var(--text-muted)' }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{item.product_name}</p>
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Qty: {item.quantity} × KSh {Number(item.unit_price).toLocaleString()}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>KSh {Number(item.total_price).toLocaleString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
                        <span>Subtotal</span>
                        <span>KSh {Number(order.total_amount - (order.shipping_cost || 0)).toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
                        <span>Shipping</span>
                        <span>KSh {Number(order.shipping_cost || 0).toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '8px' }}>
                        <span>Total</span>
                        <span style={{ color: 'var(--accent)' }}>KSh {Number(order.total_amount).toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const Account = () => {
    const { user, isAuthenticated, logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [tab, setTab] = useState<Tab>(location.pathname === '/account/orders' ? 'orders' : 'overview');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            const u = user as any;
            setProfileForm({
                first_name: u.first_name || u.full_name?.split(' ')[0] || '',
                last_name: u.last_name || u.full_name?.split(' ').slice(1).join(' ') || '',
                phone: u.phone || '',
            });
        }
    }, [user]);

    const [editingProfile, setEditingProfile] = useState(false);
    const [profileForm, setProfileForm] = useState({ first_name: '', last_name: '', phone: '' });
    const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm_password: '' });
    const [changingPw, setChangingPw] = useState(false);
    
    const [orders, setOrders] = useState<any[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

    const [addresses, setAddresses] = useState<any[]>([]);
    const [addingAddr, setAddingAddr] = useState(false);
    const [editingAddr, setEditingAddr] = useState<any|null>(null);
    const [addrForm, setAddrForm] = useState({
        label: '', street: '', city: '', state: '', country: 'Kenya', postal_code: '', is_default: false
    });

    useEffect(() => {
        if (!isAuthenticated) { navigate('/login'); return; }
        if (location.pathname === '/account/orders') setTab('orders');
    }, [isAuthenticated, location.pathname, navigate]);

    useEffect(() => {
        if (tab === 'orders') fetchOrders();
        if (tab === 'addresses') fetchAddresses();
    }, [tab]);

    const fetchOrders = async () => {
        setOrdersLoading(true);
        try {
            const { data } = await ordersAPI.list();
            setOrders(Array.isArray(data) ? data : (data?.results || []));
        } catch { toast.error('Failed to retrieve orders.'); }
        finally { setOrdersLoading(false); }
    };

    const fetchAddresses = async () => {
        try {
            const { data } = await profileAPI.listAddresses();
            setAddresses(Array.isArray(data) ? data : (data?.results || []));
        } catch { toast.error('Failed to retrieve addresses.'); }
    };

    const saveProfile = async () => {
        setLoading(true);
        try {
            await profileAPI.updateMe(profileForm);
            toast.success('Profile updated.');
            setEditingProfile(false);
        } catch { toast.error('Update failed.'); }
        finally { setLoading(false); }
    };

    const handleChangePassword = async () => {
        if (pwForm.new_password !== pwForm.confirm_password) { toast.error('Passwords mismatch.'); return; }
        setChangingPw(true);
        try {
            await profileAPI.changePassword(pwForm);
            toast.success('Password updated.');
            setPwForm({ old_password: '', new_password: '', confirm_password: '' });
        } catch { toast.error('Update failed.'); }
        finally { setChangingPw(false); }
    };

    const handleSaveAddress = async () => {
        setLoading(true);
        try {
            if (editingAddr) await profileAPI.updateAddress(editingAddr.id, addrForm);
            else await profileAPI.createAddress(addrForm);
            toast.success('Address saved.');
            setAddingAddr(false);
            setEditingAddr(null);
            fetchAddresses();
        } catch { toast.error('Failed to save address.'); }
        finally { setLoading(false); }
    };

    const handleDeleteAddress = async (id: string) => {
        if (!window.confirm('Remove this address?')) return;
        try {
            await profileAPI.deleteAddress(id);
            toast.success('Address removed.');
            fetchAddresses();
        } catch { toast.error('Failed to remove.'); }
    };

    const TABS = [
        { key: 'overview', label: 'My Profile', icon: User },
        { key: 'orders', label: 'Order History', icon: ShoppingBag },
        { key: 'addresses', label: 'Addresses', icon: MapPin },
        { key: 'security', label: 'Security', icon: Lock },
    ];

    const initials = user?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';

    return (
        <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh' }}>
            <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '40px 20px' }}>
                
                <header style={{ marginBottom: '40px' }}>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
                        Member Dashboard
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Manage your account, track orders and secure your profile.</p>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '32px' }} className="member-grid">
                    
                    <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '24px', textAlign: 'center' }}>
                            <div style={{ 
                                width: '80px', height: '80px', borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '24px', fontWeight: 800
                            }}>
                                {initials}
                            </div>
                            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>{user?.full_name}</h3>
                            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>{user?.email}</p>
                            <div style={{ padding: '6px 12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-primary)' }}>
                                {user?.role || 'CUSTOMER'}
                            </div>
                        </div>

                        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {TABS.map(t => (
                                <button
                                    key={t.key}
                                    onClick={() => setTab(t.key as Tab)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', borderRadius: 'var(--radius-lg)',
                                        fontSize: '14px', fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                                        background: tab === t.key ? 'var(--accent)' : 'transparent',
                                        color: tab === t.key ? '#fff' : 'var(--text-secondary)'
                                    }}
                                >
                                    <t.icon size={18} /> {t.label}
                                </button>
                            ))}
                            <div style={{ height: '1px', background: 'var(--border)', margin: '8px 0' }} />
                            <button
                                onClick={() => { logout(); navigate('/'); }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', borderRadius: 'var(--radius-lg)',
                                    fontSize: '14px', fontWeight: 700, border: 'none', cursor: 'pointer', color: 'var(--error)', background: 'transparent'
                                }}
                            >
                                <LogOut size={18} /> Sign Out
                            </button>
                        </div>
                    </aside>

                    <main style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '40px', position: 'relative' }}>
                        
                        <AnimatePresence mode="wait">
                            {tab === 'overview' && (
                                <motion.div key="overview" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                                        <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Profile Information</h2>
                                        <button 
                                            onClick={() => editingProfile ? saveProfile() : setEditingProfile(true)}
                                            className={editingProfile ? 'btn-primary' : 'btn-outline'}
                                            style={{ padding: '8px 24px' }}
                                        >
                                            {loading ? <RefreshCw className="animate-spin" size={16}/> : (editingProfile ? 'Save Profile' : 'Edit Profile')}
                                        </button>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
                                        {[
                                            { label: 'First Name', key: 'first_name', icon: User },
                                            { label: 'Last Name', key: 'last_name', icon: User },
                                            { label: 'Mobile Number', key: 'phone', icon: Phone },
                                            { label: 'Email Address', key: 'email', icon: Mail, readOnly: true },
                                        ].map(field => (
                                            <div key={field.key} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)' }}>{field.label}</label>
                                                <div style={{ position: 'relative' }}>
                                                    <field.icon size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                                                    <input 
                                                        disabled={!editingProfile || field.readOnly}
                                                        value={field.key === 'email' ? user?.email : (profileForm as any)[field.key]}
                                                        onChange={e => setProfileForm({...profileForm, [field.key]: e.target.value})}
                                                        placeholder={`Enter ${field.label.toLowerCase()}...`}
                                                        style={{
                                                            width: '100%', padding: '12px 14px 12px 42px', borderRadius: 'var(--radius-md)',
                                                            border: '1.5px solid var(--border)', background: field.readOnly ? 'var(--bg-secondary)' : 'var(--bg-surface)',
                                                            fontSize: '14px', fontWeight: 600, outline: 'none'
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {tab === 'orders' && (
                                <motion.div key="orders" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '32px' }}>Order History</h2>
                                    {ordersLoading ? (
                                        <div style={{ padding: '60px', textAlign: 'center' }}><RefreshCw className="spinner mx-auto text-accent" size={40}/></div>
                                    ) : orders.length === 0 ? (
                                        <div style={{ textAlign: 'center', padding: '60px', border: '2px dashed var(--border)', borderRadius: 'var(--radius-xl)' }}>
                                            <Package size={48} style={{ color: 'var(--text-light)', margin: '0 auto 16px' }} />
                                            <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>You haven't placed any orders yet.</p>
                                            <Link to="/shop" className="btn-primary" style={{ marginTop: '24px', display: 'inline-flex' }}>Browse Products</Link>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            {orders.map(o => (
                                                <div key={o.id} style={{ 
                                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px', 
                                                    border: '1.5px solid var(--border)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)' 
                                                }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                                                            <ShoppingBag size={20} />
                                                        </div>
                                                        <div>
                                                            <p style={{ fontSize: '14px', fontWeight: 800 }}>Order #{o.order_number}</p>
                                                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Placed on {new Date(o.created_at).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>
                                                    <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '24px' }}>
                                                        <div>
                                                            <p style={{ fontSize: '16px', fontWeight: 800 }}>KSh {Number(o.total_amount).toLocaleString()}</p>
                                                            <div style={{ 
                                                                display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '4px',
                                                                background: STATUS_COLORS[o.status]?.bg || 'var(--bg-secondary)', color: STATUS_COLORS[o.status]?.text || 'var(--text-muted)',
                                                                fontSize: '10px', fontWeight: 800
                                                            }}>
                                                                {String(o.status).toUpperCase()}
                                                            </div>
                                                        </div>
                                                        <button 
                                                            onClick={async () => {
                                                                const {data} = await ordersAPI.detail(o.id);
                                                                setSelectedOrder(data);
                                                            }}
                                                            style={{ 
                                                                width: '40px', height: '40px', borderRadius: '10px', background: 'var(--bg-secondary)', 
                                                                color: 'var(--text-muted)', border: 'none', cursor: 'pointer' 
                                                            }}
                                                        >
                                                            <Eye size={18} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {tab === 'addresses' && (
                                <motion.div key="addresses" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                                        <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Saved Addresses</h2>
                                        <button onClick={() => { setEditingAddr(null); setAddrForm({ label: '', street: '', city: '', state: '', country: 'Kenya', postal_code: '', is_default: false }); setAddingAddr(true); }} className="btn-primary" style={{ padding: '8px 20px' }}>
                                            <Plus size={18} /> Add New
                                        </button>
                                    </div>

                                    {addingAddr && (
                                        <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-xl)', padding: '24px', marginBottom: '32px', border: '1px solid var(--border)' }}>
                                            <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '20px' }}>{editingAddr ? 'Edit Address' : 'New Address Unit'}</h3>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                                                {['label', 'street', 'city', 'state', 'postal_code'].map(f => (
                                                    <input 
                                                        key={f} value={(addrForm as any)[f]} onChange={e => setAddrForm({...addrForm, [f]: e.target.value})}
                                                        placeholder={f.replace('_', ' ').toUpperCase()} className="input-field"
                                                        style={{ background: '#fff', padding: '12px' }}
                                                    />
                                                ))}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 700 }}>
                                                    <input type="checkbox" checked={addrForm.is_default} onChange={e => setAddrForm({...addrForm, is_default: e.target.checked})} />
                                                    Set as Default Delivery Point
                                                </div>
                                            </div>
                                            <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
                                                <button onClick={handleSaveAddress} className="btn-primary" style={{ padding: '10px 32px' }}>{loading ? 'Processing...' : 'Save Address'}</button>
                                                <button onClick={() => setAddingAddr(false)} className="btn-outline">Cancel</button>
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                                        {addresses.map(a => (
                                            <div key={a.id} style={{ 
                                                padding: '24px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-lg)', 
                                                background: a.is_default ? 'var(--accent-light)' : 'var(--bg-surface)',
                                                borderColor: a.is_default ? 'var(--accent)' : 'var(--border)'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                    <h4 style={{ fontSize: '15px', fontWeight: 800 }}>{a.label}</h4>
                                                    {a.is_default && <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--accent)', background: 'rgba(249,115,22,0.1)', padding: '2px 8px', borderRadius: '4px' }}>DEFAULT</span>}
                                                </div>
                                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>{a.street}, {a.city}, {a.state} {a.postal_code}</p>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button onClick={() => { setAddrForm(a); setEditingAddr(a); setAddingAddr(true); }} className="btn-icon" style={{ width: '36px', height: '36px' }}><Edit3 size={15}/></button>
                                                    <button onClick={() => handleDeleteAddress(a.id)} className="btn-icon" style={{ width: '36px', height: '36px', color: 'var(--error)' }}><Trash2 size={15}/></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {tab === 'security' && (
                                <motion.div key="security" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '32px' }}>Security Settings</h2>
                                    <div style={{ maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                        {[
                                            { label: 'Current Password', key: 'old_password' },
                                            { label: 'New Password', key: 'new_password' },
                                            { label: 'Confirm New Password', key: 'confirm_password' },
                                        ].map(f => (
                                            <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)' }}>{f.label}</label>
                                                <input 
                                                    type="password"
                                                    value={(pwForm as any)[f.key]}
                                                    onChange={e => setPwForm({...pwForm, [f.key]: e.target.value})}
                                                    style={{
                                                        width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-md)',
                                                        border: '1.5px solid var(--border)', background: '#fff', fontSize: '14px', fontWeight: 600
                                                    }}
                                                />
                                            </div>
                                        ))}
                                        <button 
                                            onClick={handleChangePassword}
                                            disabled={changingPw || !pwForm.new_password}
                                            className="btn-primary" 
                                            style={{ height: '48px', marginTop: '12px' }}
                                        >
                                            {changingPw ? 'Securing Node...' : 'Update Password Access'}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </main>
                </div>
            </div>

            <AnimatePresence>
                {selectedOrder && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setSelectedOrder(null)}
                            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, backdropFilter: 'blur(4px)' }} 
                        />
                        <motion.div 
                            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            style={{ position: 'fixed', top: 0, right: 0, width: '480px', height: '100vh', zIndex: 2001, boxShadow: '-10px 0 40px rgba(0,0,0,0.1)', background: '#fff' }}
                        >
                            <OrderDetailPanel order={selectedOrder} onClose={() => setSelectedOrder(null)} />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
