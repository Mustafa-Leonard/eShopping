import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search as SearchIcon, Mic,  Sparkles, SlidersHorizontal, ArrowRight, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Search = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [aiInsight, setAiInsight] = useState<string>('');
    const [isSearching, setIsSearching] = useState(false);
    const [predefinedSuggestions, setPredefinedSuggestions] = useState<string[]>([
        "Gaming laptops under KSh 150k",
        "Best 4K TVs for PS5",
        "Energy efficient fridges",
        "Noise cancelling headphones"
    ]);

    useEffect(() => {
        const fetchDBEntries = async () => {
            try {
                const { data } = await api.get('/products/categories/');
                if (data.results) {
                    const dbCues = data.results.slice(0, 3).map((c: any) => `Latest ${c.name}`);
                    setPredefinedSuggestions(prev => [...dbCues, ...prev].slice(0, 5));
                }
            } catch (e) {
                console.error("DB cue sync fail", e);
            }
        };
        fetchDBEntries();
    }, []);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setIsSearching(true);
        setAiInsight('');
        try {
            const { data } = await api.get(`/advanced/ai-search/?q=${encodeURIComponent(query)}`);
            setResults(data.results || []);
            setAiInsight(data.ai_insight || '');
        } catch (error) {
            console.error(error);
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16 relative">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold mb-6 border border-primary/10"
                    >
                        <Sparkles size={14} />
                        SMART SEARCH ASSISTANT
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-6xl font-bold text-slate-900 mb-6"
                    >
                        What are you <span className="text-primary italic">looking for?</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-500 text-lg max-w-2xl mx-auto"
                    >
                        Search our vast collection of electronics and tech gear.
                        Our smart assistant understands exactly what you need.
                    </motion.p>
                </div>

                <div className="max-w-4xl mx-auto mb-20">
                    <form onSubmit={handleSearch} className="relative group">
                        <div className="relative flex items-center bg-white border rounded-[2rem] p-2 pr-4 shadow-xl">
                            <div className="flex-1 flex items-center px-6">
                                <SearchIcon className="text-slate-400 mr-4" size={24} />
                                <input
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Try 'I need a fast laptop for video editing'..."
                                    className="w-full bg-transparent border-none focus:outline-none text-slate-900 text-lg py-4 font-medium"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <button type="button" className="p-3 text-slate-400 hover:text-primary transition-colors">
                                    <Mic size={22} />
                                </button>
                                <div className="w-px h-8 bg-slate-100 mx-2" />
                                <button
                                    type="submit"
                                    disabled={isSearching}
                                    className="btn-primary py-4 px-8 rounded-2xl flex items-center gap-2 group disabled:opacity-50"
                                >
                                    {isSearching ? <Bot size={20} className="animate-spin" /> : <Bot size={20} />}
                                    <span className="font-bold">Search</span>
                                </button>
                            </div>
                        </div>
                    </form>

                    <div className="mt-8 flex flex-wrap gap-4 justify-center">
                        {predefinedSuggestions.map((suggestion, index) => (
                            <motion.button
                                key={index}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.4 + index * 0.1 }}
                                onClick={() => { setQuery(suggestion); }}
                                className="px-5 py-2.5 rounded-xl bg-white border text-sm text-slate-600 hover:text-primary hover:border-primary/30 transition-all font-medium"
                            >
                                {suggestion}
                            </motion.button>
                        ))}
                    </div>
                </div>

                <div className="space-y-12">
                    {aiInsight && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-primary/[0.03] p-8 border border-primary/10 rounded-3xl relative overflow-hidden"
                        >
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                        <Sparkles size={20} />
                                    </div>
                                    <h3 className="text-lg font-bold">Shopping Insight</h3>
                                </div>
                                <p className="text-slate-700 font-medium leading-relaxed italic max-w-4xl">"{aiInsight}"</p>
                            </div>
                        </motion.div>
                    )}

                    <div className="flex items-center justify-between border-b pb-8">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-1">Search Results</h2>
                            <p className="text-slate-500 text-sm">Found {results.length} products matching your query</p>
                        </div>
                        <button className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary transition-colors font-semibold">
                            <SlidersHorizontal size={18} />
                            Filters
                        </button>
                    </div>

                    <div className="min-h-[400px]">
                        {results.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {results.map((product: any, index: number) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="bg-white rounded-3xl overflow-hidden border hover:shadow-xl transition-all group cursor-pointer"
                                        onClick={() => window.location.href = `/product/${product.slug}`}
                                    >
                                        <div className="relative aspect-square overflow-hidden bg-slate-50">
                                            <img
                                                src={product.primary_image || 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80'}
                                                alt={product.name}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                            <div className="absolute top-4 left-4 text-[10px] font-bold px-3 py-1 bg-white/90 rounded-full">
                                                Verified Result
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            <div className="text-xs text-slate-500 mb-2 truncate uppercase tracking-widest">{product.category_name}</div>
                                            <h3 className="text-xl font-bold text-slate-900 mb-4 line-clamp-1">{product.name}</h3>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xl font-bold text-primary">KSh {Number(product.price).toLocaleString()}</span>
                                                <Link to={`/product/${product.slug}`} className="p-3 rounded-xl bg-slate-50 border text-slate-900 hover:bg-primary hover:text-white hover:border-primary transition-all">
                                                    <ArrowRight className="w-5 h-5" />
                                                </Link>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : query && !isSearching ? (
                            <div className="text-center py-24 bg-white border rounded-3xl border-dashed">
                                <SearchIcon className="mx-auto text-slate-300 mb-6" size={64} />
                                <h3 className="text-2xl font-bold text-slate-900 mb-4">No products found</h3>
                                <p className="text-slate-500 max-w-md mx-auto">
                                    We couldn't find matches for your search. Try using different keywords or check out our categories.
                                </p>
                            </div>
                        ) : !isSearching && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="bg-slate-50 h-64 border rounded-3xl border-dashed flex flex-col items-center justify-center opacity-30">
                                        <div className="w-12 h-12 rounded-full bg-slate-200 mb-4" />
                                        <div className="h-2 w-24 bg-slate-200 rounded" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Search;
