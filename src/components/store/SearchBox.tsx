'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Tag, X } from 'lucide-react';
import { formatBRL, cn } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

interface CategorySuggestion {
  type: 'category';
  name: string;
  slug: string;
  image: string | null;
}

interface ProductSuggestion {
  type: 'product';
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  categoryName: string;
  inStock: boolean;
}

type Suggestion = CategorySuggestion | ProductSuggestion;

interface SearchBoxProps {
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
}

export function SearchBox({ className, placeholder = 'Buscar gel, vibrador, lingerie...', autoFocus, onNavigate }: SearchBoxProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        const data = await res.json();
        if (!controller.signal.aborted) {
          setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
          setOpen(true);
          setActiveIndex(-1);
        }
      } catch {
        // ignora abort/erro de rede
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setQuery('');
    setSuggestions([]);
    onNavigate?.();
    router.push(href);
  };

  const submit = () => {
    const term = query.trim();
    if (!term) return;
    go(`/busca?q=${encodeURIComponent(term)}`);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      event.preventDefault();
      const item = suggestions[activeIndex];
      go(item.type === 'category' ? `/categoria/${item.slug}` : `/produto/${item.slug}`);
    }
  };

  const term = query.trim();

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (open && activeIndex >= 0 && suggestions[activeIndex]) {
            const item = suggestions[activeIndex];
            go(item.type === 'category' ? `/categoria/${item.slug}` : `/produto/${item.slug}`);
          } else {
            submit();
          }
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label="Buscar produtos"
          autoComplete="off"
          autoFocus={autoFocus}
          className="h-11 w-full rounded-full border border-wine-900/10 bg-white pl-10 pr-20 text-sm text-ink shadow-sm outline-none transition placeholder:text-ink-muted/70 focus:border-wine-300 focus:ring-4 focus:ring-wine-100"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-16 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:bg-wine-50"
            aria-label="Limpar busca"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-full bg-wine-800 px-4 text-xs font-semibold text-white transition hover:bg-wine-700"
        >
          Buscar
        </button>
      </form>

      {open && term.length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-wine-900/10 bg-white shadow-lift animate-fade-in">
          {loading && suggestions.length === 0 ? (
            <p className="px-4 py-4 text-sm text-ink-muted">Buscando…</p>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-4 text-sm text-ink-muted">
              Nenhuma sugestão para <strong className="text-ink">“{term}”</strong>. Pressione Enter para buscar.
            </div>
          ) : (
            <ul className="max-h-[420px] overflow-y-auto py-1.5">
              {suggestions.map((item, index) =>
                item.type === 'category' ? (
                  <li key={`cat-${item.slug}`}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => go(`/categoria/${item.slug}`)}
                      className={cn('flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-wine-50', activeIndex === index && 'bg-wine-50')}
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-wine-100 text-wine-700">
                        <Tag className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block font-medium text-ink">{item.name}</span>
                        <span className="text-xs text-ink-muted">Categoria</span>
                      </span>
                    </button>
                  </li>
                ) : (
                  <li key={`prod-${item.id}`}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => go(`/produto/${item.slug}`)}
                      className={cn('flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-wine-50', activeIndex === index && 'bg-wine-50')}
                    >
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-blush">
                        <SmartImage src={item.image} alt={item.name} fill sizes="44px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 text-sm font-medium text-ink">{item.name}</span>
                        <span className="text-xs text-ink-muted">
                          {item.categoryName}
                          {!item.inStock && ' · Esgotado'}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-sm font-bold text-wine-900">{formatBRL(item.price)}</span>
                    </button>
                  </li>
                ),
              )}
              <li className="border-t border-wine-900/5">
                <button
                  type="button"
                  onClick={() => go(`/busca?q=${encodeURIComponent(term)}`)}
                  className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-wine-800 hover:bg-wine-50"
                >
                  <Search className="h-4 w-4" /> Ver todos os resultados para “{term}”
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
