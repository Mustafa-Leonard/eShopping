import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Loader2, Sparkles, ShieldCheck, Clock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { supportAPI, extractErrorMessage } from '../services/api';

export const Contact = () => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await supportAPI.sendMessage(formData);
            toast.success('Message Sent: Our support team will get back to you soon.');
            setFormData({ name: '', email: '', subject: '', message: '' });
        } catch (error) {
            toast.error(extractErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen pt-20 pb-20 overflow-hidden bg-slate-50">
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="flex flex-col items-center text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest mb-8"
                    >
                        <Sparkles size={12} /> Contact Us
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-6xl font-bold text-slate-900 mb-6"
                    >
                        GET IN <span className="text-primary italic">TOUCH</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-500 text-lg max-w-2xl font-medium leading-relaxed"
                    >
                        Have questions about our products or your order? Our dedicated support team is here to help you every step of the way.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-4 space-y-4">
                        {[
                            { icon: Mail, title: 'Email Address', value: 'support@eshopping.com', subtitle: 'General Inquiries' },
                            { icon: Phone, title: 'Phone Support', value: '+254 700 000 000', subtitle: 'Mon - Fri, 8am - 5pm' },
                            { icon: MapPin, title: 'Main Office', value: 'Tech Hub Plaza, Nairobi', subtitle: 'Visit our showroom' }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 + (i * 0.1) }}
                                className="bg-white p-8 rounded-3xl border hover:shadow-lg transition-all group"
                            >
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-primary group-hover:bg-primary/5 transition-all">
                                        <item.icon size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">{item.title}</h3>
                                        <p className="text-lg font-bold text-slate-800 mb-0.5">{item.value}</p>
                                        <p className="text-xs text-slate-500 font-medium">{item.subtitle}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 }}
                            className="p-8 rounded-3xl bg-emerald-50 border border-emerald-100 space-y-3"
                        >
                            <div className="flex items-center gap-2 text-emerald-600">
                                <ShieldCheck size={20} />
                                <span className="text-xs font-bold uppercase tracking-widest">Secure Support</span>
                            </div>
                            <p className="text-xs text-emerald-700/70 font-medium leading-relaxed">
                                Your messages are handled with strict confidentiality. Our support systems are fully encrypted and secure.
                            </p>
                            <div className="flex items-center gap-2 text-emerald-600 pt-1 text-[10px] font-bold uppercase tracking-widest">
                                <Clock size={14} />
                                Typical response: &lt; 2 hours
                            </div>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="lg:col-span-8"
                    >
                        <form onSubmit={handleSubmit} className="bg-white p-10 md:p-12 rounded-[40px] border shadow-sm space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2">Your Name</label>
                                    <input
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 w-full focus:outline-none focus:border-primary focus:bg-white text-slate-900 font-medium transition-all"
                                        placeholder="Enter your name"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2">Email Address</label>
                                    <input
                                        required
                                        type="email"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        className="bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 w-full focus:outline-none focus:border-primary focus:bg-white text-slate-900 font-medium transition-all"
                                        placeholder="Enter your email"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2">Subject</label>
                                <input
                                    required
                                    value={formData.subject}
                                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                    className="bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 w-full focus:outline-none focus:border-primary focus:bg-white text-slate-900 font-medium transition-all"
                                    placeholder="Order Inquiry, Product Question, etc."
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-2">Your Message</label>
                                <textarea
                                    required
                                    rows={5}
                                    value={formData.message}
                                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                                    className="bg-slate-50 border border-slate-100 rounded-3xl px-6 py-4 w-full focus:outline-none focus:border-primary focus:bg-white text-slate-900 font-medium transition-all resize-none leading-relaxed"
                                    placeholder="Write your message here..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-14 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-slate-200"
                            >
                                {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                                <span>{loading ? 'Sending...' : 'Send Message'}</span>
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};
