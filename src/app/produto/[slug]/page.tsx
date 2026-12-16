import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, CreditCard, RefreshCcw, Truck } from 'lucide-react';
import { Breadcrumbs } from '@/components/store/Breadcrumbs';
import { FrequentlyBought, type BoughtItem } from '@/components/store/FrequentlyBought';
import { ProductGallery } from '@/components/store/ProductGallery';
import { ProductPurchasePanel } from '@/components/store/ProductPurchasePanel';
import { ProductSection } from '@/components/store/ProductSection';
import { RecentlyViewedSection, RecentlyViewedTracker } from '@/components/store/RecentlyViewed';
import { ReviewForm } from '@/components/store/ReviewForm';
import { Stars } from '@/components/ui/Stars';
import { getSessionUser } from '@/lib/auth';
import { pricingFromSettings } from '@/lib/pricing';
import { getProductDetail } from '@/lib/queries';
import { getSettings } from '@/lib/settings';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatDatePt, truncate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  if (!product) return { title: 'Produto não encontrado' };
  const settings = await getSettings();
  const title = product.seoTitle || product.name;
  const description = product.seoDescription || product.shortDescription || truncate(product.description ?? '', 158);
  const image = product.images[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: `/produto/${product.slug}` },
    openGraph: {
      title: `${product.name} | ${settings.store_name}`,
      description,
      url: `/produto/${product.slug}`,
      type: 'website',
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
  };
}

async function hasPurchasedProduct(userId: string, email: string | null, productId: string): Promise<boolean> {
  try {
    const admin = createAdminClient();
    const { data: byUser } = await admin
      .from('store_orders')
      .select('id, store_order_items!inner(product_id)')
      .eq('payment_status', 'paid')
      .eq('user_id', userId)
      .eq('store_order_items.product_id', productId)
      .limit(1);
    if (byUser && byUser.length > 0) return true;
    if (email) {
      const { data: byEmail } = await admin
        .from('store_orders')
        .select('id, store_order_items!inner(product_id)')
        .eq('payment_status', 'paid')
        .ilike('customer_email', email)
        .eq('store_order_items.product_id', productId)
        .limit(1);
      if (byEmail && byEmail.length > 0) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  if (!product) notFound();

  const [settings, session] = await Promise.all([getSettings(), getSessionUser().catch(() => null)]);
  const pricing = pricingFromSettings(settings);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const purchased = session ? await hasPurchasedProduct(session.id, session.email, product.id) : false;

  const defaultVariant = product.variants.find((v) => v.stockQuantity > 0) ?? product.variants[0] ?? null;
  const image = product.images[0]?.url ?? null;

  const favoriteItem = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    image,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    variantId: defaultVariant?.id ?? null,
    variantLabel: defaultVariant?.label ?? null,
    stockQuantity: product.stockQuantity,
    categoryName: product.categoryName,
  };
  const compareItem = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    image,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    categoryName: product.categoryName,
    brandName: product.brandName,
    stockQuantity: product.stockQuantity,
    variantId: defaultVariant?.id ?? null,
    variantLabel: defaultVariant?.label ?? null,
    installmentText: product.installmentText,
    ratingAvg: product.ratingAvg,
    ratingCount: product.ratingCount,
    discountPercent: product.discountPercent,
  };

  const boughtItems: BoughtItem[] = [
    {
      id: product.id,
      name: product.name,
      slug: product.slug,
      image,
      price: defaultVariant?.price ?? product.price,
      variantId: defaultVariant?.id ?? null,
      variantLabel: defaultVariant?.label ?? null,
      stockQuantity: defaultVariant?.stockQuantity ?? 0,
    },
    ...product.frequentlyBought.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      image: p.image,
      price: p.price,
      variantId: p.defaultVariantId,
      variantLabel: p.defaultVariantLabel,
      stockQuantity: p.stockQuantity,
    })),
  ];

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((i) => i.url),
    description: product.shortDescription ?? product.description ?? undefined,
    sku: product.sku ?? undefined,
    category: product.categoryName,
    brand: product.brandName ? { '@type': 'Brand', name: product.brandName } : undefined,
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/produto/${product.slug}`,
      priceCurrency: 'BRL',
      price: product.price.toFixed(2),
      availability: product.stockQuantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: settings.store_name },
    },
    ...(product.ratingCount > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.ratingAvg, reviewCount: product.ratingCount } }
      : {}),
    ...(product.reviews.length > 0
      ? {
          review: product.reviews.slice(0, 5).map((r) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.authorName },
            datePublished: r.createdAt.slice(0, 10),
            reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
            name: r.title ?? undefined,
            reviewBody: r.comment,
          })),
        }
      : {}),
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: product.categoryName, item: `${siteUrl}/categoria/${product.categorySlug}` },
      { '@type': 'ListItem', position: 3, name: product.name, item: `${siteUrl}/produto/${product.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }} />

      <RecentlyViewedTracker
        item={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          image,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          categoryName: product.categoryName,
        }}
      />

      <Breadcrumbs
        items={[
          { label: 'Início', href: '/' },
          { label: product.categoryName, href: `/categoria/${product.categorySlug}` },
          { label: product.name },
        ]}
      />

      <section className="container-page pt-6">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <ProductGallery images={product.images} productName={product.name} discountPercent={product.discountPercent} />
          <ProductPurchasePanel
            productId={product.id}
            productName={product.name}
            productSlug={product.slug}
            basePrice={product.price}
            baseCompareAtPrice={product.compareAtPrice}
            baseDiscountPercent={product.discountPercent}
            variants={product.variants}
            pricing={pricing}
            lowStockThreshold={settings.low_stock_threshold}
            favoriteItem={favoriteItem}
            compareItem={compareItem}
            whatsapp={settings.whatsapp}
          />
        </div>
      </section>

      {product.frequentlyBought.length > 0 && (
        <section className="container-page pt-8">
          <FrequentlyBought items={boughtItems} />
        </section>
      )}

      <section className="container-page py-8">
        <div className="grid gap-6 lg:grid-cols-[1.35fr,0.65fr]">
          <div className="card p-6 sm:p-8">
            <h2 className="font-display text-2xl text-ink">Sobre este produto</h2>
            {product.shortDescription && (
              <p className="mt-3 text-[15px] font-medium leading-relaxed text-ink-soft">{product.shortDescription}</p>
            )}
            {product.description && product.description !== product.shortDescription && (
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{product.description}</div>
            )}
            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              Em caso de dúvidas sobre modo de uso, composição ou cuidados, fale com o nosso atendimento pelo WhatsApp antes de finalizar a compra.
            </p>
            <dl className="mt-6 grid gap-4 border-t border-wine-900/5 pt-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Categoria</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  <Link href={`/categoria/${product.categorySlug}`} className="hover:text-wine-800">
                    {product.categoryName}
                  </Link>
                </dd>
              </div>
              {product.brandName && (
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Marca</dt>
                  <dd className="mt-0.5 font-medium text-ink">{product.brandName}</dd>
                </div>
              )}
              {product.sku && (
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Código</dt>
                  <dd className="mt-0.5 font-medium text-ink">{product.sku}</dd>
                </div>
              )}
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Peso estimado</dt>
                <dd className="mt-0.5 font-medium text-ink">{product.weightGrams} g</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-display text-lg text-ink">
                <Truck className="h-5 w-5 text-wine-700" aria-hidden /> Entrega e discrição
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
                <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> Embalagem externa neutra, sem imagens ou descrição do conteúdo.</li>
                <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> Entrega local em Barreiras (BA) e envio para todo o Brasil.</li>
                <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> Frete grátis acima de R$ {Number(settings.free_shipping_threshold).toFixed(0)} na entrega local de Barreiras (BA).</li>
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-display text-lg text-ink">
                <RefreshCcw className="h-5 w-5 text-wine-700" aria-hidden /> Trocas e devoluções
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Por questões de higiene e segurança, não realizamos trocas de produtos íntimos e lingeries, exceto em caso exclusivo de defeito de fabricação (art. 18 do CDC).
              </p>
              <Link href="/trocas-e-devolucoes" className="link-soft mt-2 inline-block text-sm font-semibold">
                Ver política completa
              </Link>
            </div>
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-display text-lg text-ink">
                <CreditCard className="h-5 w-5 text-wine-700" aria-hidden /> Pagamento seguro
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Pix ou cartão de crédito em até {pricing.maxInstallments}x pelo Checkout Integrado da InfinitePay. O pedido é liberado somente após a confirmação oficial do pagamento.
              </p>
            </div>
          </div>
        </div>
      </section>

      {product.complementary.length > 0 && (
        <ProductSection
          eyebrow="Combina com você"
          title="Produtos complementares"
          subtitle="Escolhas que combinam com este produto para completar sua experiência."
          products={product.complementary}
        />
      )}

      <section className="container-page py-8" id="avaliacoes">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Avaliações</p>
            <h2 className="section-title mt-1">O que dizem quem comprou</h2>
          </div>
          {product.ratingCount > 0 ? (
            <div className="flex items-center gap-2 text-sm text-ink-soft">
              <Stars value={product.ratingAvg} />
              <span className="font-semibold">{product.ratingAvg.toFixed(1)}</span>
              <span className="text-ink-muted">
                ({product.ratingCount} {product.ratingCount === 1 ? 'avaliação' : 'avaliações'})
              </span>
            </div>
          ) : (
            <span className="badge-muted">Sem avaliações ainda</span>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.35fr,0.65fr]">
          <div className="space-y-3">
            {product.reviews.length === 0 ? (
              <div className="card p-6 text-sm leading-relaxed text-ink-muted">
                Este produto ainda não recebeu avaliações. Se você já comprou, sua opinião pode ajudar outras pessoas. Todas as avaliações são moderadas e apenas clientes cadastrados podem enviar.
              </div>
            ) : (
              product.reviews.map((review) => (
                <article key={review.id} className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Stars value={review.rating} size="sm" />
                      <span className="text-sm font-semibold text-ink">{review.authorName}</span>
                      {review.isVerifiedPurchase && (
                        <span className="badge-success">
                          <Check className="h-3 w-3" aria-hidden /> Compra verificada
                        </span>
                      )}
                    </div>
                    <time className="text-xs text-ink-muted" dateTime={review.createdAt}>
                      {formatDatePt(review.createdAt)}
                    </time>
                  </div>
                  {review.title && <h3 className="mt-2 text-sm font-semibold text-ink">{review.title}</h3>}
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{review.comment}</p>
                </article>
              ))
            )}
          </div>

          <div>
            <ReviewForm
              productId={product.id}
              isLoggedIn={Boolean(session)}
              hasPurchased={purchased}
              loginHref={`/entrar?next=${encodeURIComponent(`/produto/${product.slug}#avaliacoes`)}`}
            />
          </div>
        </div>
      </section>

      {product.related.length > 0 && (
        <ProductSection
          eyebrow="Relacionados"
          title="Você também pode gostar"
          products={product.related}
          href={`/categoria/${product.categorySlug}`}
          linkLabel={`Ver mais em ${product.categoryName}`}
        />
      )}

      <RecentlyViewedSection excludeId={product.id} />
    </>
  );
}
