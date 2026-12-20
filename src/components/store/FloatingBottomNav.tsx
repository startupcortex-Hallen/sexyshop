'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Heart, Home, Search, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import { cn } from '@/lib/utils';

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gradient-to-br from-wine-500 to-wine-400 px-1 text-[10px] font-bold leading-none text-white shadow-[0_2px_6px_rgba(232,62,140,0.45)] ring-2 ring-white">
      {count > 99 ? '99+' : count}
    </span>
  );
}

function useCompactOnScroll() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let accumulated = 0;
    let raf = 0;

    const measure = () => {
      raf = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      lastY = y;

      if (y <= 72) {
        accumulated = 0;
        setCompact((prev) => (prev ? false : prev));
        return;
      }

      if ((delta > 0 && accumulated < 0) || (delta < 0 && accumulated > 0)) accumulated = 0;
      accumulated += delta;

      if (accumulated > 24) {
        accumulated = 0;
        setCompact((prev) => (prev ? prev : true));
      } else if (accumulated < -12) {
        accumulated = 0;
        setCompact((prev) => (prev ? false : prev));
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return compact;
}

function useKeyboardInset() {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    let raf = 0;
    const isEditable = (el: Element | null) =>
      el instanceof HTMLElement &&
      (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

    const measure = () => {
      raf = 0;
      if (!isEditable(document.activeElement) || vv.scale > 1.05) {
        setInset((prev) => (prev === 0 ? prev : 0));
        return;
      }
      const raw = window.innerHeight - vv.height - vv.offsetTop;
      const next = raw > 80 ? Math.min(360, Math.round(raw)) : 0;
      setInset((prev) => (Math.abs(prev - next) > 1 ? next : prev));
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };

    window.addEventListener('focusin', schedule);
    window.addEventListener('focusout', schedule);
    vv.addEventListener('resize', schedule);
    vv.addEventListener('scroll', schedule);
    return () => {
      window.removeEventListener('focusin', schedule);
      window.removeEventListener('focusout', schedule);
      vv.removeEventListener('resize', schedule);
      vv.removeEventListener('scroll', schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return inset;
}

function getRouteActive(pathname: string): number {
  if (pathname === '/') return 0;
  if (pathname === '/produtos' || pathname.startsWith('/produtos/')) return 1;
  if (pathname === '/favoritos' || pathname.startsWith('/favoritos/')) return 2;
  if (pathname === '/carrinho' || pathname.startsWith('/carrinho/')) return 3;
  return -1;
}

export function FloatingBottomNav() {
  const pathname = usePathname() || '/';
  const compact = useCompactOnScroll();
  const keyboardInset = useKeyboardInset();

  const cartItems = useCartStore((s) => s.items);
  const cartHydrated = useCartStore((s) => s.hydrated);
  const drawerOpen = useCartStore((s) => s.drawerOpen);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const favorites = useFavoritesStore((s) => s.items);
  const favoritesHydrated = useFavoritesStore((s) => s.hydrated);

  const cartCount = cartHydrated ? cartItems.reduce((total, item) => total + item.quantity, 0) : 0;

  const active = drawerOpen ? 3 : getRouteActive(pathname);
  const hasActive = active >= 0;

  const itemClass = (isActive: boolean) =>
    cn(
      'relative z-10 flex h-[54px] flex-1 touch-manipulation select-none flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold leading-none transition-[color,transform] duration-200 active:scale-[0.93]',
      isActive ? 'text-wine-500' : 'text-ink-muted hover:text-wine-700',
    );

  const iconClass = (isActive: boolean) =>
    cn('h-[22px] w-[22px] transition-transform duration-300', isActive ? 'scale-105' : 'scale-100');

  return (
    <nav
      aria-label="Navegação rápida"
      className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4 sm:px-6 md:hidden"
      style={{ bottom: `calc(env(safe-area-inset-bottom, 0px) + 0.625rem + ${keyboardInset}px)` }}
    >
      <div
        className={cn(
          'pointer-events-auto relative isolate w-full max-w-[420px] origin-bottom rounded-full border border-white/70 bg-white/90 p-1.5 ring-1 ring-wine-900/[0.06] backdrop-blur-2xl backdrop-saturate-150 supports-[backdrop-filter]:bg-white/60',
          'shadow-[0_14px_36px_-12px_rgba(36,19,29,0.28),0_18px_44px_-20px_rgba(232,62,140,0.5)]',
          'transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none',
          compact ? 'scale-[0.92]' : 'scale-100',
        )}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/70 via-white/10 to-transparent"
        />
        <div className="relative flex h-[54px] w-full items-stretch">
          <span
            aria-hidden
            className={cn(
              'absolute inset-y-0 left-0 w-1/4 rounded-full bg-gradient-to-b from-blush to-wine-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_14px_-6px_rgba(232,62,140,0.45)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
              hasActive ? 'opacity-100' : 'opacity-0',
            )}
            style={{ transform: `translateX(${Math.max(active, 0) * 100}%)` }}
          />
          <Link href="/" aria-current={active === 0 ? 'page' : undefined} className={itemClass(active === 0)}>
            <Home className={iconClass(active === 0)} aria-hidden />
            <span>Início</span>
          </Link>
          <Link href="/produtos" aria-current={active === 1 ? 'page' : undefined} className={itemClass(active === 1)}>
            <Search className={iconClass(active === 1)} aria-hidden />
            <span>Produtos</span>
          </Link>
          <Link href="/favoritos" aria-current={active === 2 ? 'page' : undefined} className={itemClass(active === 2)}>
            <span className="relative">
              <Heart className={iconClass(active === 2)} aria-hidden />
              {favoritesHydrated && favorites.length > 0 && <CountBadge count={favorites.length} />}
            </span>
            <span>Favoritos</span>
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir carrinho${cartCount ? ` (${cartCount} ${cartCount === 1 ? 'item' : 'itens'})` : ''}`}
            aria-expanded={drawerOpen}
            className={itemClass(active === 3)}
          >
            <span className="relative">
              <ShoppingBag className={iconClass(active === 3)} aria-hidden />
              {cartCount > 0 && <CountBadge count={cartCount} />}
            </span>
            <span>Carrinho</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
