import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const nextParam = url.searchParams.get('next') || '/conta';
  const safeNext = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/conta';

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
    } catch {
      // cai no redirecionamento de erro abaixo
    }
  }
  return NextResponse.redirect(new URL('/entrar?erro=link-invalido', url.origin));
}
