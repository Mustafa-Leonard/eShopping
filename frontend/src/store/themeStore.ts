import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'dark' | 'light';

interface ThemeState {
 theme: Theme;
 toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
 persist(
 (set) => ({
 theme: 'light',
 toggleTheme: () => set((state) => {
 const newTheme = state.theme === 'dark' ? 'light' : 'dark';
 document.documentElement.setAttribute('data-theme', newTheme);
 return { theme: newTheme };
 }),
 }),
 {
 name: 'theme-storage',
 onRehydrateStorage: () => (state) => {
 if (state) {
 document.documentElement.setAttribute('data-theme', state.theme);
 }
 },
 }
 )
);
