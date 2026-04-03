import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CompareState {
 items: any[];
 addItem: (product: any) => void;
 removeItem: (productId: string) => void;
 clear: () => void;
 isInCompare: (productId: string) => boolean;
}

export const useCompareStore = create<CompareState>()(
 persist(
 (set, get) => ({
 items: [],
 addItem: (product) => {
 const { items } = get();
 if (items.length >= 4) {
 throw new Error('You can only compare up to 4 products at once.');
 }
 if (!items.find(i => i.id === product.id)) {
 set({ items: [...items, product] });
 }
 },
 removeItem: (productId) => {
 set({ items: get().items.filter(i => i.id !== productId) });
 },
 clear: () => set({ items: [] }),
 isInCompare: (productId) => {
 return !!get().items.find(i => i.id === productId);
 },
 }),
 {
 name: 'compare-storage',
 }
 )
);
