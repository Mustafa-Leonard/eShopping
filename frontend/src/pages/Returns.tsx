import { motion } from 'framer-motion';
import { RotateCcw, ShieldCheck, AlertCircle, CheckCircle2, ArrowRight, Zap, Boxes } from 'lucide-react';

export const Returns = () => {
    return (
        <div className="relative min-h-screen pt-20 pb-20 overflow-hidden bg-slate-50">
            {/* Ambient Background Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />

            <div className="max-w-5xl mx-auto px-6 relative z-10">
                <div className="flex flex-col items-center text-center mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-100 text-primary text-[10px] font-bold uppercase tracking-widest mb-8 shadow-sm"
                    >
                        <RotateCcw size={12} /> Returns & Refunds Policy
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-6xl md:text-6xl font-bold font-heading mb-8 text-slate-900"
                    >
                        EASY <span className="text-primary italic">RETURNS</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-500 text-lg max-w-2xl font-medium leading-relaxed"
                    >
                        We believe in our products. If you're not 100% satisfied, our simple return process ensures a quick and helpful resolution.
                    </motion.p>
                </div>

                <div className="space-y-8">
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="bg-white p-12 border border-slate-100 rounded-[3rem] shadow-xl shadow-slate-200/50 group"
                    >
                        <div className="flex flex-col md:flex-row gap-12">
                            <div className="md:w-1/2 space-y-6">
                                <div className="flex items-center gap-6 mb-8">
                                    <div className="w-16 h-16 rounded-[24px] bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary group-hover:bg-primary/5 group-hover:border-primary/20 transition-all duration-500 shadow-inner">
                                        <RotateCcw size={28} />
                                    </div>
                                    <h2 className="text-3xl font-bold text-slate-900">30-Day Guarantee</h2>
                                </div>
                                <p className="text-slate-500 font-medium leading-relaxed">
                                    Full satisfaction guaranteed. If your purchase doesn't meet your expectations, you can return it within 30 days for a full refund or exchange.
                                </p>
                            </div>
                            <div className="md:w-1/2">
                                <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 space-y-4">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <CheckCircle2 size={16} className="text-primary" />
                                        Return Requirements
                                    </h4>
                                    <ul className="space-y-3">
                                        {[
                                            'Original packaging and seals intact',
                                            'All manuals and accessories included',
                                            'Item must be in original condition',
                                            'Proof of purchase (Receipt/Order ID)'
                                        ].map((text, i) => (
                                            <li key={i} className="flex items-center gap-3 text-xs font-bold text-slate-500">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                                                {text}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </motion.section>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <motion.section
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="bg-white p-10 border border-slate-100 rounded-[2.5rem] shadow-lg shadow-slate-200/40 group text-center md:text-left"
                        >
                            <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
                                <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary group-hover:bg-primary/5 group-hover:border-primary/20 transition-all duration-500 shadow-inner">
                                    <ShieldCheck size={24} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">Manufacturer Warranty</h2>
                            </div>
                            <p className="text-sm text-slate-500 font-medium leading-relaxed">
                                Most products include a standard manufacturer warranty (12-24 months). Any defects are handled via authorized service centers. Physical or liquid damage voids the warranty.
                            </p>
                        </motion.section>

                        <motion.section
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="bg-white p-10 border border-slate-100 rounded-[2.5rem] shadow-lg shadow-slate-200/40 group text-center md:text-left"
                        >
                            <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
                                <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-rose-500 group-hover:bg-rose-500/5 group-hover:border-rose-500/10 transition-all duration-500 shadow-inner">
                                    <AlertCircle size={24} />
                                </div>
                                <h2 className="text-xl font-bold text-rose-500">Non-Returnable Items</h2>
                            </div>
                            <p className="text-sm text-slate-500 font-medium leading-relaxed italic">
                                For hygiene and safety reasons, we cannot accept returns on opened earphones, headphones, software, or custom-built hardware.
                            </p>
                        </motion.section>
                    </div>

                    <motion.section
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="p-16 rounded-[48px] bg-slate-900 border border-slate-800 text-center relative overflow-hidden text-white"
                    >
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full" />
                        <Boxes size={48} className="text-primary mx-auto mb-8 opacity-50" />
                        <h2 className="text-4xl font-bold mb-6 font-heading">Ready to Start a Return?</h2>
                        <p className="text-slate-400 font-medium text-lg mb-12 max-w-xl mx-auto leading-relaxed">
                            You can easily start your return process from your account dashboard. Our team will review and approve it promptly.
                        </p>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                            <button className="btn-primary h-14 px-12 font-bold text-xs uppercase tracking-widest group flex items-center gap-3">
                                <span>Start Return Process</span>
                                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                <Zap size={14} className="text-primary" />
                                Login Required
                            </div>
                        </div>
                    </motion.section>
                </div>
            </div>
        </div>
    );
};

export default Returns;
