import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { reviewsAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import {
    Star, MessageSquare, Clock,
    Trash2, Edit2, Loader2, RefreshCw,
    ExternalLink
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export const MyReviews = () => {
    const { isAuthenticated } = useAuthStore();
    const navigate = useNavigate();
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const { data } = await reviewsAPI.mine();
            setReviews(data.results || data || []);
        } catch (error) {
            console.error('Failed to fetch reviews:', error);
            toast.error('Identity Error: Could not retrieve neural feedback logs.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        fetchReviews();
    }, [isAuthenticated, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[#0a0a0b]">
                <Loader2 className="animate-spin text-indigo-500" size={48} />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 animate-pulse">Accessing Feedback Repository...</p>
            </div>
        );
    }

    return (
        <div className="max-w-[1600px] mx-auto px-6 py-16">
            {/* Header */}
            <header className="mb-20">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-8 w-fit"
                >
                    <Star size={12} className="fill-current" /> Peer Connectivity
                </motion.div>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                    <div className="max-w-2xl">
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-6xl md:text-7xl font-black text-white tracking-tighter leading-none mb-8"
                        >
                            MY <span className="text-indigo-500 italic">FEEDBACK</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-xl text-slate-400 font-medium leading-relaxed"
                        >
                            Reviewing your historical throughput. Your contributions help stabilize the hardware ecosystem.
                        </motion.p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 text-center min-w-[160px]">
                            <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-2">Impact Score</p>
                            <p className="text-4xl font-black text-white">{reviews.length * 12}</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* List */}
            {reviews.length === 0 ? (
                <div className="py-40 text-center border-2 border-dashed border-white/5 rounded-[3rem] bg-white/[0.01]">
                    <div className="w-24 h-24 rounded-[2.5rem] bg-white/[0.03] border border-white/10 flex items-center justify-center mx-auto mb-8 text-slate-700">
                        <MessageSquare size={40} />
                    </div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">No Feedback Records</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mb-10">You haven't transmitted any hardware evaluations yet. Deploy your first review to earn impact points.</p>
                    <Link to="/shop" className="btn-primary h-14 px-12 inline-flex items-center">
                        Begin Evaluation
                    </Link>
                </div>
            ) : (
                <div className="space-y-8">
                    {reviews.map((review, i) => (
                        <motion.div
                            key={review.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="group relative bg-[#121214] border border-white/[0.05] rounded-[3rem] p-10 hover:border-indigo-500/20 transition-all duration-500 overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-indigo-600/10 transition-colors" />

                            <div className="relative z-10 flex flex-col lg:flex-row gap-12">
                                {/* Left: Product Info */}
                                <div className="lg:w-72 shrink-0">
                                    <div className="w-full aspect-square rounded-[2rem] bg-white text-slate-900 font-black flex items-center justify-center text-4xl mb-6 shadow-2xl border-4 border-white/5">
                                        {review.product_name?.[0].toUpperCase() || 'P'}
                                    </div>
                                    <h4 className="text-xl font-black text-white tracking-tight mb-2 truncate">{review.product_name}</h4>
                                    <Link
                                        to={`/product/${review.product_slug}`}
                                        className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 hover:text-indigo-300 transition-colors"
                                    >
                                        Re-evaluate Node <ExternalLink size={12} />
                                    </Link>
                                </div>

                                {/* Right: Content */}
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-1">
                                            {[...Array(5)].map((_, idx) => (
                                                <Star
                                                    key={idx}
                                                    size={18}
                                                    className={idx < review.rating ? "fill-indigo-500 text-indigo-500" : "text-slate-800"}
                                                />
                                            ))}
                                        </div>
                                        <div className="flex items-center gap-3 text-slate-600">
                                            <Clock size={14} />
                                            <span className="text-[10px] font-black uppercase tracking-widest">
                                                {new Date(review.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>

                                    <h5 className="text-2xl font-black text-white tracking-tight mb-4 uppercase">{review.title}</h5>
                                    <p className="text-lg text-slate-400 leading-relaxed italic mb-10">"{review.body}"</p>

                                    <div className="flex items-center gap-8 pt-8 border-t border-white/5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                            <span className="text-[10px] font-black text-emerald-500/80 uppercase tracking-widest">Approved Protocol</span>
                                        </div>
                                        <div className="flex items-center gap-6 ml-auto">
                                            <button className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-slate-500 hover:text-white transition-all">
                                                <Edit2 size={18} />
                                            </button>
                                            <button className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-slate-500 hover:text-rose-500 transition-all">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Pagination / Load More (Placeholder) */}
            <div className="mt-20 flex justify-center">
                <button onClick={fetchReviews} className="group h-16 px-12 rounded-[2rem] bg-white/[0.03] border border-white/10 text-slate-400 hover:text-indigo-400 transition-all flex items-center gap-4">
                    <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-700" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em]">Reload Feed</span>
                </button>
            </div>
        </div>
    );
};
