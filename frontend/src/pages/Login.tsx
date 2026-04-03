import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-hot-toast';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from '../components/common/Logo';

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const setUser = useAuthStore(state => state.setUser);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/auth/login/', { email, password });
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            setUser(data.user);
            toast.success(`Welcome back, ${data.user.first_name || 'User'}!`);

            if (data.user.role === 'admin' || data.user.role === 'staff' || data.user.role === 'manager') {
                navigate('/admin');
            } else {
                const params = new URLSearchParams(window.location.search);
                const redirect = params.get('redirect') || '/';
                navigate(redirect);
            }
        } catch (error: any) {
            const msg = error.response?.data?.detail || 'Login failed. Please check your credentials.';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-surface)' }}>
            {/* Left Side: Illustration/Brand */}
            <div style={{
                flex: 1,
                background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                color: '#fff',
                padding: '60px',
                display: 'none',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden'
            }} className="lg:flex">
                <div style={{ position: 'relative', zIndex: 2 }}>
                    <Logo size={40} showText={true} className="mb-12" />
                    <h1 style={{ fontSize: '48px', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px' }}>
                        The Future of <br />
                        <span style={{ color: 'var(--accent)' }}>Digital Shopping</span>
                    </h1>
                    <p style={{ fontSize: '18px', opacity: 0.7, maxWidth: '440px', lineHeight: 1.6 }}>
                        Log in to your account to access your personalized dashboard, manage orders, and unlock exclusive premium deals.
                    </p>
                </div>
                
                {/* Decorative circles */}
                <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(234,88,12,0.1)', filter: 'blur(80px)' }} />
                <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', filter: 'blur(80px)' }} />
            </div>

            {/* Right Side: Form */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    style={{ width: '100%', maxWidth: '400px' }}
                >
                    <div className="lg:hidden mb-8">
                        <Logo size={36} showText={true} />
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <h2 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>Welcome Back</h2>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>Enter your credentials to access your account.</p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Email Address
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@company.com"
                                    className="input-field"
                                    style={{ paddingLeft: '44px', height: '50px' }}
                                />
                            </div>
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    Password
                                </label>
                                <Link to="/forgot-password" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent)', textDecoration: 'none' }}>
                                    Forgot Password?
                                </Link>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-field"
                                    style={{ paddingLeft: '44px', height: '50px' }}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary"
                            style={{ height: '54px', fontSize: '15px', marginTop: '8px' }}
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : (
                                <>Sign In <ArrowRight size={18} /></>
                            )}
                        </button>
                    </form>

                    <div style={{ marginTop: '32px', textAlign: 'center', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>
                            Don't have an account? 
                            <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 800, textDecoration: 'none', marginLeft: '6px' }}>
                                Create Account
                            </Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
