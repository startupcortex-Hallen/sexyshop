import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import { getNavCategories } from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { SmartImage } from '@/components/ui/SmartImage';
import { HeaderActions, MobileMenu, StickyHeader } from './HeaderClient';
import { SearchBox } from './SearchBox';

export async function Header() {
  const [settings, categories, user] = await Promise.all([getSettings(), getNavCategories(), getSessionUser().catch(() => null)]);
  const isLoggedIn = Boolean(user);
  const navCategories = categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));

  return (
    <>
      <div className="bg-wine-950 text-[11px] text-blush/90 sm:text-xs">
        <div className="container-page flex h-9 items-center justify-center gap-2 overflow-hidden text-center">
          <span className="truncate">{settings.announcement_text || 'Entrega discreta · Parcelamento em até 3x sem juros · Atendimento pelo WhatsApp'}</span>
        </div>
      </div>

      <StickyHeader>
        <div className="container-page flex h-16 items-center gap-2 sm:h-20 sm:gap-3">
          <MobileMenu categories={navCategories} isLoggedIn={isLoggedIn} />

          <Link href="/" className="mr-auto flex shrink-0 items-center gap-2 md:mr-2" aria-label={`${settings.store_name} - página inicial`}>
            {settings.logo_url ? (
              <SmartImage src={settings.logo_url} alt={settings.store_name} width={150} height={52} className="h-11 w-auto object-contain sm:h-12" priority />
            ) : (
              <span className="flex flex-col leading-none">
                <span className="font-display text-[26px] tracking-tight text-wine-900 sm:text-[30px]">Barreiras</span>
                <span className="mt-0.5 flex items-center gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-[0.32em] text-wine-700">Sex Shop</span>
                  <span className="font-display text-[11px] italic text-ink-muted">{settings.tagline}</span>
                </span>
              </span>
            )}
          </Link>

          <div className="ml-auto hidden max-w-xl flex-1 md:block">
            <SearchBox />
          </div>

          <HeaderActions isLoggedIn={isLoggedIn} />
        </div>

        <div className="container-page pb-3 md:hidden">
          <SearchBox />
        </div>

        <nav className="hidden border-t border-wine-900/5 transition-colors duration-300 group-data-[scrolled=true]:border-wine-950/15 md:block" aria-label="Categorias">
          <div className="container-page no-scrollbar flex items-center gap-0.5 overflow-x-auto py-1.5 text-[13px] font-medium">
            <Link href="/produtos" className="whitespace-nowrap rounded-full px-3.5 py-2 text-wine-900 transition hover:bg-wine-50">
              Todos os produtos
            </Link>
            <Link href="/ofertas" className="whitespace-nowrap rounded-full px-3.5 py-2 font-semibold text-wine-700 transition hover:bg-wine-50">
              Ofertas
            </Link>
            {navCategories.map((category) => (
              <Link
                key={category.id}
                href={`/categoria/${category.slug}`}
                className="whitespace-nowrap rounded-full px-3.5 py-2 text-ink-soft transition hover:bg-wine-50 hover:text-wine-800"
              >
                {category.name}
              </Link>
            ))}
            <Link href="/kits" className="whitespace-nowrap rounded-full px-3.5 py-2 text-ink-soft transition hover:bg-wine-50 hover:text-wine-800">
              Kits
            </Link>
          </div>
        </nav>
      </StickyHeader>
    </>
  );
}
