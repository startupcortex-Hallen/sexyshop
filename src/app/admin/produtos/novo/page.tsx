import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '@/components/admin/ProductForm';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Novo produto' };

export default async function NewProductPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const [{ data: categories }, { data: brands }] = await Promise.all([
    admin.from('store_categories').select('id, name').order('position', { ascending: true }).order('name'),
    admin.from('store_brands').select('id, name').order('name'),
  ]);

  return (
    <div>
      <div className="mb-5">
        <Link href="/admin/produtos" className="inline-flex items-center gap-1 text-xs font-semibold text-wine-800 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Produtos
        </Link>
        <h1 className="mt-2 font-display text-3xl text-ink">Novo produto</h1>
        <p className="mt-1 text-sm text-ink-muted">Cadastre o produto, variações, estoque real e imagens. Você pode salvar como inativo e publicar depois.</p>
      </div>
      <ProductForm product={null} categories={categories ?? []} brands={brands ?? []} />
    </div>
  );
}
