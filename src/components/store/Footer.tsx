import Link from 'next/link';
import { AtSign, Globe, Mail, MapPin, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { FOOTER_PAGES } from '@/lib/content/pages';
import { getNavCategories } from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { formatPhoneBr } from '@/lib/utils';

export async function Footer() {
  const [settings, categories] = await Promise.all([getSettings(), getNavCategories()]);
  const whatsappDigits = (settings.whatsapp ?? '').replace(/\D+/g, '');
  const year = new Date().getFullYear();

  const socials: { href: string; label: string; icon: typeof AtSign }[] = [];
  if (settings.instagram) {
    socials.push({
      href: settings.instagram.startsWith('http') ? settings.instagram : `https://instagram.com/${settings.instagram.replace(/^@/, '')}`,
      label: 'Instagram',
      icon: AtSign,
    });
  }
  if (settings.facebook) {
    socials.push({ href: settings.facebook.startsWith('http') ? settings.facebook : `https://facebook.com/${settings.facebook}`, label: 'Facebook', icon: Globe });
  }

  return (
    <footer className="mt-16 bg-wine-950 text-blush/80">
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <Link href="/" className="inline-flex flex-col leading-none">
            <span className="font-display text-3xl tracking-tight text-white">{settings.store_name}</span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.3em] text-rosegold">{settings.tagline}</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-blush/70">
            Bem-estar e autocuidado íntimo com discrição, cuidado e atendimento humano. Em Barreiras (BA) desde 2017.
          </p>
          {socials.length > 0 && (
            <div className="mt-5 flex items-center gap-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-blush/80 transition hover:border-rosegold hover:text-white"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-2 text-[11px] text-blush/70">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-rosegold" /> Pagamento seguro via InfinitePay
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5">
              <Truck className="h-3.5 w-3.5 text-rosegold" /> Embalagem discreta
            </span>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white">Categorias</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm lg:grid-cols-1">
            {categories.slice(0, 8).map((category) => (
              <li key={category.id}>
                <Link href={`/categoria/${category.slug}`} className="transition hover:text-white">
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/produtos" className="font-semibold text-rosegold transition hover:text-white">
                Ver todas as categorias
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white">Institucional</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {FOOTER_PAGES.map((page) => (
              <li key={page.href}>
                <Link href={page.href} className="transition hover:text-white">
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white">Atendimento</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {whatsappDigits && (
              <li>
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Olá! Gostaria de atendimento pelo site.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 transition hover:text-white"
                >
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-rosegold" />
                  <span>
                    WhatsApp
                    <span className="block text-xs text-blush/70">{formatPhoneBr(whatsappDigits)}</span>
                  </span>
                </a>
              </li>
            )}
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="flex items-start gap-2.5 transition hover:text-white">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-rosegold" />
                  <span className="break-all">{settings.email}</span>
                </a>
              </li>
            )}
            {settings.address_text && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rosegold" />
                <span>{settings.address_text}</span>
              </li>
            )}
            <li className="pt-1 text-xs leading-relaxed text-blush/70">
              Atendimento online e discreto. Não envie dados sensíveis pelo WhatsApp.
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-center text-[11px] text-blush/65 md:flex-row md:text-left">
          <p>
            © {year} {settings.store_name} {settings.tagline}. Todos os direitos reservados.
            {settings.cnpj ? ` CNPJ ${settings.cnpj}.` : ''}
          </p>
          <p>Conteúdo destinado exclusivamente a maiores de 18 anos.</p>
        </div>
      </div>
    </footer>
  );
}
