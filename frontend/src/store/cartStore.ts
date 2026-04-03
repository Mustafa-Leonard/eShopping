import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'react-hot-toast';

export interface CartItem {
 id: string;
 name: string;
 slug: string;
 price: number;
 primary_image: string | null;
 category_name: string;
 quantity: number;
}

interface CartState {
 items: CartItem[];
 isOpen: boolean;
 addItem: (product: Omit<CartItem, 'quantity'>, qty?: number) => void;
 removeItem: (id: string) => void;
 updateQty: (id: string, qty: number) => void;
 clearCart: () => void;
 toggleCart: () => void;
 total: () => number;
 itemCount: () => number;
}

export const useCartStore = create<CartState>()(
 persist(
 (set, get) => ({
 items: [],
 isOpen: false,
 addItem: (product, qty = 1) => {
 set(state => {
 const existing = state.items.find(i => i.id === product.id);
 if (existing) {
 toast.success(`${product.name} quantity updated`);
 return {
 items: state.items.map(i =>
 i.id === product.id ? { ...i, quantity: i.quantity + qty } : i
 )
 };
 }
 toast.success(`${product.name} added to cart`);
 return { items: [...state.items, { ...product, quantity: qty }] };
 });
 },
 removeItem: (id) => set(state => ({ items: state.items.filter(i => i.id !== id) })),
 updateQty: (id, qty) => set(state => ({
 items: qty <= 0
 ? state.items.filter(i => i.id !== id)
 : state.items.map(i => i.id === id ? { ...i, quantity: qty } : i)
 })),
 clearCart: () => set({ items: [] }),
 toggleCart: () => set(state => ({ isOpen: !state.isOpen })),
 total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
 itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
 }),
 { name: 'eshopping-cart' }
 )
);
