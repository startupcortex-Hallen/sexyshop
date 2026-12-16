'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CompareItem {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  categoryName: string;
  brandName: string | null;
  stockQuantity: number;
  variantId: string | null;
  variantLabel: string | null;
  installmentText: string | null;
  ratingAvg: number;
  ratingCount: number;
  discountPercent: number;
}

export const COMPARE_LIMIT = 4;

interface CompareState {
  items: CompareItem[];
  hydrated: boolean;
  toggle: (item: CompareItem) => 'added' | 'removed' | 'full';
  remove: (id: string) => void;
  clear: () => void;
  markHydrated: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,
      markHydrated: () => set({ hydrated: true }),
      toggle: (item) => {
        const items = get().items;
        if (items.some((i) => i.id === item.id)) {
          set({ items: items.filter((i) => i.id !== item.id) });
          return 'removed';
        }
        if (items.length >= COMPARE_LIMIT) return 'full';
        set({ items: [...items, item] });
        return 'added';
      },
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'cortex-compare-v1',
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => state?.markHydrated(),
    },
  ),
);
