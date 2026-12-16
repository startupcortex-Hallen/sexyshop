import { NextResponse } from 'next/server';
import { logAudit } from '@/lib/audit';
import { getSessionUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 5 * 1024 * 1024;
const MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export async function POST(request: Request) {
  const session = await getSessionUser().catch(() => null);
  if (!session) return NextResponse.json({ error: 'Faça login para continuar.' }, { status: 401 });
  if (session.profile?.role !== 'admin') return NextResponse.json({ error: 'Acesso restrito.' }, { status: 403 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Envio inválido.' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'Selecione uma imagem.' }, { status: 400 });
  if (file.size <= 0) return NextResponse.json({ error: 'Arquivo vazio.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Imagem maior que 5 MB.' }, { status: 413 });
  const ext = MIME_EXT[file.type];
  if (!ext) return NextResponse.json({ error: 'Formato inválido. Use JPG, PNG, WEBP ou AVIF.' }, { status: 415 });

  try {
    const admin = createAdminClient();
    const buffer = Buffer.from(await file.arrayBuffer());
    const objectPath = `products/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

    const { error } = await admin.storage.from('store-products').upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
      cacheControl: '31536000',
    });
    if (error) {
      return NextResponse.json({ error: `Falha no upload: ${error.message}` }, { status: 500 });
    }

    const { data } = admin.storage.from('store-products').getPublicUrl(objectPath);
    await logAudit({
      actorId: session.id,
      actorEmail: session.email,
      action: 'image_uploaded',
      entity: 'storage',
      entityId: objectPath,
      details: { size: file.size, type: file.type },
    });
    return NextResponse.json({ url: data.publicUrl });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Falha no upload.' }, { status: 500 });
  }
}
