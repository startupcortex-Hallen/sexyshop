import { requireAdminPage } from '@/lib/admin-guard';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { ReviewActions, ReviewStars } from '@/components/admin/AdminActionButtons';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatDateTimePt } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Avaliações' };

export default async function AdminReviewsPage() {
  await requireAdminPage();
  const admin = createAdminClient();
  const { data } = await admin
    .from('store_reviews')
    .select('*, store_products(name, slug)')
    .order('created_at', { ascending: false })
    .limit(200);
  const reviews = [...(data ?? [])].sort((a: any, b: any) => Number(a.is_approved) - Number(b.is_approved));
  const pending = reviews.filter((review: any) => !review.is_approved).length;
  const approved = reviews.length - pending;

  return (
    <div>
      <div className="mb-5">
        <p className="eyebrow">Confiança</p>
        <h1 className="mt-1 font-display text-3xl text-ink">Avaliações</h1>
        <p className="mt-1 text-sm text-ink-muted">
          {pending} aguardando moderação · {approved} publicada(s). Somente avaliações reais enviadas por clientes cadastrados aparecem aqui — compras pagas recebem o selo de compra verificada automaticamente.
        </p>
      </div>

      <div className="mb-5 flex items-start gap-2 rounded-2xl border border-wine-900/5 bg-white/70 p-4 text-xs leading-relaxed text-ink-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-wine-700" aria-hidden />
        <span>
          Nada é publicado automaticamente: aprove apenas avaliações legítimas. A nota média do produto é recalculada no banco somente com avaliações aprovadas. Não há avaliações fictícias, estoque fictício ou contadores artificiais em nenhuma parte da loja.
        </span>
      </div>

      <div className="space-y-3">
        {reviews.length === 0 && (
          <p className="card p-6 text-sm text-ink-muted">Nenhuma avaliação recebida ainda. Quando clientes cadastrados avaliarem produtos, elas aparecerão aqui para moderação.</p>
        )}
        {reviews.map((review: any) => {
          const product = Array.isArray(review.store_products) ? review.store_products[0] : review.store_products;
          return (
            <article key={review.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <ReviewStars rating={Number(review.rating)} />
                    <span className="text-sm font-semibold text-ink">{review.author_name}</span>
                    <span className={review.is_approved ? 'badge-success' : 'badge bg-amber-100 text-amber-800'}>
                      {review.is_approved ? 'Publicada' : 'Pendente'}
                    </span>
                    {review.is_verified_purchase && (
                      <span className="badge-rose">
                        <ShieldCheck className="h-3 w-3" aria-hidden /> Compra verificada
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    {formatDateTimePt(review.created_at)} · Produto:{' '}
                    {product ? (
                      <Link href={`/produto/${product.slug}`} target="_blank" className="font-semibold text-wine-800 hover:underline">
                        {product.name}
                      </Link>
                    ) : (
                      'produto removido'
                    )}
                  </p>
                </div>
                <ReviewActions id={review.id} approved={Boolean(review.is_approved)} />
              </div>
              {review.title && <h2 className="mt-3 text-sm font-semibold text-ink">{review.title}</h2>}
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{review.comment}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
