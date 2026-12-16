import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Acesso restrito' };

export default function AdminNoAccessPage() {
  // O layout administrativo exibe a tela "Acesso restrito" para quem nao e admin.
  redirect('/admin');
}
