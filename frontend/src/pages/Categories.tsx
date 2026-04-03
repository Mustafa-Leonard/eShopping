import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { productsAPI } from '../services/api';
import { Loader2, ShoppingBag, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const Categories = () => {
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data } = await productsAPI.categories();
                setCategories(data.results || data);
            } catch {
                toast.error('Failed to load categories');
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
                <Loader2 size={48} className="animate-spin text-primary" />
                <p className="text-muted font-medium">Loading categories...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-32 pb-40 bg-[var(--bg-secondary)]">
            <div className="max-w-[1400px] mx-auto px-8 md:px-12">
                <div className="flex flex-col items-center text-center mb-24">

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.6 }}
                        className="text-6xl md:text-7xl font-bold mb-8 tracking-tighter leading-none text-[var(--text-primary)]"
                    >
                        Browse Departments
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg text-[var(--text-secondary)] max-w-2xl font-medium leading-relaxed"
                    >
                        Explore our full range of technology and electronics collections.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {categories.map((category, i) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-card group flex flex-col h-[420px] p-10 overflow-hidden relative"
                        >


                            <div className="relative z-10 h-full flex flex-col">
                                <div className="w-20 h-20 rounded-[1.5rem] bg-[var(--bg-secondary)] flex items-center justify-center text-5xl shadow-inner border border-[var(--border)] group-hover:bg-[var(--primary-soft)] transition-colors">
                                    {category.image ? (
                                        <img src={category.image} alt={category.name} className="w-full h-full object-cover rounded-[1.5rem]" />
                                    ) : (
                                        category.icon || '📁'
                                    )}
                                </div>

                                <div className="mt-8 flex-grow">
                                    <h3 className="text-3xl font-black mb-3 tracking-tight text-[var(--text-primary)]">
                                        {category.name}
                                    </h3>
                                    <p className="text-lg text-[var(--text-muted)] font-medium line-clamp-3 leading-relaxed">
                                        {category.description || 'Elevate your expectations with our premier catalog of high-performance electronics and luxury accessories.'}
                                    </p>
                                </div>

                                <div className="mt-8 pt-8 border-t border-[var(--border)] flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-[var(--primary)] tracking-widest uppercase">Inventory</span>
                                        <span className="text-2xl font-black">{category.product_count || 0} Units</span>
                                    </div>
                                    <Link
                                        to={`/shop?category=${category.slug}`}
                                        className="w-14 h-14 bg-[var(--text-primary)] text-white rounded-2xl flex items-center justify-center group-hover:bg-[var(--primary)] transition-all shadow-xl hover:scale-110 active:scale-95"
                                    >
                                        <ArrowRight size={24} />
                                    </Link>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {categories.length === 0 && (
                        <div className="col-span-full py-32 text-center glass-card border-dashed">
                            <ShoppingBag size={64} className="mx-auto text-[var(--primary)] mb-6 opacity-30" />
                            <h2 className="text-3xl font-black uppercase tracking-widest">Awaiting Refresh...</h2>
                            <p className="text-lg text-[var(--text-muted)] font-medium mt-2">New world-class inventory is arriving shortly.</p>
                        </div>
                    )}
                </div>


            </div>
        </div>
    );
};
