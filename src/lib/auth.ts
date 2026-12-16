import { createClient } from './supabase/server';
import { createAdminClient } from './supabase/admin';

export interface SessionUser {
  id: string;
  email: string | null;
  profile: {
    full_name: string | null;
    phone: string | null;
    role: 'customer' | 'admin';
  } | null;
  customerId: string | null;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const admin = createAdminClient();
    const [profileRes, customerRes] = await Promise.all([
      admin.from('store_profiles').select('full_name, phone, role').eq('id', user.id).maybeSingle(),
      admin.from('store_customers').select('id').eq('user_id', user.id).order('created_at', { ascending: true }).limit(1).maybeSingle(),
    ]);

    return {
      id: user.id,
      email: user.email ?? null,
      profile: profileRes.data
        ? {
            full_name: profileRes.data.full_name ?? null,
            phone: profileRes.data.phone ?? null,
            role: profileRes.data.role === 'admin' ? 'admin' : 'customer',
          }
        : null,
      customerId: customerRes.data?.id ?? null,
    };
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new Error('NAO_AUTENTICADO');
  return user;
}

export async function getAdminSession() {
  const user = await getSessionUser();
  if (!user) return { user: null, admin: null, isAdmin: false as const };
  return { user, admin: createAdminClient(), isAdmin: user.profile?.role === 'admin' };
}

export async function assertAdmin() {
  const session = await getAdminSession();
  if (!session.user) throw new Error('NAO_AUTENTICADO');
  if (!session.user.profile || session.user.profile.role !== 'admin') throw new Error('SEM_PERMISSAO');
  return { user: session.user, admin: createAdminClient() };
}
