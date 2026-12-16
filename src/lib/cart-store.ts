'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartQuote } from './types';

export interface CartItem {
  variantId: string;
  productId: string;
  name: string;
  slug: string;
  variantLabel: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  stockQuantity: number;
  quantity: number;
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface CartState {
  items: CartItem[];
  couponCode: string;
  cartToken: string;
  contactEmail: string;
  marketingConsent: boolean;
  hydrated: boolean;
  quote: CartQuote | null;
  quoteLoading: boolean;
  quoteError: string | null;
  drawerOpen: boolean;

  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => { added: boolean; quantity: number };
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  setCoupon: (code: string) => void;
  removeCoupon: () => void;
  setContact: (email: string, consent: boolean) => void;
  setQuote: (quote: CartQuote | null) => void;
  setQuoteLoading: (loading: boolean) => void;
  setQuoteError: (error: string | null) => void;
  applyQuote: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  ensureToken: () => string;
  markHydrated: () => void;
  replaceFromRecover: (items: CartItem[], couponCode?: string | null) => void;
  itemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: '',
      cartToken: '',
      contactEmail: '',
      marketingConsent: false,
      hydrated: false,
      quote: null,
      quoteLoading: false,
      quoteError: null,
      drawerOpen: false,

      markHydrated: () => set({ hydrated: true }),

      ensureToken: () => {
        const current = get().cartToken;
        if (current) return current;
        const token = generateUuid();
        set({ cartToken: token });
        return token;
      },

      addItem: (item, quantity = 1) => {
        const state = get();
        const maxStock = Math.max(0, item.stockQuantity);
        if (maxStock <= 0) return { added: false, quantity: 0 };
        const existing = state.items.find((i) => i.variantId === item.variantId);
        const desired = (existing?.quantity ?? 0) + Math.max(1, quantity);
        const finalQty = Math.min(maxStock, desired);
        let items: CartItem[];
        if (existing) {
          items = state.items.map((i) => (i.variantId === item.variantId ? { ...i, ...item, quantity: finalQty } : i));
        } else {
          items = [...state.items, { ...item, quantity: finalQty }];
        }
        set({ items, drawerOpen: true, cartToken: state.cartToken || generateUuid() });
        return { added: true, quantity: finalQty };
      },

      removeItem: (variantId) => set({ items: get().items.filter((i) => i.variantId !== variantId) }),

      setQuantity: (variantId, quantity) =>
        set({
          items: get().items.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.max(1, Math.min(Math.max(1, i.stockQuantity), Math.floor(quantity) || 1)) }
              : i,
          ),
        }),

      clear: () => set({ items: [], couponCode: '', quote: null, quoteError: null, contactEmail: '', marketingConsent: false, drawerOpen: false }),

      setCoupon: (code) => set({ couponCode: code.trim().toUpperCase() }),
      removeCoupon: () => set({ couponCode: '' }),
      setContact: (email, consent) => set({ contactEmail: email.trim().toLowerCase(), marketingConsent: consent }),

      setQuote: (quote) => set({ quote }),
      setQuoteLoading: (quoteLoading) => set({ quoteLoading }),
      setQuoteError: (quoteError) => set({ quoteError }),

      applyQuote: () => {
        const quote = get().quote;
        if (!quote) return;
        const next: CartItem[] = [];
        for (const q of quote.items) {
          if (!q.available || q.quantity <= 0) continue;
          const existing = get().items.find((i) => i.variantId === q.variantId);
          if (!existing) continue;
          next.push({
            ...existing,
            quantity: Math.min(q.quantity, Math.max(1, q.stockQuantity)),
            price: q.unitPrice,
            compareAtPrice: q.compareAtPrice,
            stockQuantity: q.stockQuantity,
            name: q.name,
            image: q.image,
          });
        }
        set({ items: next });
      },

      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),

      replaceFromRecover: (items, couponCode) => {
        const merged: CartItem[] = [];
        for (const item of items) {
          if (!item.variantId || item.stockQuantity <= 0) continue;
          const existing = merged.find((i) => i.variantId === item.variantId);
          if (existing) existing.quantity = Math.min(existing.stockQuantity, existing.quantity + item.quantity);
          else merged.push({ ...item, quantity: Math.min(item.quantity, item.stockQuantity) });
        }
        set({
          items: merged,
          couponCode: couponCode ? couponCode.toUpperCase() : get().couponCode,
          cartToken: get().cartToken || generateUuid(),
        });
      },

      itemCount: () => get().items.reduce((total, item) => total + item.quantity, 0),
    }),
    {
      name: 'cortex-cart-v1',
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        cartToken: state.cartToken,
        contactEmail: state.contactEmail,
        marketingConsent: state.marketingConsent,
      }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
    },
  ),
);

export function cartSubtotalEstimate(items: CartItem[]): number {
  return Math.round(items.reduce((total, item) => total + item.price * item.quantity, 0) * 100) / 100;
}
