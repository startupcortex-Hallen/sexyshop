'use client';

import Link from 'next/link';
import { useActionState, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import { saveProduct } from '@/app/admin/actions';
import { toast } from '@/lib/toast-store';
import { slugify } from '@/lib/utils';
import { SmartImage } from '@/components/ui/SmartImage';

export interface ProductFormImage {
  url: string;
  alt: string;
}

export interface ProductFormVariant {
  key: string;
  id?: string | null;
  option_type: string;
  option_value: string;
  price_override: string;
  compare_at_override: string;
  stock_quantity: string;
  sku: string;
  is_active: boolean;
}

export interface ProductFormValues {
  id?: string;
  name: string;
  slug: string;
  category_id: string;
  brand_id: string;
  short_description: string;
  description: string;
  price: string;
  compare_at_price: string;
  sku: string;
  weight_grams: string;
  is_active: boolean;
  is_featured: boolean;
  is_recommended: boolean;
  seo_title: string;
  seo_description: string;
  images: ProductFormImage[];
  variants: ProductFormVariant[];
}

interface ProductFormProps {
  product: ProductFormValues | null;
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  newlyCreated?: boolean;
}

let variantSeq = 1;
function newVariantKey() {
  variantSeq += 1;
  return `v-${Date.now()}-${variantSeq}`;
}

function emptyProduct(categoryId: string): ProductFormValues {
  return {
    name: '',
    slug: '',
    category_id: categoryId,
    brand_id: '',
    short_description: '',
    description: '',
    price: '',
    compare_at_price: '',
    sku: '',
    weight_grams: '500',
    is_active: true,
    is_featured: false,
    is_recommended: false,
    seo_title: '',
    seo_description: '',
    images: [],
    variants: [
      {
        key: newVariantKey(),
        id: null,
        option_type: 'Opção',
        option_value: 'Padrão',
        price_override: '',
        compare_at_override: '',
        stock_quantity: '0',
        sku: '',
        is_active: true,
      },
    ],
  };
}

export function ProductForm({ product, categories, brands, newlyCreated = false }: ProductFormProps) {
  const [values, setValues] = useState<ProductFormValues>(() => product ?? emptyProduct(categories[0]?.id ?? ''));
  const [slugTouched, setSlugTouched] = useState(Boolean(product?.slug));
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [state, formAction, pending] = useActionState(saveProduct, null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const patch = (partial: Partial<ProductFormValues>) => setValues((prev) => ({ ...prev, ...partial }));

  const updateNamed = (key: 'name' | 'slug' | 'sku' | 'seo_title', value: string) => {
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'name' && !slugTouched) next.slug = slugify(value);
      if (key === 'slug') setSlugTouched(true);
      return next;
    });
  };

  const addImageUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    if (values.images.length >= 8) {
      toast('Máximo de 8 imagens por produto.', 'error');
      return;
    }
    if (!/^(https?:\/\/|\/)/i.test(url)) {
      toast('Informe uma URL completa (https://...) ou um caminho interno iniciado por /.', 'error');
      return;
    }
    patch({ images: [...values.images, { url, alt: '' }] });
    setUrlInput('');
  };

  const uploadFile = async (file: File | null) => {
    if (!file) return;
    if (values.images.length >= 8) {
      toast('Máximo de 8 imagens por produto.', 'error');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? 'Falha no upload da imagem.', 'error');
        return;
      }
      patch({ images: [...values.images, { url: data.url as string, alt: '' }] });
      toast('Imagem enviada.');
    } catch {
      toast('Falha no upload da imagem.', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const moveImage = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= values.images.length) return;
    const next = [...values.images];
    [next[index], next[target]] = [next[target], next[index]];
    patch({ images: next });
  };

  const addVariant = () => {
    patch({
      variants: [
        ...values.variants,
        {
          key: newVariantKey(),
          id: null,
          option_type: values.variants[0]?.option_type || 'Opção',
          option_value: '',
          price_override: '',
          compare_at_override: '',
          stock_quantity: '0',
          sku: '',
          is_active: true,
        },
      ],
    });
  };

  const updateVariant = (key: string, partial: Partial<ProductFormVariant>) => {
    patch({ variants: values.variants.map((v) => (v.key === key ? { ...v, ...partial } : v)) });
  };

  const removeVariant = (key: string) => {
    if (values.variants.length <= 1) {
      toast('O produto precisa de ao menos uma variação.', 'error');
      return;
    }
    patch({ variants: values.variants.filter((v) => v.key !== key) });
  };

  const toNumberOrNull = (raw: string): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  };

  const payload = useMemo(
    () =>
      JSON.stringify({
        id: values.id ?? null,
        name: values.name,
        slug: values.slug || slugify(values.name),
        category_id: values.category_id,
        brand_id: values.brand_id || null,
        short_description: values.short_description,
        description: values.description,
        price: toNumberOrNull(values.price) ?? 0,
        compare_at_price: toNumberOrNull(values.compare_at_price),
        sku: values.sku,
        weight_grams: Math.round(toNumberOrNull(values.weight_grams) ?? 500),
        is_active: values.is_active,
        is_featured: values.is_featured,
        is_recommended: values.is_recommended,
        seo_title: values.seo_title,
        seo_description: values.seo_description,
        images: values.images.filter((i) => i.url.trim()).map((i) => ({ url: i.url.trim(), alt: i.alt.trim() || null })),
        variants: values.variants.map((v) => ({
          id: v.id ?? null,
          option_type: v.option_type.trim() || 'Opção',
          option_value: v.option_value.trim() || 'Padrão',
          price_override: toNumberOrNull(v.price_override),
          compare_at_override: toNumberOrNull(v.compare_at_override),
          stock_quantity: Math.max(0, Math.round(toNumberOrNull(v.stock_quantity) ?? 0)),
          sku: v.sku.trim() || null,
          is_active: v.is_active,
        })),
      }),
    [values],
  );

  const totalStock = values.variants.filter((v) => v.is_active).reduce((sum, v) => sum + Math.max(0, Math.round(Number(v.stock_quantity) || 0)), 0);

  return (
    <form action={formAction} className="space-y-5 pb-24">
      <input type="hidden" name="payload" value={payload} />

      {newlyCreated && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
          Produto criado com sucesso! Continue editando ou volte para a lista.
        </p>
      )}
      {state?.error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700" role="alert">
          {state.error}
        </p>
      )}
      {state?.ok && state.message && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
          {state.message}
        </p>
      )}

      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-xl text-ink">Informações do produto</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-6">
          <div className="sm:col-span-4">
            <label htmlFor="p-name" className="label">Nome do produto *</label>
            <input id="p-name" value={values.name} onChange={(e) => updateNamed('name', e.target.value)} required className="input" placeholder="Ex.: Gel excitante Sedenta 18g" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="p-sku" className="label">SKU / código</label>
            <input id="p-sku" value={values.sku} onChange={(e) => updateNamed('sku', e.target.value)} className="input" placeholder="BSS-001" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="p-slug" className="label">Slug (URL) *</label>
            <input
              id="p-slug"
              value={values.slug}
              onChange={(e) => {
                setSlugTouched(true);
                patch({ slug: slugify(e.target.value) });
              }}
              required
              className="input font-mono text-xs"
              placeholder="nome-do-produto"
            />
            <p className="mt-1 text-[11px] text-ink-muted">Endereço: /produto/{values.slug || 'nome-do-produto'}</p>
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="p-category" className="label">Categoria *</label>
            <select id="p-category" value={values.category_id} onChange={(e) => patch({ category_id: e.target.value })} required className="select">
              <option value="">Selecione…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="p-brand" className="label">Marca</label>
            <select id="p-brand" value={values.brand_id} onChange={(e) => patch({ brand_id: e.target.value })} className="select">
              <option value="">Sem marca</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="p-weight" className="label">Peso (gramas)</label>
            <input id="p-weight" type="number" min={1} value={values.weight_grams} onChange={(e) => patch({ weight_grams: e.target.value })} className="input" />
          </div>
          <div className="sm:col-span-6">
            <label htmlFor="p-short" className="label">Descrição curta</label>
            <textarea id="p-short" value={values.short_description} onChange={(e) => patch({ short_description: e.target.value })} maxLength={400} className="textarea min-h-[72px]" placeholder="Resumo exibido no catálogo e na busca (até 400 caracteres)" />
          </div>
          <div className="sm:col-span-6">
            <label htmlFor="p-desc" className="label">Descrição completa</label>
            <textarea id="p-desc" value={values.description} onChange={(e) => patch({ description: e.target.value })} className="textarea min-h-[160px]" placeholder="Texto completo exibido na página do produto" />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 rounded-2xl bg-cream p-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={values.is_active} onChange={(e) => patch({ is_active: e.target.checked })} className="h-4 w-4 accent-wine-800" /> Ativo na loja
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={values.is_featured} onChange={(e) => patch({ is_featured: e.target.checked })} className="h-4 w-4 accent-wine-800" /> Destaque na home
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={values.is_recommended} onChange={(e) => patch({ is_recommended: e.target.checked })} className="h-4 w-4 accent-wine-800" /> Recomendado
          </label>
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-ink">Preços e variações</h2>
            <p className="mt-1 text-xs text-ink-muted">
              O estoque do produto é a soma das variações ativas. Estoque total atual: <strong className="text-ink">{totalStock} unidade(s)</strong>.
            </p>
          </div>
          <button type="button" onClick={addVariant} className="btn-outline btn-sm px-3.5 py-2">
            <Plus className="h-3.5 w-3.5" aria-hidden /> Adicionar variação
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-price" className="label">Preço de venda (R$) *</label>
            <input id="p-price" value={values.price} onChange={(e) => patch({ price: e.target.value })} required inputMode="decimal" className="input" placeholder="0.00" />
          </div>
          <div>
            <label htmlFor="p-compare" className="label">Preço &quot;de&quot; (riscado, opcional)</label>
            <input id="p-compare" value={values.compare_at_price} onChange={(e) => patch({ compare_at_price: e.target.value })} inputMode="decimal" className="input" placeholder="Deixe vazio se não houver oferta" />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {values.variants.map((variant, index) => (
            <div key={variant.key} className="rounded-2xl border border-wine-900/10 bg-cream/60 p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-ink-muted">Variação {index + 1}</span>
                <div className="flex items-center gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5 text-xs text-ink-soft">
                    <input type="checkbox" checked={variant.is_active} onChange={(e) => updateVariant(variant.key, { is_active: e.target.checked })} className="h-3.5 w-3.5 accent-wine-800" /> Ativa
                  </label>
                  <button type="button" onClick={() => removeVariant(variant.key)} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-rose-50 hover:text-rose-600" aria-label="Remover variação">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-2">
                  <label className="label text-[10px]">Tipo</label>
                  <input value={variant.option_type} onChange={(e) => updateVariant(variant.key, { option_type: e.target.value })} className="input py-2.5" placeholder="Cor, Sabor..." />
                </div>
                <div className="sm:col-span-2">
                  <label className="label text-[10px]">Opção</label>
                  <input value={variant.option_value} onChange={(e) => updateVariant(variant.key, { option_value: e.target.value })} className="input py-2.5" placeholder="Padrão" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label text-[10px]">Preço próprio</label>
                  <input value={variant.price_override} onChange={(e) => updateVariant(variant.key, { price_override: e.target.value })} className="input py-2.5" inputMode="decimal" placeholder="Opcional" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label text-[10px]">Preço &quot;de&quot;</label>
                  <input value={variant.compare_at_override} onChange={(e) => updateVariant(variant.key, { compare_at_override: e.target.value })} className="input py-2.5" inputMode="decimal" placeholder="Opcional" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label text-[10px]">Estoque *</label>
                  <input value={variant.stock_quantity} onChange={(e) => updateVariant(variant.key, { stock_quantity: e.target.value })} className="input py-2.5" inputMode="numeric" placeholder="0" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label text-[10px]">SKU</label>
                  <input value={variant.sku} onChange={(e) => updateVariant(variant.key, { sku: e.target.value })} className="input py-2.5" placeholder="Opcional" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-ink">Imagens ({values.images.length}/8)</h2>
            <p className="mt-1 text-xs text-ink-muted">A primeira imagem é a principal. Envie arquivos (até 5 MB) ou informe uma URL.</p>
          </div>
          <label className="btn-outline btn-sm inline-flex cursor-pointer items-center gap-2 px-3.5 py-2">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Upload className="h-3.5 w-3.5" aria-hidden />}
            {uploading ? 'Enviando…' : 'Enviar imagem'}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => void uploadFile(e.target.files?.[0] ?? null)}
              disabled={uploading}
            />
          </label>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} className="input flex-1" placeholder="https://... (URL da imagem)" />
          <button type="button" onClick={addImageUrl} className="btn-dark btn-sm h-[46px] px-4">
            <ImagePlus className="h-3.5 w-3.5" aria-hidden /> Adicionar URL
          </button>
        </div>

        {values.images.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {values.images.map((image, index) => (
              <div key={`${image.url}-${index}`} className="flex gap-3 rounded-2xl border border-wine-900/10 bg-cream/60 p-3">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-blush">
                  <SmartImage src={image.url} alt={image.alt || `Imagem ${index + 1}`} fill sizes="96px" className="object-cover" />
                  {index === 0 && <span className="badge-wine absolute left-1.5 top-1.5">Principal</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <label className="label text-[10px]">Texto alternativo (SEO)</label>
                  <input
                    value={image.alt}
                    onChange={(e) => {
                      const next = [...values.images];
                      next[index] = { ...next[index], alt: e.target.value };
                      patch({ images: next });
                    }}
                    className="input py-2 text-xs"
                    placeholder="Descrição da imagem"
                  />
                  <p className="mt-1 truncate text-[10px] text-ink-muted" title={image.url}>
                    {image.url}
                  </p>
                  <div className="mt-1.5 flex gap-1">
                    <button type="button" onClick={() => moveImage(index, -1)} disabled={index === 0} className="btn-icon h-7 w-7" aria-label="Mover imagem para cima">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => moveImage(index, 1)} disabled={index === values.images.length - 1} className="btn-icon h-7 w-7" aria-label="Mover imagem para baixo">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => patch({ images: values.images.filter((_, i) => i !== index) })}
                      className="btn-icon h-7 w-7 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Remover imagem"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="font-display text-xl text-ink">SEO (opcional)</h2>
        <div className="mt-4 grid gap-4">
          <div>
            <label htmlFor="p-seo-title" className="label">Título SEO</label>
            <input id="p-seo-title" value={values.seo_title} onChange={(e) => updateNamed('seo_title', e.target.value)} maxLength={180} className="input" placeholder="Se vazio, usamos o nome do produto" />
          </div>
          <div>
            <label htmlFor="p-seo-desc" className="label">Descrição SEO</label>
            <textarea id="p-seo-desc" value={values.seo_description} onChange={(e) => patch({ seo_description: e.target.value })} maxLength={320} className="textarea min-h-[70px]" placeholder="Resumo para mecanismos de busca (até 160 caracteres recomendados)" />
          </div>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-wine-900/10 bg-white/95 px-4 py-3 backdrop-blur md:bottom-0 lg:left-64">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <Link href="/admin/produtos" className="btn-ghost btn-sm">
            Cancelar
          </Link>
          <button type="submit" disabled={pending || uploading} className="btn-primary btn-sm px-6 py-2.5">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            {pending ? 'Salvando…' : 'Salvar produto'}
          </button>
        </div>
      </div>
    </form>
  );
}
