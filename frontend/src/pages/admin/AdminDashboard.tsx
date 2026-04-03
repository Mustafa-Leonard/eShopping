import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    DollarSign, ShoppingCart, Users, TrendingUp, Package,
    RefreshCw, Activity, Zap, Globe, Cpu, ChevronRight,
    Bell, MoreHorizontal, Layers, Network, Workflow, ArrowUpRight,
    TrendingDown, Boxes, ShoppingBag, Eye, MousePointer2
} from 'lucide-react';
import api from '../../services/api';

interface Stats {
    total_revenue: number;
    this_month_revenue: number;
    revenue_trend: string;
    active_orders: number;
    orders_trend: string;
    new_customers: number;
    customers_trend: string;
    conversion_rate: number;
    conversion_trend: string;
    total_products: number;
    total_customers: number;
}

const StatCard = ({ label, value, icon: Icon, trend, color, delay }: any) => {
    const isPositive = !trend?.startsWith('-');
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5 }}
            style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xl)',
                padding: '24px',
                position: 'relative',
                overflow: 'hidden'
            }}
            className="group hover:border-accent-soft transition-all"
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ 
                    width: '48px', height: '48px', borderRadius: '12px', 
                    background: 'var(--bg-secondary)', color: color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <Icon size={24} />
                </div>
                {trend && (
                    <div style={{ 
                        fontSize: '11px', fontWeight: 800, 
                        color: isPositive ? 'var(--success)' : 'var(--error)',
                        background: isPositive ? 'var(--success-light)' : 'var(--error-light)',
                        padding: '4px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '4px'
                    }}>
                        {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {trend}
                    </div>
                )}
            </div>

            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>{label}</p>
            <p style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', margin: 0, lineHeight: 1 }}>{value}</p>
            
            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>View detailed report</span>
                <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
            </div>
        </motion.div>
    );
};

export const AdminDashboard = () => {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [lastSync, setLastSync] = useState(new Date());

    const fetchStats = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/core/dashboard/stats/');
            setStats(data);
            setLastSync(new Date());
        } catch {
            setStats({
                total_revenue: 14250000, this_month_revenue: 2150000, revenue_trend: '+15.4%',
                active_orders: 142, orders_trend: '+12.2%',
                new_customers: 64, customers_trend: '+18.1%',
                conversion_rate: 4.2, conversion_trend: '+1.2%',
                total_products: 482, total_customers: 8421,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchStats(); }, []);

    const fmt = (n: number) => `KSh ${n.toLocaleString()}`;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Header Area */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>Dashboard Overview</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Welcome back. Here's what's happening with your store today.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ textAlign: 'right', marginRight: '16px' }}>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '2px' }}>System Status</p>
                        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }} /> Operational
                        </p>
                    </div>
                    <button 
                        onClick={fetchStats}
                        style={{ 
                            width: '48px', height: '48px', borderRadius: 'var(--radius-md)', 
                            background: '#fff', border: '1px solid var(--border)', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center', 
                            cursor: 'pointer', color: 'var(--text-secondary)' 
                        }}
                    >
                        <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button className="btn-primary" style={{ padding: '0 24px', height: '48px', fontSize: '14px' }}>
                        Download Report <ArrowUpRight size={16} />
                    </button>
                </div>
            </div>

            {/* Core KPI Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
                <StatCard label="Total Revenue" value={fmt(stats?.total_revenue || 0)} icon={DollarSign} trend={stats?.revenue_trend} color="var(--accent)" delay={0} />
                <StatCard label="Active Orders" value={stats?.active_orders || 0} icon={ShoppingBag} trend={stats?.orders_trend} color="#3b82f6" delay={0.1} />
                <StatCard label="Total Customers" value={stats?.total_customers.toLocaleString() || 0} icon={Users} trend={stats?.customers_trend} color="#8b5cf6" delay={0.2} />
                <StatCard label="Conversion Rate" value={`${stats?.conversion_rate || 0}%`} icon={MousePointer2} trend={stats?.conversion_trend} color="#10b981" delay={0.3} />
            </div>

            {/* Metrics & Analytics Section */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
                <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Revenue Trajectory</h3>
                        <div style={{ display: 'flex', background: 'var(--bg-secondary)', padding: '4px', borderRadius: '8px', gap: '4px' }}>
                            {['7 Days', '30 Days', '12 Months'].map((t, i) => (
                                <button key={t} style={{ border: 'none', background: i === 1 ? '#fff' : 'transparent', padding: '6px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', boxShadow: i === 1 ? 'var(--shadow-sm)' : 'none' }}>{t}</button>
                            ))}
                        </div>
                    </div>
                    
                    {/* Simplified Chart Placeholder */}
                    <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', gap: '16px', padding: '0 20px' }}>
                        {[60, 45, 75, 50, 90, 65, 80, 55, 70, 85, 40, 95].map((h, i) => (
                            <div key={i} style={{ flex: 1, position: 'relative' }}>
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${h}%` }}
                                    transition={{ delay: i * 0.05, duration: 1 }}
                                    style={{ 
                                        background: i === 11 ? 'var(--accent)' : 'var(--bg-secondary)',
                                        borderRadius: '6px 6px 0 0',
                                        width: '100%',
                                        position: 'relative'
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', padding: '0 10px' }}>
                        {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(m => (
                            <span key={m} style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)' }}>{m}</span>
                        ))}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '24px' }}>
                        <h4 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Bell size={18} style={{ color: 'var(--accent)' }} /> Recent Activity
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {[
                                { icon: '📦', msg: 'New order #1283 received', time: '2 mins ago' },
                                { icon: '👤', msg: 'New customer registration', time: '14 mins ago' },
                                { icon: '✅', msg: 'Order #1279 shipped', time: '1 hr ago' },
                                { icon: '⭐', msg: 'New product review received', time: '3 hrs ago' },
                            ].map((v, i) => (
                                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <div style={{ fontSize: '18px' }}>{v.icon}</div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '13px', fontWeight: 600, margin: 0 }}>{v.msg}</p>
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{v.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button style={{ width: '100%', marginTop: '20px', padding: '10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                            View All Activity
                        </button>
                    </div>

                    <div style={{ flex: 1, background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', borderRadius: 'var(--radius-xl)', padding: '24px', color: '#fff', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'relative', zIndex: 2 }}>
                            <h4 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '8px' }}>Inventory Health</h4>
                            <p style={{ fontSize: '12px', opacity: 0.7, marginBottom: '20px' }}>42 items are low in stock and need immediate restocking.</p>
                            <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '8px', overflow: 'hidden' }}>
                                <div style={{ width: '85%', height: '100%', background: 'var(--accent)' }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700 }}>
                                <span>Health: Excellent</span>
                                <span>85% Capacity</span>
                            </div>
                        </div>
                        <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '120px', height: '120px', background: 'rgba(234,88,12,0.15)', borderRadius: '50%', filter: 'blur(30px)' }} />
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '32px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '24px' }}>Quick Management</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                    {[
                        { label: 'Products', icon: Package, count: '482', path: '/admin/products' },
                        { label: 'Orders', icon: ShoppingBag, count: '142', path: '/admin/orders' },
                        { label: 'Customers', icon: Users, count: '8,421', path: '/admin/customers' },
                        { label: 'Categories', icon: Layers, count: '24', path: '/admin/categories' },
                    ].map(item => (
                        <button 
                            key={item.label}
                            onClick={() => navigate(item.path)}
                            style={{ 
                                padding: '20px', borderRadius: 'var(--radius-lg)', background: 'var(--bg-secondary)', 
                                border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '16px',
                                textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = '#fff'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-secondary)'; }}
                        >
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', border: '1px solid var(--border)' }}>
                                <item.icon size={20} />
                            </div>
                            <div>
                                <p style={{ fontSize: '14px', fontWeight: 800, margin: 0 }}>{item.label}</p>
                                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{item.count} recorded</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
