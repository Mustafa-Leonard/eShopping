import { X, ShoppingBag, Trash2, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';

export const CartDrawer = () => {
    const { items, isOpen, toggleCart, removeItem, updateQty, total } = useCartStore();
    const navigate = useNavigate();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={toggleCart}
                        className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 h-full w-full max-w-md z-50 flex flex-col shadow-2xl overflow-hidden"
                        style={{ background: 'var(--bg-surface)', borderLeft: '1px solid var(--border)' }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-[var(--border)] shrink-0 bg-[var(--bg-surface)]">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--accent-soft)]">
                                    <ShoppingBag className="text-[var(--accent)]" size={20} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Your Selection</h2>
                                    <p className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">{items.length} Premium Items</p>
                                </div>
                            </div>
                            <button
                                onClick={toggleCart}
                                className="p-2.5 rounded-xl hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-all active:scale-95"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Items */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar bg-[var(--bg-main)]/30">
                            {items.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center px-6">
                                    <div className="w-20 h-20 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mb-6">
                                        <ShoppingBag size={32} className="text-[var(--text-muted)]" />
                                    </div>
                                    <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Cart is Empty</h3>
                                    <p className="text-sm px-4 mb-8" style={{ color: 'var(--text-secondary)' }}>Discover our exclusive collection of high-end electronics.</p>
                                    <button
                                        onClick={() => { toggleCart(); navigate('/shop'); }}
                                        className="btn-primary w-full py-3 text-xs font-black uppercase tracking-widest"
                                    >
                                        Start Exploring
                                    </button>
                                </div>
                            ) : (
                                items.map(item => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="flex gap-4 p-4 rounded-2xl transition-all hover:bg-[var(--bg-surface)] border border-transparent hover:border-[var(--border)] group"
                                        style={{ background: 'var(--bg-surface)', boxShadow: 'var(--shadow-soft)' }}
                                    >
                                        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-[var(--border)]">
                                            {item.primary_image
                                                ? <img src={item.primary_image} alt={item.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                                : <div className="w-full h-full flex items-center justify-center text-2xl bg-[var(--bg-secondary)]">📦</div>
                                            }
                                        </div>
                                        <div className="flex-grow min-w-0 flex flex-col justify-between">
                                            <div>
                                                <p className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{item.name}</p>
                                                <p className="text-sm font-black mt-1" style={{ color: 'var(--accent)' }}>KSh {(item.price).toLocaleString()}</p>
                                            </div>
                                            <div className="flex items-center gap-3 mt-2">
                                                <div className="flex items-center bg-[var(--bg-secondary)] rounded-lg p-1 border border-[var(--border)]">
                                                    <button
                                                        onClick={() => updateQty(item.id, item.quantity - 1)}
                                                        className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-[var(--bg-surface)] transition-all"
                                                        style={{ color: 'var(--text-secondary)' }}
                                                    >
                                                        <Minus size={14} />
                                                    </button>
                                                    <span className="w-8 text-center font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQty(item.id, item.quantity + 1)}
                                                        className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-[var(--bg-surface)] transition-all"
                                                        style={{ color: 'var(--text-secondary)' }}
                                                    >
                                                        <Plus size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="text-[var(--text-muted)] hover:text-[var(--error)] transition-colors p-1"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </motion.div>
                                ))
                            )}
                        </div>

                        {/* Footer */}
                        {items.length > 0 && (
                            <div className="p-6 border-t border-[var(--border)] space-y-5 bg-[var(--bg-surface)] shrink-0 shadow-[0_-8px_30px_rgba(0,0,0,0.04)]">
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>Total Investment</span>
                                    <span className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>KSh {(total()).toLocaleString()}</span>
                                </div>
                                <button
                                    onClick={() => { toggleCart(); navigate('/checkout'); }}
                                    className="btn-primary w-full py-4 text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-600/20"
                                >
                                    Complete Secure Checkout
                                </button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
