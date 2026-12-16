'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Heart, Home, Menu, Scale, Search, ShoppingBag, User, X } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import { useCompareStore } from '@/lib/compare-store';
import { FOOTER_PAGES } from '@/lib/content/pages';
import { cn } from '@/lib/utils';
import { SearchBox } from './SearchBox';

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-wine-700 px-1 text-[10px] font-bold leading-none text-white">
      {count > 99 ? '99+' : count}
    </span>
  );
}

export function HeaderActions({ isLoggedIn }: { isLoggedIn: boolean }) {
  const items = useCartStore((s) => s.items);
  const hydrated = useCartStore((s) => s.hydrated);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const favorites = useFavoritesStore((s) => s.items);
  const favoritesHydrated = useFavoritesStore((s) => s.hydrated);
  const compare = useCompareStore((s) => s.items);
  const compareHydrated = useCompareStore((s) => s.hydrated);

  const cartCount = hydrated ? items.reduce((total, item) => total + item.quantity, 0) : 0;

  return (
    <div className="flex items-center gap-0.5 sm:gap-1">
      <Link
        href={isLoggedIn ? '/conta' : '/entrar'}
        className="btn-icon"
        aria-label={isLoggedIn ? 'Minha conta' : 'Entrar na conta'}
        title={isLoggedIn ? 'Minha conta' : 'Entrar'}
      >
        <User className="h-5 w-5" />
      </Link>
      <Link href="/favoritos" className="btn-icon hidden sm:inline-flex" aria-label="Favoritos" title="Favoritos">
        <Heart className="h-5 w-5" />
        {favoritesHydrated && <CountBadge count={favorites.length} />}
      </Link>
      <Link href="/comparar" className="btn-icon hidden lg:inline-flex" aria-label="Comparar produtos" title="Comparar produtos">
        <Scale className="h-5 w-5" />
        {compareHydrated && <CountBadge count={compare.length} />}
      </Link>
      <button type="button" onClick={openDrawer} className="btn-icon relative" aria-label={`Abrir carrinho${cartCount ? ` (${cartCount} itens)` : ''}`}>
        <ShoppingBag className="h-5 w-5" />
        <CountBadge count={cartCount} />
      </button>
    </div>
  );
}

interface MobileMenuProps {
  categories: { id: string; name: string; slug: string }[];
  isLoggedIn: boolean;
}

export function MobileMenu({ categories, isLoggedIn }: MobileMenuProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-icon md:hidden" aria-label="Abrir menu de categorias">
        <Menu className="h-5 w-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-[115] md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Fechar menu" onClick={close} className="absolute inset-0 bg-ink/50 backdrop-blur-[2px] animate-fade-in" />
          <div className="absolute inset-y-0 left-0 flex w-[86vw] max-w-sm flex-col bg-cream shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-wine-900/5 bg-white px-5 py-4">
              <span className="font-display text-xl text-wine-900">Menu</span>
              <button type="button" onClick={close} className="btn-icon" aria-label="Fechar menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <SearchBox onNavigate={close} className="mb-4" />
              <nav className="space-y-1">
                <Link href="/produtos" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-wine-900 hover:bg-wine-50">
                  Todos os produtos
                </Link>
                <Link href="/ofertas" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-wine-700 hover:bg-wine-50">
                  Ofertas do dia
                </Link>
                <Link href="/kits" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-ink-soft hover:bg-wine-50">
                  Kits e combos
                </Link>
              </nav>
              <p className="mt-4 px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted">Categorias</p>
              <nav className="mt-1 space-y-0.5">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/categoria/${category.slug}`}
                    onClick={close}
                    className="block rounded-xl px-3 py-2.5 text-sm text-ink-soft hover:bg-wine-50 hover:text-wine-800"
                  >
                    {category.name}
                  </Link>
                ))}
              </nav>
              <p className="mt-4 px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted">Institucional</p>
              <nav className="mt-1 space-y-0.5 pb-4">
                {FOOTER_PAGES.map((page) => (
                  <Link key={page.href} href={page.href} onClick={close} className="block rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-wine-50">
                    {page.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="border-t border-wine-900/5 bg-white px-5 py-4">
              <Link href={isLoggedIn ? '/conta' : '/entrar'} onClick={close} className="btn-primary w-full">
                <User className="h-4 w-4" /> {isLoggedIn ? 'Minha conta' : 'Entrar ou criar conta'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function BottomNav() {
  const items = useCartStore((s) => s.items);
  const hydrated = useCartStore((s) => s.hydrated);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const favorites = useFavoritesStore((s) => s.items);
  const favHydrated = useFavoritesStore((s) => s.hydrated);
  const count = hydrated ? items.reduce((t, i) => t + i.quantity, 0) : 0;

  const base = 'relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold';

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-wine-900/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden" aria-label="Navegação rápida">
      <div className="flex items-stretch">
        <Link href="/" className={cn(base, 'text-ink-soft')}>
          <Home className="h-5 w-5" />
          Início
        </Link>
        <Link href="/produtos" className={cn(base, 'text-ink-soft')}>
          <Search className="h-5 w-5" />
          Produtos
        </Link>
        <Link href="/favoritos" className={cn(base, 'text-ink-soft')}>
          <span className="relative">
            <Heart className="h-5 w-5" />
            {favHydrated && favorites.length > 0 && <CountBadge count={favorites.length} />}
          </span>
          Favoritos
        </Link>
        <button type="button" onClick={openDrawer} className={cn(base, 'text-wine-800')}>
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <CountBadge count={count} />}
          </span>
          Carrinho
        </button>
      </div>
    </nav>
  );
}
