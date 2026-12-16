import { redirect } from 'next/navigation';
import { getAdminSession } from './auth';

// Toda pagina administrativa chama esta guarda antes de qualquer consulta.
// O layout tambem valida, mas cada pagina precisa se proteger porque o Next
// pode renderizar paginas em paralelo com o layout (streaming).
export async function requireAdminPage() {
  const session = await getAdminSession();
  if (!session.user) redirect('/entrar?next=/admin');
  if (!session.isAdmin) redirect('/admin/sem-acesso');
}
