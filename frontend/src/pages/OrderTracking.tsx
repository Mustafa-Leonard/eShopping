import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Truck, Box, CheckCircle2, MapPin, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { ordersAPI } from '../services/api';
import api from '../services/api';

const OrderTracking = () => {
    const [orderNumber, setOrderNumber] = useState('');
    const [trackingData, setTrackingData] = useState<any>(null);
    const [aiReport, setAiReport] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleTrack = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!orderNumber.trim()) return;

        setLoading(true);
        setError('');
        setAiReport('');
        try {
            const { data } = await ordersAPI.list();
            const found = (data.results || data).find((o: any) => o.order_number === orderNumber.trim());

            if (found) {
                setTrackingData(found);
                try {
                    const aiRes = await api.get(`/chatbot/order-intelligence/${found.order_number}/`);
                    setAiReport(aiRes.data.intelligence_report);
                } catch (e) {
                    console.error("AI Summary generation failed");
                }
            } else {
                setError('Order Number not found in our database.');
            }
        } catch (err) {
            setError('Failed to sync with the server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        { key: 'pending', label: 'Order Placed', desc: 'We have received your order' },
        { key: 'confirmed', label: 'Confirmed', desc: 'Payment verified successfully' },
        { key: 'processing', label: 'Processing', desc: 'Items being packed for delivery' },
        { key: 'shipped', label: 'Shipped', desc: 'Order is in transit' },
        { key: 'delivered', label: 'Delivered', desc: 'Order arrived at destination' },
    ];

    const currentIdx = trackingData ? steps.findIndex(s => s.key === trackingData.status) : -1;

    return (
        <div className="min-h-screen pt-24 pb-16 px-4 md:px-8 max-w-[1000px] mx-auto">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight mb-3" style={{ color: 'var(--text-primary)' }}>
                    Track Your <span className="text-[var(--accent)]">Order</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>Enter your order ID below to see the current status of your delivery.</p>
            </div>

            <div
                className="rounded-3xl p-6 md:p-10 mb-10 transition-all"
                style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow-lg)'
                }}
            >
                <form onSubmit={handleTrack} className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} size={20} />
                        <input
                            type="text"
                            value={orderNumber}
                            onChange={(e) => setOrderNumber(e.target.value)}
                            placeholder="ORD-XXXXX"
                            className="input-field pl-14 py-4"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading || !orderNumber}
                        className="btn-primary py-4 px-8 font-semibold flex items-center justify-center gap-2"
                    >
                        {loading ? <RefreshCw className="animate-spin" size={18} /> : <Truck size={18} />}
                        {loading ? 'Searching...' : 'Track Order'}
                    </button>
                </form>
                {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex items-center gap-2 text-red-500 text-sm font-medium">
                        <AlertCircle size={16} /> {error}
                    </motion.div>
                )}
            </div>

            {trackingData && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                >
                    {/* Insights Card */}
                    {aiReport && (
                        <div
                            className="rounded-2xl p-6 relative overflow-hidden"
                            style={{
                                background: 'var(--accent-soft)',
                                border: '1px solid var(--accent-soft)'
                            }}
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center font-bold">
                                    <Sparkles size={16} />
                                </div>
                                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--accent)]">Order AI Summary</h3>
                            </div>
                            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>{aiReport}</p>
                        </div>
                    )}

                    <div
                        className="rounded-3xl p-8 md:p-12 relative overflow-hidden"
                        style={{
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            boxShadow: 'var(--shadow-lg)'
                        }}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 border-b pb-10" style={{ borderColor: 'var(--border)' }}>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--text-secondary)' }}>Status</p>
                                <p className="text-xl font-bold" style={{ color: 'var(--accent)' }}>{trackingData.status_display || trackingData.status}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--text-secondary)' }}>Estimated Delivery</p>
                                <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>2-3 Business Days</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--text-secondary)' }}>Destination City</p>
                                <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{trackingData.shipping_address?.city || 'Default Location'}</p>
                            </div>
                        </div>

                        <div className="relative">
                            {/* Connector Line */}
                            <div className="absolute top-[28px] left-[50px] right-[50px] h-0.5 bg-[var(--border)] md:block hidden" />

                            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                                {steps.map((step, i) => {
                                    const done = i <= currentIdx;
                                    const active = i === currentIdx;
                                    return (
                                        <div key={step.key} className="flex md:flex-col items-center gap-4 text-center group">
                                            <div
                                                className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all duration-500 relative z-10 ${done
                                                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white shadow-lg shadow-blue-500/20'
                                                    : 'bg-[var(--bg-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                                                    } ${active ? 'scale-110' : ''}`}
                                            >
                                                {i === 0 && <CheckCircle2 size={22} />}
                                                {i === 1 && <RefreshCw size={22} className={active ? 'animate-spin' : ''} />}
                                                {i === 2 && <Box size={22} />}
                                                {i === 3 && <Truck size={22} />}
                                                {i === 4 && <MapPin size={22} />}
                                            </div>
                                            <div className="text-left md:text-center">
                                                <p className={`font-bold text-sm ${done ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>{step.label}</p>
                                                <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>{step.desc}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default OrderTracking;
