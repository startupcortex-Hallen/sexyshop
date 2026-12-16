'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
} from 'lucide-react';
import { generateUuid, useCartStore } from '@/lib/cart-store';
import { formatInstallments } from '@/lib/pricing';
import type { PricingConfig, ShippingQuoteOption } from '@/lib/types';
import { cn, formatBRL, formatCep, formatPhoneBr, isUuid, onlyDigits, round2 } from '@/lib/utils';
import { isValidCpf } from '@/lib/validation';
import { SmartImage } from '@/components/ui/SmartImage';

export interface CheckoutDefaults {
  name: string;
  email: string;
  phone: string;
  cpf: string;
}

export interface CheckoutSettings {
  paymentConfigured: boolean;
  pixDiscountPercent: number;
  maxInstallments: number;
  interestFreeInstallments: number;
  minInstallmentValue: number;
  freeShippingThreshold: number;
}

interface CheckoutClientProps {
  defaults: CheckoutDefaults;
  settings: CheckoutSettings;
  whatsapp: string | null;
}

interface CepAddress {
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

const STEPS = [
  { n: 1, label: 'Identificação', icon: User },
  { n: 2, label: 'Entrega', icon: Truck },
  { n: 3, label: 'Pagamento', icon: CreditCard },
  { n: 4, label: 'Revisão', icon: CheckCircle2 },
];

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <span className="label">{label}</span>
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function CheckoutClient({ defaults, settings, whatsapp }: CheckoutClientProps) {
  const hydrated = useCartStore((s) => s.hydrated);
  const items = useCartStore((s) => s.items);
  const quote = useCartStore((s) => s.quote);
  const quoteLoading = useCartStore((s) => s.quoteLoading);
  const quoteError = useCartStore((s) => s.quoteError);
  const couponCode = useCartStore((s) => s.couponCode);
  const cartToken = useCartStore((s) => s.cartToken);
  const setContact = useCartStore((s) => s.setContact);
  const applyQuote = useCartStore((s) => s.applyQuote);

  const [step, setStep] = useState(1);
  const [customer, setCustomer] = useState({
    name: defaults.name,
    email: defaults.email,
    phone: defaults.phone,
    cpf: defaults.cpf,
    marketingConsent: false,
    acceptTerms: false,
  });
  const [address, setAddress] = useState({
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
  });
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);
  const [shippingAddress, setShippingAddress] = useState<CepAddress | null>(null);
  const [shippingOptions, setShippingOptions] = useState<ShippingQuoteOption[]>([]);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [selectedShippingKey, setSelectedShippingKey] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const checkoutTokenRef = useRef<string>(generateUuid());
  const lastQuotedCepRef = useRef<string>('');

  const whatsappDigits = (whatsapp ?? '').replace(/\D+/g, '');

  const pricing: PricingConfig = useMemo(
    () => ({
      pixDiscountPercent: settings.pixDiscountPercent,
      maxInstallments: settings.maxInstallments,
      interestFreeInstallments: settings.interestFreeInstallments,
      minInstallmentValue: settings.minInstallmentValue,
    }),
    [settings],
  );

  const selectedOption = shippingOptions.find((o) => `${o.methodId}:${o.zoneId ?? ''}` === selectedShippingKey) ?? null;
  const shippingPrice = selectedOption ? selectedOption.price : 0;
  const quoteBase = quote?.total ?? 0;
  const orderTotal = round2(quoteBase + shippingPrice);
  const selectedRequiresAddress = selectedOption ? selectedOption.requiresAddress : true;

  if (!hydrated) {
    return (
      <div className="container-page py-10">
        <div className="card h-56 animate-soft-pulse" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-10">
        <div className="card flex flex-col items-center gap-4 px-6 py-16 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blush text-wine-700">
            <ShoppingBag className="h-9 w-9" aria-hidden />
          </span>
          <h2 className="font-display text-2xl text-ink">Seu carrinho está vazio</h2>
          <p className="max-w-md text-sm text-ink-muted">Adicione produtos ao carrinho para continuar o checkout.</p>
          <Link href="/produtos" className="btn-primary mt-1">
            Explorar produtos
          </Link>
        </div>
      </div>
    );
  }

  if (!quote || (!quoteLoading && !quoteError && quote === null)) {
    return (
      <div className="container-page py-10">
        <div className="card flex items-center justify-center gap-3 p-10 text-sm text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin text-wine-700" aria-hidden /> Atualizando valores e estoque do seu carrinho…
        </div>
      </div>
    );
  }

  if (quoteError) {
    return (
      <div className="container-page py-10">
        <div className="card p-8 text-center">
          <p className="text-sm text-rose-700">{quoteError}</p>
          <Link href="/carrinho" className="btn-outline btn-sm mt-4">
            Voltar ao carrinho
          </Link>
        </div>
      </div>
    );
  }

  if (quote.hasIssues) {
    return (
      <div className="container-page py-10">
        <div className="card p-8">
          <h2 className="font-display text-2xl text-ink">Precisamos ajustar alguns itens</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
            {quote.items.filter((i) => i.message).map((i) => (
              <li key={i.variantId}>
                • <strong>{i.name}</strong>: {i.message}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={applyQuote} className="btn-primary">
              Ajustar carrinho automaticamente
            </button>
            <Link href="/carrinho" className="btn-outline">
              Revisar carrinho
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (customer.name.trim().length < 2) e.name = 'Informe seu nome completo.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email.trim())) e.email = 'Informe um e-mail válido.';
    const phoneDigits = onlyDigits(customer.phone);
    if (phoneDigits.length < 10 || phoneDigits.length > 11) e.phone = 'Informe um telefone/WhatsApp com DDD.';
    const cpfDigits = onlyDigits(customer.cpf);
    if (cpfDigits.length > 0 && !isValidCpf(cpfDigits)) e.cpf = 'CPF inválido. Confira os números digitados.';
    if (!customer.acceptTerms) e.acceptTerms = 'É necessário confirmar que você tem 18 anos e aceita os Termos e a Política de Privacidade.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goToStep2 = () => {
    if (!validateStep1()) return;
    setContact(customer.email.trim().toLowerCase(), customer.marketingConsent);
    setStep(2);
  };

  const lookupCep = async () => {
    const digits = onlyDigits(address.cep);
    if (digits.length !== 8) {
      setCepError('Informe um CEP com 8 dígitos.');
      return;
    }
    setCepLoading(true);
    setCepError(null);
    try {
      const res = await fetch(`/api/cep/${digits}`);
      const data = await res.json();
      if (!res.ok) {
        setCepError(data.error ?? 'CEP não encontrado.');
        return;
      }
      const a = data.address as CepAddress;
      setShippingAddress(a);
      setAddress((prev) => ({
        ...prev,
        cep: formatCep(digits),
        street: a.street || prev.street,
        neighborhood: a.neighborhood || prev.neighborhood,
        city: a.city || prev.city,
        state: a.state || prev.state,
      }));
      setShippingOptions([]);
      setSelectedShippingKey('');
      setShippingError(null);
      setErrors((prev) => {
        const next = { ...prev };
        delete next.cep;
        delete next.street;
        delete next.neighborhood;
        delete next.city;
        delete next.state;
        return next;
      });
    } catch {
      setCepError('Não foi possível consultar o CEP agora.');
    } finally {
      setCepLoading(false);
    }
  };

  const onCepChange = (value: string) => {
    const formatted = formatCep(value);
    setAddress((prev) => ({ ...prev, cep: formatted }));
    setCepError(null);
    if (onlyDigits(formatted).length === 8 && onlyDigits(formatted) !== onlyDigits(lastQuotedCepRef.current)) {
      lastQuotedCepRef.current = onlyDigits(formatted);
      setTimeout(() => void lookupCepWith(formatted), 0);
    }
  };

  const lookupCepWith = async (cepValue: string) => {
    const digits = onlyDigits(cepValue);
    if (digits.length !== 8) return;
    setCepLoading(true);
    setCepError(null);
    try {
      const res = await fetch(`/api/cep/${digits}`);
      const data = await res.json();
      if (!res.ok) {
        setCepError(data.error ?? 'CEP não encontrado.');
        return;
      }
      const a = data.address as CepAddress;
      setShippingAddress(a);
      setAddress((prev) => ({
        ...prev,
        cep: formatCep(digits),
        street: a.street || prev.street,
        neighborhood: a.neighborhood || prev.neighborhood,
        city: a.city || prev.city,
        state: a.state || prev.state,
      }));
      setShippingOptions([]);
      setSelectedShippingKey('');
    } catch {
      setCepError('Não foi possível consultar o CEP agora.');
    } finally {
      setCepLoading(false);
    }
  };

  const calculateShipping = async () => {
    const e: Record<string, string> = {};
    const cepDigits = onlyDigits(address.cep);
    if (cepDigits.length !== 8) e.cep = 'Informe um CEP válido.';
    if (address.street.trim().length < 2) e.street = 'Informe o endereço.';
    if (!address.number.trim()) e.number = 'Informe o número.';
    if (address.neighborhood.trim().length < 2) e.neighborhood = 'Informe o bairro.';
    if (address.city.trim().length < 2) e.city = 'Informe a cidade.';
    if (!/^[A-Za-z]{2}$/.test(address.state.trim())) e.state = 'UF inválida.';
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setShippingLoading(true);
    setShippingError(null);
    try {
      const res = await fetch('/api/shipping/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cep: cepDigits,
          subtotal: quote?.subtotal ?? 0,
          coupon_free_shipping: Boolean(quote?.coupon?.valid && quote.coupon.freeShipping),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setShippingOptions([]);
        setSelectedShippingKey('');
        setShippingError(data.error ?? 'Não foi possível calcular a entrega.');
        return;
      }
      const options: ShippingQuoteOption[] = Array.isArray(data.options) ? data.options : [];
      setShippingOptions(options);
      if (data.address) setShippingAddress(data.address as CepAddress);
      if (options.length > 0) setSelectedShippingKey(`${options[0].methodId}:${options[0].zoneId ?? ''}`);
      else setShippingError('Nenhuma modalidade de entrega disponível para este endereço no momento.');
    } catch {
      setShippingError('Erro ao calcular a entrega. Tente novamente.');
    } finally {
      setShippingLoading(false);
    }
  };

  const goToStep3 = () => {
    const e: Record<string, string> = {};
    if (shippingOptions.length === 0) {
      e.shipping = 'Calcule a entrega pelo CEP e escolha uma modalidade.';
    } else if (!selectedOption) {
      e.shipping = 'Selecione uma modalidade de entrega.';
    }
    if (selectedRequiresAddress) {
      if (onlyDigits(address.cep).length !== 8) e.cep = 'Informe um CEP válido.';
      if (address.street.trim().length < 2) e.street = 'Informe o endereço.';
      if (!address.number.trim()) e.number = 'Informe o número.';
      if (address.neighborhood.trim().length < 2) e.neighborhood = 'Informe o bairro.';
      if (address.city.trim().length < 2) e.city = 'Informe a cidade.';
      if (!/^[A-Za-z]{2}$/.test(address.state.trim())) e.state = 'UF inválida.';
    }
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setStep(3);
  };

  const submitOrder = async () => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        checkout_token: checkoutTokenRef.current,
        cart_token: isUuid(cartToken) ? cartToken : null,
        items: items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
        customer: {
          name: customer.name.trim(),
          email: customer.email.trim().toLowerCase(),
          phone: customer.phone.trim(),
          cpf: onlyDigits(customer.cpf) || '',
          marketing_consent: customer.marketingConsent,
          accept_terms: true,
        },
        address: selectedOption?.requiresAddress
          ? {
              recipient_name: customer.name.trim(),
              phone: customer.phone.trim(),
              cep: onlyDigits(address.cep),
              street: address.street.trim(),
              number: address.number.trim(),
              complement: address.complement.trim() || null,
              neighborhood: address.neighborhood.trim(),
              city: address.city.trim(),
              state: address.state.trim().toUpperCase(),
            }
          : null,
        shipping_method_id: selectedOption?.methodId,
        shipping_zone_id: selectedOption?.zoneId ?? null,
        coupon_code: couponCode || null,
        notes: notes.trim() || null,
      };

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.checkout_url) {
        setSubmitError(data.message ?? data.error ?? 'Não foi possível finalizar o pedido agora.');
        checkoutTokenRef.current = generateUuid();
        setSubmitting(false);
        return;
      }

      // Pedido criado e link InfinitePay gerado: limpa o carrinho e segue para o pagamento
      window.location.href = data.checkout_url as string;
    } catch {
      setSubmitError('Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.');
      checkoutTokenRef.current = generateUuid();
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page pb-12 pt-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Checkout seguro</p>
          <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">Finalizar compra</h1>
        </div>
        <Link href="/carrinho" className="btn-ghost text-sm">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar ao carrinho
        </Link>
      </div>

      <ol className="mb-6 grid grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const done = step > s.n;
          const current = step === s.n;
          return (
            <li key={s.n}>
              <button
                type="button"
                onClick={() => {
                  if (s.n < step) setStep(s.n);
                }}
                disabled={s.n >= step}
                className={cn(
                  'flex w-full flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-center transition sm:flex-row sm:justify-center sm:gap-2.5 sm:px-4',
                  current && 'border-wine-800 bg-wine-800 text-white shadow-soft',
                  done && 'border-emerald-200 bg-emerald-50 text-emerald-800',
                  !current && !done && 'border-wine-900/10 bg-white/70 text-ink-muted',
                )}
                aria-current={current ? 'step' : undefined}
              >
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                    current && 'bg-white text-wine-900',
                    done && 'bg-emerald-600 text-white',
                    !current && !done && 'bg-wine-50 text-wine-700',
                  )}
                >
                  {done ? <Check className="h-4 w-4" aria-hidden /> : <Icon className="h-3.5 w-3.5" aria-hidden />}
                </span>
                <span className="text-[11px] font-semibold sm:text-sm">
                  <span className="hidden sm:inline">{s.n}. </span>
                  {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[1fr,380px]">
        <div>
          {submitError && (
            <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
              {submitError}
            </div>
          )}

          {step === 1 && (
            <section className="card p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl text-ink">Quem vai receber o pedido?</h2>
                <Link href={`/entrar?next=${encodeURIComponent('/checkout')}`} className="text-xs font-semibold text-wine-800 hover:text-wine-600">
                  Já tem conta? Entrar
                </Link>
              </div>
              <p className="mt-1.5 text-sm text-ink-muted">Você pode comprar como visitante. Não é necessário criar conta.</p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Nome completo *" error={errors.name} className="sm:col-span-2">
                  <input
                    value={customer.name}
                    onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    autoComplete="name"
                    className="input"
                    placeholder="Seu nome completo"
                  />
                </Field>
                <Field label="E-mail *" error={errors.email}>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    autoComplete="email"
                    className="input"
                    placeholder="voce@email.com"
                  />
                </Field>
                <Field label="Telefone / WhatsApp *" error={errors.phone}>
                  <input
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: formatPhoneBr(e.target.value) })}
                    autoComplete="tel"
                    inputMode="tel"
                    className="input"
                    placeholder="(77) 99999-9999"
                  />
                </Field>
                <Field label="CPF (opcional)" error={errors.cpf} className="sm:col-span-2">
                  <input
                    value={customer.cpf}
                    onChange={(e) => setCustomer({ ...customer, cpf: e.target.value.replace(/[^\d.-]/g, '') })}
                    inputMode="numeric"
                    className="input"
                    placeholder="000.000.000-00"
                  />
                </Field>
              </div>

              <div className="mt-5 space-y-3 rounded-2xl bg-cream p-4 text-sm text-ink-soft">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={customer.marketingConsent}
                    onChange={(e) => setCustomer({ ...customer, marketingConsent: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-wine-800"
                  />
                  <span className="text-xs leading-relaxed">
                    Quero receber novidades, ofertas e lembretes do meu carrinho por e-mail. Posso cancelar quando quiser. (Opcional)
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={customer.acceptTerms}
                    onChange={(e) => setCustomer({ ...customer, acceptTerms: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-wine-800"
                  />
                  <span className="text-xs leading-relaxed">
                    Confirmo que tenho 18 anos ou mais e aceito os{' '}
                    <Link href="/termos-de-uso" target="_blank" className="link-soft">
                      Termos de Uso
                    </Link>{' '}
                    e a{' '}
                    <Link href="/politica-de-privacidade" target="_blank" className="link-soft">
                      Política de Privacidade
                    </Link>
                    . *
                  </span>
                </label>
                {errors.acceptTerms && <p className="text-xs font-medium text-rose-600">{errors.acceptTerms}</p>}
              </div>

              <div className="mt-6 flex justify-end">
                <button type="button" onClick={goToStep2} className="btn-primary w-full sm:w-auto">
                  Continuar para entrega <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="card p-5 sm:p-7">
              <h2 className="font-display text-2xl text-ink">Endereço e entrega</h2>
              <p className="mt-1.5 text-sm text-ink-muted">Digite o CEP para preencher o endereço automaticamente. Todos os pedidos vão em embalagem discreta.</p>

              <div className="mt-5 grid gap-4 sm:grid-cols-6">
                <Field label="CEP *" error={errors.cep ?? cepError ?? undefined} className="sm:col-span-2">
                  <div className="flex gap-2">
                    <input
                      value={address.cep}
                      onChange={(e) => onCepChange(e.target.value)}
                      onBlur={() => {
                        const digits = onlyDigits(address.cep);
                        if (digits.length === 8 && !shippingAddress?.cep) void lookupCepWith(address.cep);
                      }}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="00000-000"
                      className="input"
                    />
                    <button type="button" onClick={lookupCep} disabled={cepLoading} className="btn-dark btn-sm h-[46px] shrink-0 px-4" aria-label="Buscar CEP">
                      {cepLoading ? '…' : 'Buscar'}
                    </button>
                  </div>
                </Field>
                <div className="sm:col-span-4 sm:self-end">
                  <a
                    href="https://buscacepinter.correios.com.br/app/endereco/index.php"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-wine-800 underline-offset-2 hover:underline"
                  >
                    Não sei meu CEP
                  </a>
                </div>

                <Field label="Endereço *" error={errors.street} className="sm:col-span-4">
                  <input value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} autoComplete="address-line1" className="input" placeholder="Rua, avenida..." />
                </Field>
                <Field label="Número *" error={errors.number} className="sm:col-span-2">
                  <input value={address.number} onChange={(e) => setAddress({ ...address, number: e.target.value })} className="input" placeholder="Nº" />
                </Field>
                <Field label="Complemento" className="sm:col-span-3">
                  <input value={address.complement} onChange={(e) => setAddress({ ...address, complement: e.target.value })} autoComplete="address-line2" className="input" placeholder="Apto, bloco, referência (opcional)" />
                </Field>
                <Field label="Bairro *" error={errors.neighborhood} className="sm:col-span-3">
                  <input value={address.neighborhood} onChange={(e) => setAddress({ ...address, neighborhood: e.target.value })} className="input" placeholder="Bairro" />
                </Field>
                <Field label="Cidade *" error={errors.city} className="sm:col-span-4">
                  <input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} autoComplete="address-level2" className="input" placeholder="Cidade" />
                </Field>
                <Field label="UF *" error={errors.state} className="sm:col-span-2">
                  <input
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2) })}
                    autoComplete="address-level1"
                    className="input uppercase"
                    placeholder="BA"
                    maxLength={2}
                  />
                </Field>
              </div>

              <div className="mt-6">
                <button type="button" onClick={calculateShipping} disabled={shippingLoading} className="btn-dark w-full sm:w-auto">
                  <Truck className="h-4 w-4" aria-hidden />
                  {shippingLoading ? 'Calculando entrega…' : 'Calcular opções de entrega'}
                </button>
                {shippingError && <p className="mt-2 text-sm font-medium text-rose-600" role="alert">{shippingError}</p>}
                {errors.shipping && <p className="mt-2 text-sm font-medium text-rose-600" role="alert">{errors.shipping}</p>}

                {shippingOptions.length > 0 && (
                  <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Modalidades de entrega">
                    {shippingOptions.map((option) => {
                      const key = `${option.methodId}:${option.zoneId ?? ''}`;
                      const active = selectedShippingKey === key;
                      return (
                        <label
                          key={key}
                          className={cn(
                            'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition',
                            active ? 'border-wine-700 bg-wine-50/60 ring-1 ring-wine-700' : 'border-wine-900/10 bg-white hover:border-wine-200',
                          )}
                        >
                          <input
                            type="radio"
                            name="shipping"
                            checked={active}
                            onChange={() => setSelectedShippingKey(key)}
                            className="mt-1 h-4 w-4 accent-wine-800"
                          />
                          <span className="flex-1">
                            <span className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-ink">{option.name}</span>
                              <span className={cn('text-sm font-bold', option.isFree ? 'text-emerald-700' : 'text-wine-900')}>
                                {option.isFree ? 'Grátis' : formatBRL(option.price)}
                                {option.isFree && option.originalPrice > 0 && (
                                  <span className="ml-1.5 text-xs font-normal text-ink-muted line-through">{formatBRL(option.originalPrice)}</span>
                                )}
                              </span>
                            </span>
                            <span className="mt-1 block text-xs text-ink-muted">
                              {option.estimate}
                              {shippingAddress ? ` · ${shippingAddress.city}/${shippingAddress.state}` : ''}
                            </span>
                            {option.description && <span className="mt-1 block text-xs leading-relaxed text-ink-soft">{option.description}</span>}
                            {active && option.instructions && <span className="mt-1.5 block rounded-lg bg-white/80 px-3 py-2 text-[11px] leading-relaxed text-ink-muted">{option.instructions}</span>}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => setStep(1)} className="btn-ghost">
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar
                </button>
                <button type="button" onClick={goToStep3} className="btn-primary">
                  Continuar para pagamento <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="card p-5 sm:p-7">
              <h2 className="font-display text-2xl text-ink">Forma de pagamento</h2>
              <p className="mt-1.5 text-sm text-ink-muted">O pagamento é processado pela InfinitePay, em ambiente seguro.</p>

              {!settings.paymentConfigured && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
                  <p className="font-semibold">Pagamento online em ativação</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    A loja ainda está finalizando a configuração da InfinitePay. Você pode tentar concluir o pedido ou falar com a nossa equipe para finalizar manualmente pelo WhatsApp.
                  </p>
                  {whatsappDigits && (
                    <a
                      href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Olá! Gostaria de ajuda para finalizar minha compra pelo site.')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-whatsapp btn-sm mt-3"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden /> Falar no WhatsApp
                    </a>
                  )}
                </div>
              )}

              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-wine-700 bg-wine-50/60 p-4 ring-1 ring-wine-700">
                <input type="radio" name="payment" checked readOnly className="mt-1 h-4 w-4 accent-wine-800" />
                <span className="flex-1">
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <CreditCard className="h-4 w-4 text-wine-700" aria-hidden /> Pix ou cartão de crédito — InfinitePay
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-ink-soft">
                    Você será levado ao checkout seguro da InfinitePay para escolher Pix ou cartão de crédito em até {settings.maxInstallments}x.
                  </span>
                  <span className="mt-2 block space-y-1 text-xs text-ink-soft">
                    <span className="flex items-start gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden /> Pix confirmado em segundos, com liberação automática do pedido.</span>
                    <span className="flex items-start gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden /> Parcelamento sem juros conforme o valor mínimo da parcela.</span>
                    {settings.pixDiscountPercent > 0 && (
                      <span className="flex items-start gap-1.5 font-semibold text-emerald-700"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> Desconto de {settings.pixDiscountPercent}% no Pix aplicado no checkout.</span>
                    )}
                    <span className="flex items-start gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden /> O pedido só é confirmado após a verificação oficial do pagamento.</span>
                  </span>
                </span>
              </label>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-cream px-3.5 py-2.5 text-[11px] text-ink-muted">
                <Lock className="h-3.5 w-3.5 shrink-0 text-wine-700" aria-hidden />
                Seus dados de pagamento são informados diretamente na InfinitePay. A loja não armazena números de cartão.
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => setStep(2)} className="btn-ghost">
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar
                </button>
                <button type="button" onClick={() => setStep(4)} className="btn-primary">
                  Revisar pedido <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </section>
          )}

          {step === 4 && (
            <section className="space-y-4">
              <div className="card p-5 sm:p-7">
                <h2 className="font-display text-2xl text-ink">Revise seu pedido</h2>
                <p className="mt-1.5 text-sm text-ink-muted">Confira os dados abaixo antes de ir para o pagamento.</p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-cream p-4">
                    <p className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-ink-muted">
                      <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" aria-hidden /> Cliente</span>
                      <button type="button" onClick={() => setStep(1)} className="font-semibold normal-case tracking-normal text-wine-800 hover:underline">Editar</button>
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink">{customer.name}</p>
                    <p className="text-xs text-ink-muted">{customer.email}</p>
                    <p className="text-xs text-ink-muted">{formatPhoneBr(customer.phone)}</p>
                    {onlyDigits(customer.cpf) && <p className="text-xs text-ink-muted">CPF {customer.cpf}</p>}
                  </div>

                  <div className="rounded-2xl bg-cream p-4">
                    <p className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-ink-muted">
                      <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" aria-hidden /> Entrega</span>
                      <button type="button" onClick={() => setStep(2)} className="font-semibold normal-case tracking-normal text-wine-800 hover:underline">Editar</button>
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink">{selectedOption?.name ?? 'Não selecionada'}</p>
                    <p className="text-xs text-ink-muted">{selectedOption?.estimate}</p>
                    {selectedOption && selectedOption.price > 0 ? (
                      <p className="text-xs font-semibold text-ink-soft">Frete: {formatBRL(selectedOption.price)}</p>
                    ) : (
                      <p className="text-xs font-semibold text-emerald-700">Entrega grátis</p>
                    )}
                    {selectedRequiresAddress ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                        {address.street}, {address.number}
                        {address.complement ? ` — ${address.complement}` : ''}
                        <br />
                        {address.neighborhood} · {address.city}/{address.state}
                        <br />
                        CEP {address.cep}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs text-ink-soft">Retirada combinada com a loja.</p>
                    )}
                  </div>

                  <div className="rounded-2xl bg-cream p-4">
                    <p className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-ink-muted">
                      <span className="flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5" aria-hidden /> Pagamento</span>
                      <button type="button" onClick={() => setStep(3)} className="font-semibold normal-case tracking-normal text-wine-800 hover:underline">Editar</button>
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink">InfinitePay</p>
                    <p className="text-xs text-ink-muted">Pix ou cartão de crédito em até {settings.maxInstallments}x</p>
                    {orderTotal > 0 && (
                      <p className="mt-1 text-xs text-ink-muted">
                        {formatInstallments(orderTotal, pricing) ?? `Pagamento à vista ou parcelado no cartão`}
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl bg-cream p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Observações</p>
                    <label htmlFor="order-notes" className="sr-only">Observações do pedido (opcional)</label>
                    <textarea
                      id="order-notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      maxLength={500}
                      className="textarea mt-2 min-h-[84px] bg-white text-sm"
                      placeholder="Alguma observação para a entrega? (opcional, evite dados sensíveis)"
                    />
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-wine-900/5 bg-white p-4 text-xs leading-relaxed text-ink-muted">
                  Ao clicar em <strong className="text-ink">Finalizar pedido e pagar</strong>, seu pedido é registrado com o estoque reservado e você é redirecionado ao checkout seguro da InfinitePay. Se o pagamento não for concluído, o pedido é cancelado automaticamente após o prazo de expiração e o estoque é liberado.
                </div>

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                  <button type="button" onClick={() => setStep(3)} className="btn-ghost" disabled={submitting}>
                    <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar
                  </button>
                  <button type="button" onClick={submitOrder} disabled={submitting} className="btn-primary btn-lg">
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Criando pedido…
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" aria-hidden /> Finalizar pedido e pagar
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-40 lg:h-fit">
          <div className="card p-5">
            <h2 className="font-display text-xl text-ink">Resumo</h2>
            <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => {
                const qItem = quote.items.find((q) => q.variantId === item.variantId);
                const unitPrice = qItem?.unitPrice ?? item.price;
                return (
                  <li key={item.variantId} className="flex gap-3">
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-blush">
                      <SmartImage src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                      <span className="absolute -right-0 -top-0 flex h-5 min-w-5 items-center justify-center rounded-bl-lg bg-wine-800 px-1 text-[10px] font-bold text-white">
                        {item.quantity}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-xs font-medium leading-snug text-ink">{item.name}</span>
                      {item.variantLabel && item.variantLabel !== 'Padrão' && (
                        <span className="block text-[11px] text-ink-muted">{item.variantLabel}</span>
                      )}
                    </span>
                    <span className="shrink-0 text-xs font-bold text-wine-900">{formatBRL(unitPrice * item.quantity)}</span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-1.5 border-t border-wine-900/5 pt-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <dt>Subtotal</dt>
                <dd className="font-medium text-ink">{formatBRL(quote.subtotal)}</dd>
              </div>
              {quote.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Desconto {quote.coupon?.valid ? `(${quote.coupon.code})` : ''}</dt>
                  <dd className="font-medium">− {formatBRL(quote.discountTotal)}</dd>
                </div>
              )}
              <div className="flex justify-between text-ink-soft">
                <dt>Entrega</dt>
                <dd className="font-medium text-ink">
                  {selectedOption ? (selectedOption.price > 0 ? formatBRL(selectedOption.price) : 'Grátis') : 'a calcular'}
                </dd>
              </div>
              <div className="flex justify-between border-t border-wine-900/5 pt-3 text-lg font-bold text-wine-900">
                <dt>Total</dt>
                <dd>{formatBRL(orderTotal)}</dd>
              </div>
            </dl>
            {orderTotal > 0 && formatInstallments(orderTotal, pricing) && (
              <p className="mt-1 text-xs text-ink-muted">ou {formatInstallments(orderTotal, pricing)}</p>
            )}
            {settings.pixDiscountPercent > 0 && (
              <p className="mt-1.5 text-xs font-medium text-emerald-700">Desconto de {settings.pixDiscountPercent}% no Pix no checkout.</p>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-wine-700" aria-hidden /> Ambiente seguro · Dados protegidos (LGPD)
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
