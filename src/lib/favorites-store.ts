'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface FavoriteItem {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  variantId: string | null;
  variantLabel: string | null;
  stockQuantity: number;
  categoryName: string;
}

interface FavoritesState {
  items: FavoriteItem[];
  hydrated: boolean;
  toggle: (item: FavoriteItem) => boolean;
  remove: (id: string) => void;
  clear: () => void;
  markHydrated: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,
      markHydrated: () => set({ hydrated: true }),
      toggle: (item) => {
        const exists = get().items.some((i) => i.id === item.id);
        if (exists) {
          set({ items: get().items.filter((i) => i.id !== item.id) });
          return false;
        }
        set({ items: [item, ...get().items] });
        return true;
      },
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'cortex-favorites-v1',
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => state?.markHydrated(),
    },
  ),
);
