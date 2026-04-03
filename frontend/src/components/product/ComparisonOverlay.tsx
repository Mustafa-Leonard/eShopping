import { motion } from 'framer-motion';
import { GitCompare, X } from 'lucide-react';
import { useCompareStore } from '../../store/compareStore';
import { Link } from 'react-router-dom';

export const ComparisonOverlay = () => {
 const { items, removeItem, clear } = useCompareStore();

 if (items.length === 0) return null;

 return (
 <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-full max-w-4xl px-6">
 <motion.div
 initial={{ y: 100, opacity: 0 }}
 animate={{ y: 0, opacity: 1 }}
 className="bg-[#0b0c10] border border-glass rounded-3xl shadow-2xl p-6 overflow-hidden relative"
 >
 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/30 via-primary to-primary/30" />

 <div className="flex items-center justify-between mb-6">
 <div className="flex items-center gap-3">
 <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
 <GitCompare size={20} />
 </div>
 <div>
 <h3 className="font-semibold text-sm">Comparison</h3>
 <p className="text-[10px] text-muted font-bold ">{items.length} of 4 Items Added</p>
 </div>
 </div>
 <div className="flex items-center gap-4">
 <button onClick={clear} className="text-[10px] font-semibold ] text-muted hover:text-color transition-colors">
 Clear All
 </button>
 <Link
 to="/compare"
 className="bg-primary text-button px-6 py-2 rounded-xl text-[10px] font-semibold hover:bg-glass transition-all shadow-lg shadow-primary/20"
 >
 Compare Now
 </Link>
 </div>
 </div>

 <div className="grid grid-cols-4 gap-4">
 {[0, 1, 2, 3].map((idx) => {
 const item = items[idx];
 return (
 <div key={idx} className="aspect-square rounded-2xl border border-glass bg-glass relative group overflow-hidden">
 {item ? (
 <>
 <img src={item.primary_image} alt={item.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
 <button
 onClick={() => removeItem(item.id)}
 className="absolute top-2 right-2 w-6 h-6 rounded-lg bg-surface/60 border border-glass flex items-center justify-center text-color hover:bg-red-500/80 transition-all opacity-0 group-hover:opacity-100"
 >
 <X size={12} />
 </button>
 <div className="absolute inset-0 pointer-events-none p-3 flex flex-col justify-end bg-gradient-to-t from-black/80 to-transparent">
 <p className="text-[8px] font-semibold truncate">{item.name}</p>
 </div>
 </>
 ) : (
 <div className="w-full h-full flex items-center justify-center text-gray-800">
 <Plus size={24} className="opacity-20" />
 </div>
 )}
 </div>
 );
 })}
 </div>
 </motion.div>
 </div>
 );
};

const Plus = ({ size, className }: { size: number, className: string }) => (
 <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
 <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
 </svg>
);
