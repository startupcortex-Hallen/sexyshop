import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { ProductForm, type ProductFormValues } from '@/components/admin/ProductForm';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Editar produto' };

const numStr = (value: unknown) => (value === null || value === undefined ? '' : String(Number(value)));

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const admin = createAdminClient();

  const [{ data: product }, { data: categories }, { data: brands }] = await Promise.all([
    admin
      .from('store_products')
      .select(
        '*, store_product_images(id, url, alt, position, is_primary), store_product_variants(id, option_type, option_value, price_override, compare_at_override, stock_quantity, sku, is_active, position)',
      )
      .eq('id', id)
      .maybeSingle(),
    admin.from('store_categories').select('id, name').order('position', { ascending: true }).order('name'),
    admin.from('store_brands').select('id, name').order('name'),
  ]);

  if (!product) notFound();

  const values: ProductFormValues = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    category_id: product.category_id,
    brand_id: product.brand_id ?? '',
    short_description: product.short_description ?? '',
    description: product.description ?? '',
    price: numStr(product.price),
    compare_at_price: numStr(product.compare_at_price),
    sku: product.sku ?? '',
    weight_grams: String(product.weight_grams ?? 500),
    is_active: Boolean(product.is_active),
    is_featured: Boolean(product.is_featured),
    is_recommended: Boolean(product.is_recommended),
    seo_title: product.seo_title ?? '',
    seo_description: product.seo_description ?? '',
    images: [...(product.store_product_images ?? [])]
      .sort((a: any, b: any) => Number(a.position) - Number(b.position))
      .map((image: any) => ({ url: image.url, alt: image.alt ?? '' })),
    variants: [...(product.store_product_variants ?? [])]
      .sort((a: any, b: any) => Number(a.position) - Number(b.position))
      .map((variant: any) => ({
        key: variant.id,
        id: variant.id,
        option_type: variant.option_type,
        option_value: variant.option_value,
        price_override: numStr(variant.price_override),
        compare_at_override: numStr(variant.compare_at_override),
        stock_quantity: String(variant.stock_quantity ?? 0),
        sku: variant.sku ?? '',
        is_active: Boolean(variant.is_active),
      })),
  };

  const newlyCreated = (Array.isArray(sp.novo) ? sp.novo[0] : sp.novo) === '1';

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin/produtos" className="inline-flex items-center gap-1 text-xs font-semibold text-wine-800 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Produtos
          </Link>
          <h1 className="mt-2 line-clamp-2 font-display text-3xl text-ink">{product.name}</h1>
          <p className="mt-1 text-sm text-ink-muted">Vendas realizadas: {product.sales_count} · Estoque atual: {product.stock_quantity} unidade(s)</p>
        </div>
        <Link href={`/produto/${product.slug}`} target="_blank" className="btn-outline btn-sm py-2.5">
          <ExternalLink className="h-4 w-4" aria-hidden /> Ver na loja
        </Link>
      </div>
      <ProductForm product={values} categories={categories ?? []} brands={brands ?? []} newlyCreated={newlyCreated} />
    </div>
  );
}
