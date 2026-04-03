import { motion } from 'framer-motion';
import { ShieldCheck, Lock, Fingerprint, Eye, RefreshCw, Key, ShieldAlert, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-hot-toast';

const Security = () => {
    const [isScanning, setIsScanning] = useState(false);

    const handleScan = () => {
        setIsScanning(true);
        setTimeout(() => {
            setIsScanning(false);
            toast.success('Security Check: All systems active and secure.');
        }, 1500);
    };

    const protocols = [
        { id: 'SEC-01', name: 'SSL Encryption', status: 'Active', icon: Lock },
        { id: 'SEC-02', name: 'Secure Payments', status: 'Active', icon: CreditCard },
        { id: 'SEC-03', name: '2FA Support', status: 'Active', icon: Key },
        { id: 'SEC-04', name: 'Safe Browsing', status: 'Active', icon: ShieldCheck },
    ];

    return (
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 space-y-20">
            <header className="flex flex-col md:flex-row items-end justify-between gap-10">
                <div className="space-y-4">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest">
                        <ShieldAlert size={14} /> Trust & Security
                    </motion.div>
                    <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-5xl md:text-7xl font-bold">
                        SECURE <span className="text-primary italic">SHOPPING</span>
                    </motion.h1>
                    <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-xl text-muted font-normal max-w-2xl leading-relaxed">
                        Your data and transactions are protected by industry-standard encryption and comprehensive security measures.
                    </motion.p>
                </div>
                <button
                    onClick={handleScan}
                    disabled={isScanning}
                    className="btn-primary h-16 px-10 flex items-center gap-4 text-xs font-bold uppercase tracking-widest transition-all"
                >
                    {isScanning ? <RefreshCw className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                    <span>{isScanning ? 'Verifying...' : 'Check Security Status'}</span>
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {protocols.map((p, i) => (
                    <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        className="bg-white p-10 border rounded-3xl hover:shadow-xl transition-all group"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                <p.icon size={24} />
                            </div>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">{p.status}</span>
                        </div>
                        <h3 className="text-lg font-bold mb-1">{p.name}</h3>
                        <p className="text-[10px] text-muted font-bold tracking-widest uppercase opacity-60">REF: {p.id}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 bg-white p-12 border rounded-3xl space-y-10">
                    <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-bold">How we <span className="text-primary italic">protect you</span></h3>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-muted uppercase">
                            <ShieldCheck size={14} className="text-emerald-500" /> All systems secure
                        </div>
                    </div>

                    <div className="space-y-6">
                        {[
                            { title: "256-bit SSL Encryption", desc: "Your data is encrypted from browser to server." },
                            { title: "Secure Payment Gateways", desc: "Industry-standard processing for M-Pesa, Card, and Bank payments." },
                            { title: "Privacy Compliance", desc: "Strict adherence to data protection standards." }
                        ].map((i, idx) => (
                            <div key={idx} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border hover:border-primary/20 transition-all group">
                                <div className="flex items-center gap-6">
                                    <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                                        <Lock size={18} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm">{i.title}</p>
                                        <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-1">{i.desc}</p>
                                    </div>
                                </div>
                                <div className="text-[10px] font-bold text-emerald-500 uppercase">Active</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-50 p-12 rounded-3xl border space-y-8 flex flex-col justify-center text-center">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto">
                        <ShieldCheck size={40} className="animate-pulse" />
                    </div>
                    <div>
                        <h4 className="text-2xl font-bold mb-2">Shop with Confidence</h4>
                        <p className="text-sm text-muted mb-8 leading-relaxed">
                            We use the most advanced security technologies to ensure every part of your experience is safe.
                        </p>
                        <div className="flex items-center justify-center gap-6">
                            <div className="flex flex-col items-center gap-2">
                                <Fingerprint size={24} className="text-primary" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">Biometric</span>
                            </div>
                            <div className="w-px h-10 bg-slate-200" />
                            <div className="flex flex-col items-center gap-2">
                                <Eye size={24} className="text-primary" />
                                <span className="text-[10px] font-bold uppercase tracking-widest">Verified</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Security;
