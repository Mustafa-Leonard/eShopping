import { useState, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import {
    MapPin, CheckCircle2, ChevronRight, ArrowLeft,
    Lock, Package, Home, Building, Globe, RefreshCw,
    ShoppingBag, Smartphone, Library, ShieldCheck, Info,
    CreditCard
} from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { ordersAPI, profileAPI, extractErrorMessage } from '../services/api';
import { toast } from 'react-hot-toast';
import { formatMediaUrl } from '../utils/media';

const STEPS = ['Shipping Address', 'Payment Method', 'Review Order'];

interface ShippingForm {
    label: string; street: string; city: string;
    state: string; country: string; postal_code: string;
}

const Field = memo(({ label, name, icon: Icon, form, setForm, ...rest }: any) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
        <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <Icon size={18} />
            </div>
            <input
                {...rest}
                value={(form as any)[name]}
                onChange={(e) =>
                    setForm((prev: any) => ({ ...prev, [name]: e.target.value }))
                }
                className="input-field"
                style={{ paddingLeft: '44px', height: '48px' }}
            />
        </div>
    </div>
));

const Step1Shipping = ({
    addresses, selectedAddrId, setSelectedAddrId, form, setForm, onNext
}: {
    addresses: any[];
    selectedAddrId: string | null;
    setSelectedAddrId: (id: string | null) => void;
    form: ShippingForm;
    setForm: React.Dispatch<React.SetStateAction<ShippingForm>>;
    onNext: () => void;
}) => {
    const valid = selectedAddrId || (form.street && form.city && form.country);

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
                <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Where should we send your order?</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Please select a saved address or enter a new one below.</p>
            </div>

            {/* Saved Addresses */}
            {addresses.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {addresses.map((addr) => (
                        <button
                            key={addr.id}
                            onClick={() => {
                                setSelectedAddrId(addr.id);
                                setForm({
                                    label: addr.label, street: addr.street, city: addr.city,
                                    state: addr.state, country: addr.country, postal_code: addr.postal_code
                                });
                            }}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '16px', padding: '20px',
                                borderRadius: 'var(--radius-lg)', border: '2px solid',
                                borderColor: selectedAddrId === addr.id ? 'var(--accent)' : 'var(--border)',
                                background: selectedAddrId === addr.id ? 'var(--accent-light)' : '#fff',
                                textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s'
                            }}
                        >
                            <div style={{ 
                                width: '20px', height: '20px', borderRadius: '50%', border: '2px solid', 
                                borderColor: selectedAddrId === addr.id ? 'var(--accent)' : 'var(--border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff'
                            }}>
                                {selectedAddrId === addr.id && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent)' }} />}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                    <span style={{ fontSize: '14px', fontWeight: 800 }}>{addr.label}</span>
                                    {addr.is_default && <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--accent)', background: 'var(--accent-soft)', padding: '2px 8px', borderRadius: '4px' }}>DEFAULT</span>}
                                </div>
                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>{addr.street}, {addr.city}, {addr.country}</p>
                            </div>
                        </button>
                    ))}
                    
                    <button 
                        onClick={() => { setSelectedAddrId(null); setForm({ label: 'Home', street: '', city: '', state: '', country: 'Kenya', postal_code: '' }); }}
                        style={{ 
                            padding: '14px', border: '1.5px dashed var(--border)', borderRadius: 'var(--radius-lg)',
                            background: selectedAddrId === null ? 'var(--bg-secondary)' : 'transparent', 
                            fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', cursor: 'pointer'
                        }}
                    >
                        + Add a New Delivery Address
                    </button>
                </div>
            )}

            {!selectedAddrId && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div style={{ gridColumn: 'span 2' }}>
                        <Field label="Address Label" name="label" icon={Home} placeholder="e.g. Home, Office" form={form} setForm={setForm} />
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                        <Field label="Street Address" name="street" icon={MapPin} placeholder="Street Name & House No." form={form} setForm={setForm} />
                    </div>
                    <Field label="City" name="city" icon={Building} placeholder="Nairobi" form={form} setForm={setForm} />
                    <Field label="Zip / Postal Code" name="postal_code" icon={Package} placeholder="00100" form={form} setForm={setForm} />
                    <Field label="State / County" name="state" icon={Building} placeholder="Nairobi" form={form} setForm={setForm} />
                    <Field label="Country" name="country" icon={Globe} placeholder="Kenya" form={form} setForm={setForm} />
                </div>
            )}

            <button
                onClick={onNext}
                disabled={!valid}
                className="btn-primary"
                style={{ height: '54px', fontSize: '15px', marginTop: '16px' }}
            >
                Continue to Payment <ChevronRight size={18} />
            </button>
        </motion.div>
    );
};

const Step2Payment = ({
    method, setMethod, phone, setPhone, onNext, onBack
}: {
    method: 'mpesa' | 'bank_transfer';
    setMethod: (m: 'mpesa' | 'bank_transfer') => void;
    phone: string;
    setPhone: (p: string) => void;
    onNext: () => void;
    onBack: () => void;
}) => {
    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
                <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Choose Payment Method</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>All transactions are secure and encrypted.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <button
                    onClick={() => setMethod('mpesa')}
                    style={{
                        padding: '24px', borderRadius: 'var(--radius-xl)', border: '2px solid',
                        borderColor: method === 'mpesa' ? 'var(--accent)' : 'var(--border)',
                        background: method === 'mpesa' ? 'var(--accent-light)' : '#fff',
                        display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start',
                        textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s'
                    }}
                >
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Smartphone size={24} />
                    </div>
                    <div>
                        <p style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>M-Pesa</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Instant Mobile Pay</p>
                    </div>
                </button>

                <button
                    onClick={() => setMethod('bank_transfer')}
                    style={{
                        padding: '24px', borderRadius: 'var(--radius-xl)', border: '2px solid',
                        borderColor: method === 'bank_transfer' ? 'var(--accent)' : 'var(--border)',
                        background: method === 'bank_transfer' ? 'var(--accent-light)' : '#fff',
                        display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start',
                        textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s'
                    }}
                >
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Library size={24} />
                    </div>
                    <div>
                        <p style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>Bank Transfer</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Manual Cash Deposit</p>
                    </div>
                </button>
            </div>

            <AnimatePresence mode="wait">
                {method === 'mpesa' ? (
                    <motion.div key="mpesa" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ padding: '24px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                            <Info size={20} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                                An M-Pesa push prompt will be sent to your phone. Enter your PIN to authorize the payment after clicking "Complete Order".
                            </p>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>M-Pesa Phone Number</label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                                placeholder="07XXXXXXXX"
                                className="input-field"
                                style={{ height: '48px', fontSize: '16px', fontWeight: 700, letterSpacing: '0.1em' }}
                            />
                        </div>
                    </motion.div>
                ) : (
                    <motion.div key="bank" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ padding: '24px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '16px', textTransform: 'uppercase' }}>Account Details</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Bank</span>
                                <span style={{ fontSize: '13px', fontWeight: 700 }}>Equity Bank</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Paybill / Acc Name</span>
                                <span style={{ fontSize: '13px', fontWeight: 700 }}>ESHOPPING LTD</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Account Number</span>
                                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent)' }}>1234 5678 9012</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <button onClick={onBack} style={{ flex: 1, height: '54px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border)', background: 'transparent', fontWeight: 700, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <ArrowLeft size={18} /> Back
                </button>
                <button
                    onClick={onNext}
                    disabled={method === 'mpesa' && phone.length < 10}
                    className="btn-primary"
                    style={{ flex: 2, height: '54px' }}
                >
                    Review Order <ChevronRight size={18} />
                </button>
            </div>
        </motion.div>
    );
};

export const Checkout = () => {
    const navigate = useNavigate();
    const { items, total, clearCart } = useCartStore();
    const { isAuthenticated } = useAuthStore();

    const [step, setStep] = useState(0);
    const [placing, setPlacing] = useState(false);

    // Addresses
    const [addresses, setAddresses] = useState<any[]>([]);
    const [selectedAddrId, setSelectedAddrId] = useState<string | null>(null);
    const [shippingForm, setShippingForm] = useState<ShippingForm>({
        label: 'Home', street: '', city: '', state: '', country: 'Kenya', postal_code: ''
    });

    const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'bank_transfer'>('mpesa');
    const [mpesaPhone, setMpesaPhone] = useState('');

    useEffect(() => {
        if (isAuthenticated) {
            profileAPI.listAddresses().then(({ data }) => {
                const res = Array.isArray(data) ? data : (data?.results || []);
                setAddresses(res);
                const def = res.find((a: any) => a.is_default);
                if (def) {
                    setSelectedAddrId(def.id);
                    setShippingForm({
                        label: def.label, street: def.street, city: def.city,
                        state: def.state, country: def.country, postal_code: def.postal_code
                    });
                }
            }).catch(() => {});
        }
    }, [isAuthenticated]);

    const subtotal = total();
    const shipping = subtotal > 10000 ? 0 : 500;
    const tax = subtotal * 0.16;
    const grandTotal = subtotal + shipping + tax;

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login?redirect=/checkout');
        } else if (items.length === 0) {
            navigate('/shop');
        }
    }, [isAuthenticated, items.length, navigate]);

    if (!isAuthenticated || items.length === 0) return null;

    const placeOrder = async () => {
        setPlacing(true);
        try {
            let addressId = selectedAddrId;
            if (!addressId) {
                const addrRes = await profileAPI.createAddress({ ...shippingForm, is_default: false });
                addressId = addrRes.data.id;
            }
            const payload = {
                shipping_address_id: addressId!,
                items: items.map(i => ({ product_id: String(i.id), quantity: i.quantity })),
                payment_method: paymentMethod,
                notes: paymentMethod === 'mpesa' ? `M-Pesa: ${mpesaPhone}` : 'Bank Deposit',
            };
            const { data: order } = await ordersAPI.create(payload);
            navigate('/order-confirmation', { state: { order } });
        } catch (err: any) {
            const msg = extractErrorMessage(err);
            toast.error(msg);
        } finally { setPlacing(false); }
    };

    return (
        <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh', paddingBottom: '100px' }}>
            {/* Header / Stepper */}
            <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', position: 'sticky', top: 'var(--topbar-height)', zIndex: 100 }}>
                <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                        <Link to="/cart" style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', fontSize: '13px', fontWeight: 700 }}>
                            <ArrowLeft size={16} /> Edit Cart
                        </Link>
                        <h1 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>Secure Checkout</h1>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }} className="checkout-stepper">
                        {STEPS.map((s, i) => (
                            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ 
                                    width: '24px', height: '24px', borderRadius: '50%', 
                                    background: i <= step ? 'var(--accent)' : 'var(--bg-secondary)', 
                                    color: i <= step ? '#fff' : 'var(--text-muted)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 900
                                }}>
                                    {i < step ? <CheckCircle2 size={14} /> : i + 1}
                                </div>
                                <span style={{ fontSize: '12px', fontWeight: 800, color: i === step ? 'var(--text-primary)' : 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s}</span>
                                {i < STEPS.length - 1 && <ChevronRight size={14} style={{ color: 'var(--border)' }} />}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div style={{ maxWidth: 'var(--content-max)', margin: '40px auto 0', padding: '0 20px', display: 'grid', gridTemplateColumns: '1fr 400px', gap: '40px' }} className="checkout-grid">
                {/* Main Content Area */}
                <div style={{ 
                    background: '#fff', border: '1px solid var(--border)', 
                    borderRadius: 'var(--radius-xl)', padding: '48px',
                    boxShadow: 'var(--shadow-sm)'
                }}>
                    <AnimatePresence mode="wait">
                        {step === 0 && <Step1Shipping key="s1" addresses={addresses} selectedAddrId={selectedAddrId} setSelectedAddrId={setSelectedAddrId} form={shippingForm} setForm={setShippingForm} onNext={() => setStep(1)} />}
                        {step === 1 && <Step2Payment key="s2" method={paymentMethod} setMethod={setPaymentMethod} phone={mpesaPhone} setPhone={setMpesaPhone} onNext={() => setStep(2)} onBack={() => setStep(0)} />}
                        {step === 2 && (
                            <motion.div key="s3" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                                <div>
                                    <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>Final Review</h2>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Almost there. Please confirm your order details below.</p>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                    <div style={{ padding: '24px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
                                        <p style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>Delivery Address</p>
                                        <p style={{ fontSize: '14px', fontWeight: 700, margin: 0 }}>{shippingForm.street}, {shippingForm.city}</p>
                                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>{shippingForm.country} ({shippingForm.postal_code})</p>
                                    </div>
                                    <div style={{ padding: '24px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
                                        <p style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>Payment Method</p>
                                        <p style={{ fontSize: '14px', fontWeight: 700, margin: 0 }}>{paymentMethod === 'mpesa' ? 'M-Pesa Mobile Money' : 'Direct Bank Deposit'}</p>
                                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>{paymentMethod === 'mpesa' ? mpesaPhone : 'Ref: Order ID'}</p>
                                    </div>
                                </div>

                                <button
                                    onClick={placeOrder}
                                    disabled={placing}
                                    className="btn-primary"
                                    style={{ height: '60px', fontSize: '16px', marginTop: '16px' }}
                                >
                                    {placing ? <RefreshCw className="animate-spin" /> : <ShieldCheck size={20} />}
                                    {placing ? 'Processing Order...' : 'Confirm Order & Pay'}
                                </button>
                                
                                <button onClick={() => setStep(1)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
                                    Go Back & Edit Payment
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Order Summary Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ 
                        background: '#fff', border: '1.5px solid var(--border)', 
                        borderRadius: 'var(--radius-xl)', padding: '32px',
                        position: 'sticky', top: '160px'
                    }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '24px' }}>Your Items <span style={{ color: 'var(--text-muted)' }}>({items.length})</span></h3>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '300px', overflowY: 'auto', paddingRight: '12px' }} className="custom-scrollbar">
                            {items.map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: '16px' }}>
                                    <div style={{ width: '64px', height: '64px', borderRadius: '12px', background: '#fff', border: '1px solid var(--border)', flexShrink: 0, padding: '4px' }}>
                                        <img src={formatMediaUrl(item.primary_image)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <h4 style={{ fontSize: '12px', fontWeight: 800, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</h4>
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0' }}>Qty: {item.quantity}</p>
                                        <p style={{ fontSize: '13px', fontWeight: 700, margin: 0 }}>KSh {(item.price * item.quantity).toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                <span>Subtotal</span>
                                <span>KSh {subtotal.toLocaleString()}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                <span>Shipping</span>
                                <span>{shipping === 0 ? 'FREE' : `KSh ${shipping.toLocaleString()}`}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                                <span>VAT (16%)</span>
                                <span>KSh {tax.toLocaleString()}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '12px', paddingTop: '12px', borderTop: '2px solid var(--bg-secondary)' }}>
                                <span style={{ fontSize: '14px', fontWeight: 800 }}>Total</span>
                                <span style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent)' }}>KSh {grandTotal.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div style={{ padding: '20px', borderRadius: 'var(--radius-lg)', background: 'var(--accent-light)', border: '1px solid var(--accent)', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <ShieldCheck size={24} style={{ color: 'var(--accent)' }} />
                        <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Enjoy 100% Secure Checkout with our 256-bit encrypted system.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
