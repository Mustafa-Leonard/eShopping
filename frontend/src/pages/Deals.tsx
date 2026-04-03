import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Timer, Tag, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { formatMediaUrl } from '../utils/media';

const Deals = () => {
    const [deals, setDeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDeals = async () => {
            try {
                const { data } = await api.get('/advanced/deals/');
                setDeals(data.results || data);
            } catch (error) {
                console.error("Failed to fetch deals", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDeals();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-surface)]">
                <Loader2 className="animate-spin text-[var(--accent)] mb-4" size={48} />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-muted)] animate-pulse">Syncing Flash Nodes...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--bg-surface)] pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden relative">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--accent)] opacity-[0.03] blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500 opacity-[0.03] blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="max-w-[1400px] mx-auto relative z-10">
                <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
                    <div className="max-w-3xl">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] mb-6 border border-[var(--accent-soft)]"
                        >
                            <Sparkles size={16} />
                            <span className="text-[10px] font-black tracking-[0.2em] uppercase">Flash Commerce Active</span>
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-5xl md:text-7xl font-black text-[var(--text-primary)] mb-6 tracking-tight leading-[0.95]"
                        >
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent)] to-blue-400">Exclusive</span> <br />
                            Digital Assets
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-lg text-[var(--text-secondary)] font-medium max-w-xl leading-relaxed"
                        >
                            Curated high-performance hardware and collectibles at optimized price points. System-wide refresh every 12 hours.
                        </motion.p>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="flex items-center gap-6 p-6 rounded-[2.5rem] bg-[var(--bg-surface)] border border-[var(--border)] shadow-[var(--shadow-lg)] backdrop-blur-md"
                    >
                        <div className="w-14 h-14 bg-[var(--bg-secondary)] rounded-2xl flex items-center justify-center text-[var(--accent)] border border-[var(--border)]">
                            <Timer size={28} className="animate-pulse" />
                        </div>
                        <div>
                            <div className="text-[10px] text-[var(--text-muted)] font-black uppercase tracking-[0.2em] mb-1">Price Reset Window</div>
                            <div className="text-3xl font-black text-[var(--text-primary)] tracking-tighter">04:12:59</div>
                        </div>
                    </motion.div>
                </div>

                {deals.length === 0 ? (
                    <div className="py-40 text-center">
                        <Tag size={64} className="mx-auto text-[var(--border)] mb-6 opacity-50" />
                        <h3 className="text-2xl font-bold text-[var(--text-primary)]">Scanning for active deals...</h3>
                        <p className="text-[var(--text-muted)] mt-2">Come back shortly for new flash offers.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {deals.map((deal, index) => (
                            <motion.div
                                key={deal.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.05 }}
                                className="group relative flex flex-col h-full bg-[var(--bg-surface)] rounded-[2.5rem] border border-[var(--border)] overflow-hidden hover:border-[var(--accent)] hover:shadow-[0_20px_40px_rgba(37,99,235,0.08)] transition-all duration-500"
                            >
                                <div className="absolute top-5 left-5 z-20">
                                    <div className="px-4 py-2 bg-[var(--accent)] text-white text-[10px] font-black rounded-xl shadow-lg flex items-center gap-1.5 uppercase tracking-widest">
                                        -{Math.round(deal.discount_percentage)}%
                                    </div>
                                </div>

                                <Link to={`/product/${deal.product_slug}`} className="relative aspect-[4/5] overflow-hidden bg-[var(--bg-secondary)] m-3 rounded-[1.8rem]">
                                    <img
                                        src={formatMediaUrl(deal.product_image) || 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&q=80'}
                                        alt={deal.name}
                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                </Link>

                                <div className="p-8 pt-2 flex flex-col flex-grow">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-[9px] font-black text-[var(--text-muted)] tracking-[0.2em] uppercase">{deal.category_name}</span>
                                        {deal.ai_generated && (
                                            <span className="flex items-center gap-1 text-[9px] font-black text-emerald-500 uppercase tracking-widest">
                                                <Sparkles size={10} /> Personalized
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6 line-clamp-2 leading-tight group-hover:text-[var(--accent)] transition-colors">{deal.name}</h3>

                                    <div className="mt-auto flex items-end justify-between">
                                        <div>
                                            <div className="text-[10px] text-[var(--text-muted)] font-bold line-through mb-0.5">KSh {Number(deal.original_price).toLocaleString()}</div>
                                            <div className="text-2xl font-black text-[var(--text-primary)] tracking-tighter">KSh {Number(deal.discounted_price).toLocaleString()}</div>
                                        </div>
                                        <Link
                                            to={`/product/${deal.product_slug}`}
                                            className="w-12 h-12 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] flex items-center justify-center group-hover:bg-[var(--accent)] group-hover:text-white group-hover:border-[var(--accent)] group-hover:shadow-lg group-hover:shadow-blue-500/20 transition-all duration-300"
                                        >
                                            <ArrowRight size={20} />
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-24 flex flex-wrap justify-center gap-4"
                >
                    {['All Modules', 'Core Assets', 'Peripherals', 'Neural Nodes', 'Tactical Gear'].map((cat, i) => (
                        <button
                            key={i}
                            className={`px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${i === 0
                                ? 'bg-[var(--text-primary)] text-white shadow-xl shadow-slate-200'
                                : 'bg-white border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

export default Deals;
