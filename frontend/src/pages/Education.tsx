import { useState, useEffect } from 'react';
import { educationAPI } from '../services/api';
import { motion } from 'framer-motion';
import { BookOpen, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export const Education = () => {
 const [categories, setCategories] = useState<any[]>([]);
 const [articles, setArticles] = useState<any[]>([]);
 const [loading, setLoading] = useState(true);
 const [activeCategory, setActiveCategory] = useState<string>('');

 useEffect(() => {
 const fetchInitial = async () => {
 try {
 const [cats, arts] = await Promise.all([
 educationAPI.categories(),
 educationAPI.list()
 ]);
 setCategories(cats.data.results || cats.data);
 setArticles(arts.data.results || arts.data);
 } catch (error) {
 toast.error('Failed to resolve knowledge link');
 } finally {
 setLoading(false);
 }
 };
 fetchInitial();
 }, []);

 useEffect(() => {
 if (!loading) {
 fetchArticles(activeCategory);
 }
 }, [activeCategory]);

 const fetchArticles = async (cat: string) => {
 setLoading(true);
 try {
 const res = await educationAPI.list(cat ? { category: cat } : undefined);
 setArticles(res.data.results || res.data);
 } catch {
 // error handled
 } finally {
 setLoading(false);
 }
 };

 if (loading && categories.length === 0) {
 return (
 <div className="min-h-screen flex flex-col items-center justify-center">
 <Loader2 size={48} className="animate-spin text-primary mb-4" />
 <p className="text-muted font-semibold ] text-xs">Accessing Databanks...</p>
 </div>
 );
 }

 return (
 <div className="max-w-[1600px] mx-auto px-6 py-12 lg:py-20">
 {/* Page Header */}
 <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-12">
 <div className="max-w-4xl">
 <motion.div
 initial={{ opacity: 0, x: -20 }}
 animate={{ opacity: 1, x: 0 }}
 className="flex items-center gap-3 mb-6"
 >
 <div className="w-10 h-0.5 bg-indigo-500/40" />
 <span className="text-primary text-[10px] font-semibold ]">Integrated Knowledge Repository</span>
 </motion.div>
 <motion.h1
 initial={{ opacity: 0, y: 30 }}
 animate={{ opacity: 1, y: 0 }}
 className="text-5xl md:text-6xl font-semibold font-heading mb-8 leading-[0.85] text-color"
 >
 KNOWLEDGE <span className="text-primary italic">VAULT</span>
 </motion.h1>
 <motion.p
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 className="text-xl text-muted font-medium leading-relaxed max-w-2xl "
 >
 Strategic intelligence for the modern operator. Master your fleet with specialized buying guides, technical audits, and deployment tutorials.
 </motion.p>
 </div>
 </div>

 <nav className="flex items-center gap-4 mb-16 overflow-x-auto no-scrollbar pb-2">
 <button
 onClick={() => setActiveCategory('')}
 className={`h-14 px-8 rounded-2xl text-[10px] font-semibold ] whitespace-nowrap transition-all flex items-center gap-3 border ${activeCategory === '' ? 'bg-primary text-button border-primary shadow-xl shadow-primary/20' : 'bg-glass text-muted border-glass hover:border-indigo-500/30 hover:text-color'}`}
 >
 <BookOpen size={14} /> Full Spectrum
 </button>
 {categories.map((cat) => (
 <button
 key={cat.id}
 onClick={() => setActiveCategory(cat.slug)}
 className={`h-14 px-8 rounded-2xl text-[10px] font-semibold ] whitespace-nowrap transition-all flex items-center gap-3 border ${activeCategory === cat.slug ? 'bg-indigo-500 text-color border-indigo-500 shadow-xl shadow-indigo-500/20' : 'bg-glass text-muted border-glass hover:border-indigo-500/30 hover:text-color'}`}
 >
 {cat.name}
 </button>
 ))}
 </nav>

 {loading ? (
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
 {[1, 2, 3].map(i => (
 <div key={i} className="glass-card h-96 animate-pulse bg-glass">
 <div className="h-56 bg-glass rounded-3xl m-2" />
 <div className="p-8 space-y-4">
 <div className="h-4 w-24 bg-glass rounded-full" />
 <div className="h-8 w-full bg-glass rounded-xl" />
 </div>
 </div>
 ))}
 </div>
 ) : articles.length > 0 ? (
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
 {articles.map((article, i) => (
 <motion.div
 initial={{ opacity: 0, y: 30 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true }}
 transition={{ delay: i * 0.1 }}
 key={article.id}
 className="glass-card group flex flex-col h-full bg-[#151921]/40 border-glass hover:border-indigo-500/20 transition-all duration-500 rounded-[2.5rem] overflow-hidden p-3"
 >
 <div className="relative aspect-[16/10] rounded-[2rem] overflow-hidden bg-[#0b0e14]">
 {article.featured_image ? (
 <img
 src={article.featured_image}
 alt={article.title}
 className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-60 group-hover:opacity-100"
 />
 ) : (
 <div className="w-full h-full flex items-center justify-center">
 <BookOpen size={48} className="text-slate-800" />
 </div>
 )}
 <div className="absolute bottom-6 left-6 px-4 py-2 rounded-xl backdrop-blur-3xl bg-indigo-500 text-color border border-indigo-400/30 text-[9px] font-semibold ] shadow-2xl">
 {article.category_name}
 </div>
 </div>

 <div className="p-8 flex flex-col flex-grow">
 <h3 className="text-2xl font-semibold text-color leading-tight mb-6 group-hover:text-primary transition-colors ">{article.title}</h3>

 <div className="mt-auto pt-8 flex items-center justify-between border-t border-glass">
 <div className="flex items-center gap-4">
 <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
 <span className="text-[10px] font-semibold text-primary">{article.author.charAt(0)}</span>
 </div>
 <span className="text-[10px] text-muted font-semibold ">Operator {article.author}</span>
 </div>
 <Link
 to={`/education/${article.slug}`}
 className="w-12 h-12 rounded-2xl bg-glass border border-glass flex items-center justify-center text-muted hover:bg-primary hover:border-primary hover:text-button transition-all hover:scale-110 shadow-xl"
 >
 <ChevronRight size={20} />
 </Link>
 </div>
 </div>
 </motion.div>
 ))}
 </div>
 ) : (
 <div className="py-40 flex flex-col items-center text-center glass-card border-dashed border-glass bg-glass rounded-[3rem]">
 <div className="w-24 h-24 rounded-full bg-glass flex items-center justify-center mb-8 border border-glass">
 <BookOpen size={40} className="text-slate-800" />
 </div>
 <h3 className="text-3xl font-semibold text-color mb-4">Databanks Empty</h3>
 <p className="text-muted font-medium text-lg leading-relaxed max-w-sm">No articles found in this category.</p>
 </div>
 )}
 </div>
 );
};
