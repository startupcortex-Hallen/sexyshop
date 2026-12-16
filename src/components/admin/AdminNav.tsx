'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BadgeCheck,
  Bell,
  Image as ImageIcon,
  LayoutDashboard,
  Megaphone,
  Package,
  PanelsTopLeft,
  ScrollText,
  Settings,
  ShoppingCart,
  Star,
  Tags,
  TicketPercent,
  Truck,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/pedidos', label: 'Pedidos', icon: ShoppingCart },
  { href: '/admin/produtos', label: 'Produtos', icon: Package },
  { href: '/admin/categorias', label: 'Categorias', icon: Tags },
  { href: '/admin/marcas', label: 'Marcas', icon: BadgeCheck },
  { href: '/admin/cupons', label: 'Cupons', icon: TicketPercent },
  { href: '/admin/promocoes', label: 'Promoções', icon: Megaphone },
  { href: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { href: '/admin/home', label: 'Home', icon: PanelsTopLeft },
  { href: '/admin/entregas', label: 'Entregas', icon: Truck },
  { href: '/admin/avaliacoes', label: 'Avaliações', icon: Star },
  { href: '/admin/notificacoes', label: 'Notificações', icon: Bell },
  { href: '/admin/clientes', label: 'Clientes', icon: Users },
  { href: '/admin/auditoria', label: 'Auditoria', icon: ScrollText },
  { href: '/admin/configuracoes', label: 'Configurações', icon: Settings },
];

export function AdminNav({ variant = 'desktop' }: { variant?: 'desktop' | 'mobile' }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  const linkClass = (href: string) =>
    cn(
      'flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition',
      isActive(href) ? 'bg-wine-800 text-white shadow-sm' : 'text-ink-soft hover:bg-wine-50 hover:text-wine-800',
    );

  if (variant === 'mobile') {
    return (
      <nav className="mb-4 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar lg:hidden" aria-label="Menu administrativo">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={cn(linkClass(item.href), 'px-3 py-2 text-xs')} aria-current={isActive(item.href) ? 'page' : undefined}>
            <item.icon className="h-3.5 w-3.5" aria-hidden />
            {item.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-1" aria-label="Menu administrativo">
      {NAV.map((item) => (
        <Link key={item.href} href={item.href} className={linkClass(item.href)} aria-current={isActive(item.href) ? 'page' : undefined}>
          <item.icon className="h-4 w-4" aria-hidden />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
