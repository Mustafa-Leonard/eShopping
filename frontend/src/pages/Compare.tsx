import { useCompareStore } from '../store/compareStore';
import { GitCompare, X, ShoppingCart, ArrowLeft, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

export const Compare = () => {
    const { items, removeItem, clear } = useCompareStore();
    const addItem = useCartStore(state => state.addItem);

    const handleAddToCart = (product: any) => {
        addItem({
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: Number(product.price),
            primary_image: product.primary_image,
            category_name: product.category_name
        });
        toast.success(`${product.name} added to cart!`);
    };

    if (items.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-24 h-24 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-8 text-slate-400 shadow-sm">
                    <GitCompare size={48} />
                </div>
                <h1 className="text-4xl font-bold mb-4 text-slate-900">No Products to Compare</h1>
                <p className="text-slate-500 max-w-md mb-12 font-medium">Your comparison list is empty. Select products from the shop to start comparing their features.</p>
                <Link to="/shop" className="btn-primary h-14 px-12 flex items-center gap-3 text-sm font-bold">
                    <ArrowLeft size={16} /> Return to Shop
                </Link>
            </div>
        );
    }

    // Get all unique spec keys
    const allSpecs = Array.from(new Set(items.flatMap(item => Object.keys(item.specifications || {}))));

    return (
        <div className="max-w-[1700px] mx-auto px-6 py-12 lg:py-20">
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-12">
                <div className="max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3 mb-6"
                    >
                        <div className="w-10 h-1 rounded-full bg-primary/20" />
                        <span className="text-primary text-xs font-bold uppercase tracking-widest">Feature Comparison</span>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl md:text-6xl font-bold font-heading mb-8 leading-tight text-slate-900"
                    >
                        COMPARE <span className="text-primary italic">PRODUCTS</span>
                    </motion.h1>
                    <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl">
                        Detailed side-by-side comparison of technical specifications and features to help you make the right choice.
                    </p>
                </div>
                <button
                    onClick={clear}
                    className="h-14 px-8 rounded-2xl border border-slate-200 bg-white text-slate-500 hover:text-rose-500 hover:border-rose-200 font-bold text-xs uppercase tracking-widest transition-all shadow-sm flex items-center gap-2"
                >
                    <X size={16} />
                    Clear List
                </button>
            </div>

            <div className="overflow-x-auto pb-12 no-scrollbar">
                <div className="min-w-[1200px] grid grid-cols-5 gap-px bg-slate-100 border border-slate-200 rounded-[3rem] overflow-hidden shadow-xl shadow-slate-200/50">
                    {/* Headers / Attribute Labels Column */}
                    <div className="bg-slate-50/80 backdrop-blur-3xl">
                        <div className="h-[500px] p-10 flex flex-col justify-end">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest mb-4">Product Overview</span>
                        </div>
                        <div className="p-10 border-t border-slate-100 bg-white h-24 flex items-center text-[10px] font-bold uppercase tracking-widest text-slate-400">Retail Price</div>
                        <div className="p-10 border-t border-slate-100 bg-white h-24 flex items-center text-[10px] font-bold uppercase tracking-widest text-slate-400">Average Rating</div>
                        <div className="p-10 border-t border-slate-100 bg-white h-24 flex items-center text-[10px] font-bold uppercase tracking-widest text-slate-400">Brand Name</div>
                        {allSpecs.map(key => (
                            <div key={key} className="p-10 border-t border-slate-100 bg-white h-24 flex items-center text-[10px] font-bold uppercase tracking-widest text-slate-400">{key.replace(/_/g, ' ')}</div>
                        ))}
                        <div className="p-10 border-t border-slate-100 bg-white h-36 flex items-center text-[10px] font-bold uppercase tracking-widest text-slate-400">Order Action</div>
                    </div>

                    {/* Product Columns */}
                    {items.map((product) => (
                        <div key={product.id} className="bg-white group border-l border-slate-100">
                            <div className="h-[500px] p-10 flex flex-col relative">
                                <button
                                    onClick={() => removeItem(product.id)}
                                    className="absolute top-8 right-8 w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-100 transition-all opacity-0 group-hover:opacity-100 shadow-xl"
                                >
                                    <X size={20} />
                                </button>
                                <div className="aspect-square rounded-[2rem] overflow-hidden bg-slate-50 mb-10 shadow-inner group-hover:shadow-2xl transition-all duration-700">
                                    <img src={product.primary_image} alt={product.name} className="w-full h-full object-contain p-6 transition-transform duration-1000 group-hover:scale-105" />
                                </div>
                                <span className="text-primary text-[10px] font-bold uppercase tracking-widest mb-4">{product.category_name}</span>
                                <h3 className="text-2xl font-bold leading-tight text-slate-900 group-hover:text-primary transition-colors">{product.name}</h3>
                            </div>

                            <div className="p-10 border-t border-slate-100 h-24 flex items-center">
                                <span className="text-3xl font-bold text-slate-900">KSh {Number(product.price).toLocaleString()}</span>
                            </div>

                            <div className="p-10 border-t border-slate-100 h-24 flex items-center gap-3">
                                <div className="flex text-amber-500 gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={15} fill={i < Math.floor(product.average_rating) ? "currentColor" : "none"} />
                                    ))}
                                </div>
                                <span className="text-[10px] font-bold text-slate-400">({product.review_count} reviews)</span>
                            </div>

                            <div className="p-10 border-t border-slate-100 h-24 flex items-center text-sm font-bold text-slate-700">
                                {product.brand_name || 'Premium'}
                            </div>

                            {allSpecs.map(key => (
                                <div key={key} className="p-10 border-t border-slate-100 h-24 flex items-center text-sm font-medium text-slate-600">
                                    {(product.specifications && product.specifications[key]) || <span className="text-slate-300">—</span>}
                                </div>
                            ))}

                            <div className="p-10 border-t border-slate-100 h-36 flex items-center">
                                <button
                                    onClick={() => handleAddToCart(product)}
                                    className="w-full h-16 btn-primary rounded-2xl flex items-center justify-center gap-4 text-xs font-bold uppercase tracking-widest transition-all"
                                >
                                    <span>Add to Cart</span>
                                    <ShoppingCart size={18} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {/* Fill remaining columns up to 4 if needed */}
                    {[...Array(Math.max(0, 4 - items.length))].map((_, i) => (
                        <div key={`empty-${i}`} className="bg-slate-50/30 flex flex-col items-center justify-center border-l border-slate-100 group/empty">
                            <div className="w-20 h-20 rounded-3xl bg-white border border-dashed border-slate-200 flex items-center justify-center mb-6 group-hover/empty:border-primary/30 group-hover/empty:bg-primary/5 transition-all text-slate-300">
                                <GitCompare size={32} />
                            </div>
                            <Link to="/shop" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-primary transition-all">Add Product</Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
