import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ExternalLink, LogOut, ShieldAlert } from 'lucide-react';
import { signOutAction } from '@/app/entrar/actions';
import { AdminNav } from '@/components/admin/AdminNav';
import { getAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'Painel administrativo', template: '%s | Admin' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session.user) redirect('/entrar?next=/admin');

  if (!session.isAdmin) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <ShieldAlert className="h-8 w-8" aria-hidden />
        </span>
        <h1 className="mt-4 font-display text-3xl text-ink">Acesso restrito</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          Esta área é exclusiva para administradores da loja. Entre com uma conta autorizada para continuar.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn-outline">
            Voltar à loja
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="btn-primary">
              Sair e entrar com outra conta
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-6 space-y-4">
            <div className="rounded-2xl bg-wine-950 p-4 text-white">
              <p className="font-display text-xl leading-none">Painel</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-rosegold">Barreiras Sex Shop</p>
              <p className="mt-3 truncate text-[11px] text-blush/70">{session.user.email}</p>
            </div>
            <AdminNav variant="desktop" />
            <div className="space-y-1 border-t border-wine-900/10 pt-3">
              <Link href="/" target="_blank" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-soft transition hover:bg-wine-50">
                <ExternalLink className="h-4 w-4" aria-hidden /> Ver loja
              </Link>
              <form action={signOutAction}>
                <button type="submit" className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-soft transition hover:bg-rose-50 hover:text-rose-700">
                  <LogOut className="h-4 w-4" aria-hidden /> Sair
                </button>
              </form>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
            <div className="rounded-xl bg-wine-950 px-3.5 py-2 text-white">
              <span className="font-display text-lg">Painel</span>{' '}
              <span className="text-[10px] font-bold uppercase tracking-widest text-rosegold">Admin</span>
            </div>
            <div className="flex items-center gap-1">
              <Link href="/" target="_blank" className="btn-icon" aria-label="Ver loja">
                <ExternalLink className="h-4 w-4" />
              </Link>
              <form action={signOutAction}>
                <button type="submit" className="btn-icon" aria-label="Sair">
                  <LogOut className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
          <AdminNav variant="mobile" />
          {children}
        </div>
      </div>
    </div>
  );
}
