'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface RecentItem {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  categoryName: string;
}

interface RecentState {
  items: RecentItem[];
  hydrated: boolean;
  push: (item: RecentItem) => void;
  markHydrated: () => void;
}

export const useRecentStore = create<RecentState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,
      markHydrated: () => set({ hydrated: true }),
      push: (item) => {
        const rest = get().items.filter((i) => i.id !== item.id);
        set({ items: [item, ...rest].slice(0, 8) });
      },
    }),
    {
      name: 'cortex-recent-v1',
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => state?.markHydrated(),
    },
  ),
);
