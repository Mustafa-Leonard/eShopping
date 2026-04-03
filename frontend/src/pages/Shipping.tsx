import { motion } from 'framer-motion';
import { Truck, Globe, Clock, Package, ShieldCheck, Zap } from 'lucide-react';

export const Shipping = () => {
    return (
        <div className="relative min-h-screen pt-20 pb-20 overflow-hidden">
            {/* Ambient Background Elements */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -translate-y-1/2 -translate-x-1/2" />

            <div className="max-w-5xl mx-auto px-6 relative z-10">
                <div className="flex flex-col items-center text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 border text-primary text-[10px] font-semibold mb-8"
                    >
                        <Truck size={12} /> Shipping & Delivery
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-6xl font-bold mb-6"
                    >
                        SHIPPING <span className="text-primary italic">INFO</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-muted text-lg max-w-2xl font-light leading-relaxed"
                    >
                        Reliable delivery across Kenya and East Africa. We ensure your orders are handled with care and delivered on time.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {[
                        {
                            icon: Truck,
                            title: 'Delivery Methods',
                            content: (
                                <ul className="space-y-4">
                                    <li className="flex items-center justify-between p-4 rounded-2xl bg-white border">
                                        <span className="font-semibold text-sm text-slate-700">Standard Delivery</span>
                                        <span className="text-primary font-bold">3-5 Days</span>
                                    </li>
                                    <li className="flex items-center justify-between p-4 rounded-2xl bg-white border">
                                        <span className="font-semibold text-sm text-slate-700">Express Shipping</span>
                                        <span className="text-primary font-bold">1-2 Days</span>
                                    </li>
                                    <li className="flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/20">
                                        <span className="text-primary font-semibold text-sm">Same-Day Delivery</span>
                                        <span className="text-primary font-bold italic">Nairobi Only</span>
                                    </li>
                                </ul>
                            )
                        },
                        {
                            icon: Globe,
                            title: 'Service Areas',
                            content: (
                                <div className="space-y-4">
                                    <p className="text-sm text-muted leading-relaxed">
                                        EShopping delivers to all 47 counties in Kenya. We also offer cross-border shipping to our East African partners.
                                    </p>
                                    <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
                                        {['Uganda', 'Tanzania', 'Rwanda', 'Ethiopia'].map(country => (
                                            <span key={country} className="px-3 py-1 bg-slate-100 border rounded-full text-muted">{country}</span>
                                        ))}
                                    </div>
                                </div>
                            )
                        },
                        {
                            icon: Clock,
                            title: 'Processing Time',
                            content: (
                                <div className="space-y-6">
                                    <p className="text-sm text-muted leading-relaxed">
                                        Orders are processed and prepared for dispatch within 24 hours of payment confirmation.
                                    </p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-2xl bg-white border text-center">
                                            <div className="text-slate-700 font-semibold text-[10px] mb-1">Mon-Fri</div>
                                            <div className="text-primary font-bold text-xs">Processing</div>
                                        </div>
                                        <div className="p-4 rounded-2xl bg-white border text-center opacity-60">
                                            <div className="text-slate-700 font-semibold text-[10px] mb-1">Sun/Holiday</div>
                                            <div className="text-muted font-bold text-xs">Rest Day</div>
                                        </div>
                                    </div>
                                </div>
                            )
                        },
                        {
                            icon: Package,
                            title: 'Order Tracking',
                            content: (
                                <div className="space-y-4">
                                    <p className="text-sm text-muted leading-relaxed">
                                        Every order comes with a unique tracking number so you can follow your delivery in real-time.
                                    </p>
                                    <button className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2">
                                        <ShieldCheck size={16} />
                                        Track My Order
                                    </button>
                                </div>
                            )
                        }
                    ].map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white p-10 rounded-3xl border hover:shadow-lg transition-all group"
                        >
                            <div className="flex items-center gap-6 mb-8 text-slate-800">
                                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 group-hover:text-primary transition-all">
                                    <item.icon size={24} />
                                </div>
                                <h2 className="text-2xl font-bold">{item.title}</h2>
                            </div>
                            {item.content}
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    className="mt-20 p-12 rounded-[32px] bg-slate-50 border text-center relative overflow-hidden"
                >
                    <Zap size={24} className="text-primary mx-auto mb-4" />
                    <h3 className="text-2xl font-bold mb-4">FREE SHIPPING ON LARGE ORDERS</h3>
                    <p className="text-muted text-sm max-w-xl mx-auto leading-relaxed">
                        Enjoy free standard shipping for all orders over <span className="text-primary font-bold">KSh 10,000</span>. Shop more, save more on delivery!
                    </p>
                </motion.div>
            </div>
        </div>
    );
};
