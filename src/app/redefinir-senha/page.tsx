import type { Metadata } from 'next';
import Link from 'next/link';
import { ResetPasswordForm } from '@/components/store/ResetPasswordForm';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Redefinir senha',
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  const session = await getSessionUser().catch(() => null);

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-md">
        {session ? (
          <ResetPasswordForm />
        ) : (
          <div className="card p-8 text-center">
            <h1 className="font-display text-2xl text-ink">Link inválido ou expirado</h1>
            <p className="mt-2 text-sm text-ink-muted">Solicite um novo link de redefinição de senha na página de acesso.</p>
            <Link href="/entrar" className="btn-primary btn-sm mt-4">
              Ir para o login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
