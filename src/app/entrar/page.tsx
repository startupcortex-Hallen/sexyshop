import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthForms } from '@/components/store/AuthForms';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Entrar ou criar conta',
  description: 'Acesse sua conta na Barreiras Sex Shop by Universo Íntimo.',
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const session = await getSessionUser().catch(() => null);
  const rawNext = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  const next = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/conta';
  if (session) redirect(next);

  const erro = Array.isArray(sp.erro) ? sp.erro[0] : sp.erro;
  const initialNotice = erro === 'link-invalido' ? 'O link de confirmação expirou ou é inválido. Tente novamente.' : null;

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-md">
        <AuthForms next={next} initialNotice={initialNotice} />
      </div>
    </div>
  );
}
