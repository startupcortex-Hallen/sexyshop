'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  Check,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import type { CompareItem } from '@/lib/compare-store';
import type { FavoriteItem } from '@/lib/favorites-store';
import { toast } from '@/lib/toast-store';
import { calcDiscountPercent, cn, formatBRL, formatCep, round2 } from '@/lib/utils';
import { formatInstallments, pixPriceFor } from '@/lib/pricing';
import type { PricingConfig, ShippingQuoteOption, VariantDisplay } from '@/lib/types';
import { CompareButton, FavoriteButton } from './ProductCardActions';

interface ProductPurchasePanelProps {
  productId: string;
  productName: string;
  productSlug: string;
  basePrice: number;
  baseCompareAtPrice: number | null;
  baseDiscountPercent: number;
  variants: VariantDisplay[];
  pricing: PricingConfig;
  lowStockThreshold: number;
  favoriteItem: FavoriteItem;
  compareItem: CompareItem;
  whatsapp: string | null;
}

interface CepAddress {
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

export function ProductPurchasePanel({
  productId,
  productName,
  productSlug,
  basePrice,
  baseCompareAtPrice,
  baseDiscountPercent,
  variants,
  pricing,
  lowStockThreshold,
  favoriteItem,
  compareItem,
  whatsapp,
}: ProductPurchasePanelProps) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const closeDrawer = useCartStore((s) => s.closeDrawer);

  const initialVariant = useMemo(() => variants.find((v) => v.stockQuantity > 0) ?? variants[0] ?? null, [variants]);
  const [selectedId, setSelectedId] = useState<string | null>(initialVariant?.id ?? null);
  const [quantity, setQuantity] = useState(1);

  const [cep, setCep] = useState('');
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [shippingOptions, setShippingOptions] = useState<ShippingQuoteOption[]>([]);
  const [shippingAddress, setShippingAddress] = useState<CepAddress | null>(null);

  const selected = variants.find((v) => v.id === selectedId) ?? initialVariant;
  const price = selected?.price ?? basePrice;
  const compareAt = selected?.compareAtPrice ?? baseCompareAtPrice;
  const stock = selected?.stockQuantity ?? 0;
  const discountPct = calcDiscountPercent(price, compareAt) || baseDiscountPercent;
  const installmentText = formatInstallments(price, pricing);
  const pixPrice = pixPriceFor(price, pricing);
  const maxQty = Math.max(1, stock);
  const soldOut = stock <= 0;
  const lowStock = stock > 0 && stock <= lowStockThreshold;

  const optionType = variants.length > 1 ? variants[0]?.optionType : null;

  const selectVariant = (id: string) => {
    setSelectedId(id);
    setQuantity(1);
    setShippingOptions([]);
    setShippingAddress(null);
    setShippingError(null);
  };

  const buildItem = () => {
    if (!selected) return null;
    return {
      variantId: selected.id,
      productId,
      name: productName,
      slug: productSlug,
      variantLabel: selected.label,
      image: favoriteItem.image,
      price: selected.price,
      compareAtPrice: selected.compareAtPrice,
      stockQuantity: selected.stockQuantity,
    };
  };

  const handleAdd = () => {
    const item = buildItem();
    if (!item) return;
    const result = addItem(item, quantity);
    if (!result.added) {
      return;
    }
    if (result.quantity < quantity) {
      toast(`Ajustamos a quantidade para ${result.quantity} unidade(s), que é o estoque disponível.`, 'info');
    }
  };

  const handleBuyNow = () => {
    const item = buildItem();
    if (!item) return;
    addItem(item, quantity);
    closeDrawer();
    router.push('/checkout');
  };

  const calcShipping = async () => {
    const digits = cep.replace(/\D+/g, '');
    if (digits.length !== 8) {
      setShippingError('Informe um CEP válido com 8 dígitos.');
      return;
    }
    setShippingLoading(true);
    setShippingError(null);
    try {
      const res = await fetch('/api/shipping/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cep: digits, subtotal: round2(price * quantity) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setShippingOptions([]);
        setShippingAddress(null);
        setShippingError(data.error ?? 'Não foi possível calcular a entrega.');
      } else {
        setShippingOptions(Array.isArray(data.options) ? data.options : []);
        setShippingAddress(data.address ?? null);
        if (!data.options || data.options.length === 0) {
          setShippingError('Nenhuma modalidade de entrega disponível para este CEP no momento.');
        }
      }
    } catch {
      setShippingError('Erro ao calcular a entrega. Tente novamente.');
    } finally {
      setShippingLoading(false);
    }
  };

  const whatsappDigits = (whatsapp ?? '').replace(/\D+/g, '');
  const availabilityMessage = `Olá! Gostaria de saber quando o produto "${productName}" estará disponível.`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="eyebrow">{productSlug ? 'Produto' : ''}</span>
        {compareItem.ratingCount > 0 && (
          <span className="text-xs text-ink-muted">
            ★ {compareItem.ratingAvg.toFixed(1)} · {compareItem.ratingCount} {compareItem.ratingCount === 1 ? 'avaliação' : 'avaliações'}
          </span>
        )}
      </div>

      <h1 className="mt-1.5 text-balance font-display text-3xl leading-tight text-ink sm:text-4xl">{productName}</h1>

      <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-1">
        <span className="text-3xl font-extrabold tracking-tight text-wine-900">{formatBRL(price)}</span>
        {compareAt && compareAt > price && (
          <>
            <span className="pb-0.5 text-sm text-ink-muted line-through">{formatBRL(compareAt)}</span>
            {discountPct > 0 && <span className="badge-wine mb-1">-{discountPct}%</span>}
          </>
        )}
      </div>
      <div className="mt-1 space-y-0.5 text-sm">
        {installmentText ? (
          <p className="text-ink-soft">
            ou <strong className="font-semibold text-ink">{installmentText}</strong>
          </p>
        ) : (
          <p className="text-ink-muted">ou até {pricing.maxInstallments}x no cartão</p>
        )}
        {pixPrice !== null && (
          <p className="font-semibold text-emerald-700">
            {formatBRL(pixPrice)} no Pix ({pricing.pixDiscountPercent}% de desconto)
          </p>
        )}
      </div>

      {optionType && (
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">{optionType}</p>
            {selected && <p className="text-xs text-ink-muted">Selecionado: <strong className="text-ink-soft">{selected.optionValue}</strong></p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const isActive = variant.id === selected?.id;
              const isOut = variant.stockQuantity <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => selectVariant(variant.id)}
                  disabled={isOut}
                  aria-pressed={isActive}
                  title={isOut ? `${variant.optionValue} — esgotado` : variant.optionValue}
                  className={cn(
                    'rounded-full border px-4 py-2 text-sm font-medium transition',
                    isActive
                      ? 'border-wine-800 bg-wine-800 text-white shadow-sm'
                      : 'border-wine-900/15 bg-white text-ink-soft hover:border-wine-300 hover:text-wine-800',
                    isOut && 'cursor-not-allowed border-dashed text-ink-muted/50 line-through opacity-60',
                  )}
                >
                  {variant.optionValue}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-5">
        {soldOut ? (
          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-600">
              Esgotado no momento
            </p>
            {whatsappDigits && (
              <a
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(availabilityMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp w-full"
              >
                <MessageCircle className="h-4 w-4" aria-hidden /> Avise-me pelo WhatsApp
              </a>
            )}
          </div>
        ) : (
          <>
            <p className={cn('mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold', lowStock ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800')}>
              {lowStock ? <Zap className="h-3.5 w-3.5" aria-hidden /> : <Check className="h-3.5 w-3.5" aria-hidden />}
              {lowStock
                ? `Só restam ${stock} ${stock === 1 ? 'unidade' : 'unidades'} em estoque`
                : `${stock} ${stock === 1 ? 'unidade' : 'unidades'} em estoque`}
            </p>

            <div className="flex flex-wrap items-stretch gap-2.5">
              <div className="flex items-center rounded-full border border-wine-900/10 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="flex h-12 w-11 items-center justify-center rounded-full text-ink-soft transition hover:bg-wine-50 disabled:opacity-30"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold" aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  disabled={quantity >= maxQty}
                  className="flex h-12 w-11 items-center justify-center rounded-full text-ink-soft transition hover:bg-wine-50 disabled:opacity-30"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button type="button" onClick={handleAdd} className="btn-outline h-12 flex-1 px-5">
                <ShoppingBag className="h-4 w-4" aria-hidden /> Adicionar ao carrinho
              </button>
            </div>

            <button type="button" onClick={handleBuyNow} className="btn-primary mt-2.5 h-12 w-full text-[15px]">
              Comprar agora
            </button>
          </>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <FavoriteButton item={favoriteItem} withLabel className="btn-sm py-2" />
          <CompareButton item={compareItem} withLabel className="btn-sm py-2" />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-wine-900/5 bg-white p-4 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Truck className="h-4 w-4 text-wine-700" aria-hidden /> Calcular entrega e prazo
        </p>
        <div className="mt-3 flex gap-2">
          <input
            value={cep}
            onChange={(e) => setCep(formatCep(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void calcShipping();
              }
            }}
            inputMode="numeric"
            placeholder="Seu CEP"
            aria-label="CEP para calcular entrega"
            className="input h-11 flex-1 py-2.5"
          />
          <button type="button" onClick={calcShipping} disabled={shippingLoading} className="btn-dark btn-sm h-11 px-5">
            {shippingLoading ? 'Calculando…' : 'Calcular'}
          </button>
        </div>
        {shippingError && <p className="mt-2 text-xs font-medium text-rose-600">{shippingError}</p>}
        {shippingOptions.length > 0 && (
          <ul className="mt-3 space-y-2">
            {shippingOptions.map((option) => (
              <li key={`${option.methodId}-${option.zoneId ?? 'local'}`} className="flex items-start justify-between gap-3 rounded-xl bg-cream px-3 py-2.5 text-sm">
                <div>
                  <p className="font-medium text-ink">{option.name}</p>
                  <p className="text-xs text-ink-muted">{option.estimate}{shippingAddress ? ` · ${shippingAddress.city}/${shippingAddress.state}` : ''}</p>
                </div>
                <span className={cn('shrink-0 font-bold', option.isFree ? 'text-emerald-700' : 'text-wine-900')}>
                  {option.isFree ? 'Grátis' : formatBRL(option.price)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2.5 text-[11px] text-ink-muted">
          Entrega discreta em embalagem neutra. O prazo final aparece no checkout após informar o endereço.
        </p>
      </div>

      <ul className="mt-5 grid gap-2 text-xs text-ink-muted sm:grid-cols-2">
        <li className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-wine-700" aria-hidden /> Pagamento seguro via InfinitePay
        </li>
        <li className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-wine-700" aria-hidden /> Dados tratados com sigilo (LGPD)
        </li>
      </ul>

      <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
        Ao comprar, você confirma ter 18 anos ou mais. Veja as regras de{' '}
        <Link href="/trocas-e-devolucoes" className="link-soft">
          trocas e devoluções
        </Link>
        .
      </p>
    </div>
  );
}
