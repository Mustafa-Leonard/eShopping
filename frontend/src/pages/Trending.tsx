import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { productsAPI } from '../services/api';
import { ProductCard } from '../components/product/ProductCard';
import { Loader2, TrendingUp, Sparkles, Activity } from 'lucide-react';

export const Trending = () => {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTrending = async () => {
            try {
                const { data } = await productsAPI.trending();
                setProducts(data || []);
            } catch (error) {
                console.error('Failed to fetch trending products:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchTrending();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[#0a0a0b]">
                <div className="relative">
                    <Loader2 className="animate-spin text-indigo-500" size={48} />
                    <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 animate-pulse">Synchronizing Market Trends...</p>
            </div>
        );
    }

    return (
        <div className="max-w-[1600px] mx-auto px-6 py-16">
            {/* Header */}
            <header className="mb-20 relative">
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-8 w-fit"
                >
                    <Activity size={12} /> Live Metrics
                </motion.div>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                    <div className="max-w-2xl">
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-6xl md:text-7xl font-black text-white tracking-tighter leading-none mb-8"
                        >
                            MARKET <br />
                            <span className="text-indigo-500 italic">TRENDING</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-xl text-slate-400 font-medium leading-relaxed"
                        >
                            The most engaged modules in the hardware grid. Analyzed and ranked by real-time neural interaction data.
                        </motion.p>
                    </div>

                    <div className="flex items-center gap-8 border-l border-white/10 pl-10 h-24 hidden lg:flex">
                        <div className="text-center">
                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Global Traffic</p>
                            <p className="text-2xl font-black text-white">+240%</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Grid Uptime</p>
                            <p className="text-2xl font-black text-emerald-500">99.9%</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Grid */}
            {products.length === 0 ? (
                <div className="py-40 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                    <TrendingUp size={64} className="text-slate-800 mx-auto mb-8" />
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">No Trends Detected</h3>
                    <p className="text-slate-500 max-w-md mx-auto">Market analysis is currently recalibrating. Check back shortly for updated intelligence.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                    {products.map((product, i) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05, duration: 0.5 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            {/* Rank Indicator */}
                            <div className="absolute -top-4 -left-4 w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-lg z-20 shadow-xl border-2 border-[#0a0a0b]">
                                #{i + 1}
                            </div>
                            <ProductCard product={product} />
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Footer Insights */}
            <div className="mt-32 p-12 rounded-[3rem] bg-white/[0.02] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/5 to-transparent" />
                <div className="relative z-10 flex items-center gap-6">
                    <div className="w-16 h-16 rounded-[2rem] bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <Sparkles size={32} />
                    </div>
                    <div>
                        <h4 className="text-xl font-black text-white uppercase tracking-tight mb-1">Dynamic Intelligence</h4>
                        <p className="text-slate-500 text-sm font-medium">Trends are updated every 60 seconds based on global requisition cycles.</p>
                    </div>
                </div>
                <button className="relative z-10 h-14 px-10 rounded-2xl bg-white text-[#0a0a0b] font-black text-[10px] uppercase tracking-[0.3em] hover:scale-105 transition-all shadow-2xl">
                    View Full Analytics
                </button>
            </div>
        </div>
    );
};
