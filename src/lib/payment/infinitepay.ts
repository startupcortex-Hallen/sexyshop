import { addHours, round2, toIsoWithOffset } from '@/lib/utils';
import type {
  CreateCheckoutInput,
  CreateCheckoutResult,
  PaymentCheckInput,
  PaymentCheckResult,
  PaymentGateway,
} from './types';

// API oficial do Checkout Integrado InfinitePay (documentacao: infinitepay.io/checkout-documentacao)
// - POST https://api.checkout.infinitepay.io/links
// - POST https://api.checkout.infinitepay.io/payment_check
// O webhook nao possui assinatura: toda confirmacao e validada via payment_check no servidor.
export const INFINITEPAY_BASE_URL = 'https://api.checkout.infinitepay.io';

export class PaymentGatewayError extends Error {
  status: number | null;
  code: string | null;
  raw: unknown;

  constructor(message: string, opts: { status?: number | null; code?: string | null; raw?: unknown } = {}) {
    super(message);
    this.name = 'PaymentGatewayError';
    this.status = opts.status ?? null;
    this.code = opts.code ?? null;
    this.raw = opts.raw ?? null;
  }
}

function messageFrom(data: unknown, fallback: string): string {
  if (typeof data === 'string' && data.trim()) return data.trim().slice(0, 300);
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    for (const key of ['message', 'error', 'detail', 'error_description', 'code']) {
      const value = obj[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
      if (value && typeof value === 'object') {
        const nested = messageFrom(value, '');
        if (nested) return nested;
      }
    }
  }
  return fallback;
}

export function extractCheckoutUrl(data: unknown): string | null {
  const candidates: unknown[] = [];

  const collect = (obj: unknown, depth = 0) => {
    if (!obj || typeof obj !== 'object' || depth > 2) return;
    const record = obj as Record<string, unknown>;
    for (const key of ['url', 'checkout_url', 'checkoutUrl', 'link', 'payment_url', 'paymentUrl']) {
      candidates.push(record[key]);
    }
    for (const nestedKey of ['data', 'link', 'checkout', 'payment']) {
      if (record[nestedKey] && typeof record[nestedKey] === 'object') collect(record[nestedKey], depth + 1);
    }
  };
  collect(data);

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && /^https?:\/\//i.test(candidate)) return candidate;
  }

  // Ultimo recurso: qualquer URL http(s) que nao seja de comprovante/imagem/documentacao
  if (data && typeof data === 'object') {
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      if (typeof value === 'string' && /^https?:\/\//i.test(value) && !/receipt|comprovante|image|logo|docs|webhook|redirect/i.test(key)) {
        return value;
      }
    }
  }
  return null;
}

function formatPhoneE164(phone?: string | null): string | undefined {
  const digits = (phone ?? '').replace(/\D+/g, '');
  if (!digits) return undefined;
  if (digits.startsWith('55') && digits.length >= 12) return `+${digits}`;
  if (digits.length === 10 || digits.length === 11) return `+55${digits}`;
  return `+${digits}`;
}

function numericOrNull(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}

export class InfinitePayGateway implements PaymentGateway {
  readonly id = 'infinitepay';
  readonly label = 'InfinitePay (Pix e cartão)';

  private handle(): string {
    return (process.env.INFINITEPAY_HANDLE ?? '').trim().replace(/^\$/, '');
  }

  private apiKey(): string {
    return (process.env.INFINITEPAY_API_KEY ?? '').trim();
  }

  isConfigured(): boolean {
    return this.handle().length > 0;
  }

  missingConfig(): string[] {
    const missing: string[] = [];
    if (!this.handle()) missing.push('INFINITEPAY_HANDLE (InfiniteTag da conta, sem o "$")');
    if (!this.apiKey()) missing.push('INFINITEPAY_API_KEY (recomendado: pagamento único, validade do link e desconto Pix)');
    return missing;
  }

  private headers(withKey: boolean): Record<string, string> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
    const key = this.apiKey();
    if (withKey && key) headers['X-Api-Key'] = key;
    return headers;
  }

  buildLinkPayload(input: CreateCheckoutInput): Record<string, unknown> {
    const handle = this.handle();
    const items = input.items.filter((item) => item.priceCents > 0 && item.quantity > 0);
    const payload: Record<string, unknown> = {
      handle,
      items: items.map((item) => ({
        description: item.description.slice(0, 120),
        price: Math.round(item.priceCents),
        quantity: item.quantity,
      })),
      order_nsu: String(input.orderNumber),
      redirect_url: input.redirectUrl,
      webhook: { url: input.webhookUrl, events: ['paid', 'settled', 'refunded', 'canceled'] },
    };

    if (input.customer) {
      const customer: Record<string, unknown> = {};
      if (input.customer.name) customer.name = input.customer.name;
      if (input.customer.email) customer.email = input.customer.email;
      const phone = formatPhoneE164(input.customer.phone);
      if (phone) customer.phone_number = phone;
      if (Object.keys(customer).length > 0) payload.customer = customer;
    }

    if (input.address) {
      payload.address = {
        cep: input.address.cep.replace(/\D+/g, ''),
        street: input.address.street,
        number: input.address.number,
        neighborhood: input.address.neighborhood,
        city: input.address.city,
        state: input.address.state,
        ...(input.address.complement ? { complement: input.address.complement } : {}),
      };
    }

    // As options exigem API Key (documentacao oficial)
    if (this.apiKey()) {
      const expiresAt = input.expiresAt ?? addHours(new Date(), 24);
      const options: Record<string, unknown> = {
        single_payment: input.singlePayment ?? true,
        payment_methods_enabled: ['credit_card', 'pix'],
        require_delivery_address: input.requireDeliveryAddress ?? false,
        assured_installments: Math.max(0, Math.min(12, Math.round(input.assuredInstallments ?? 3))),
        valid_until: toIsoWithOffset(expiresAt, -3),
      };
      const pix = input.pixDiscountPercent ?? 0;
      if (pix > 0 && pix < 100) options.discounts = { pix };
      payload.options = options;
    }

    return payload;
  }

  async createCheckout(input: CreateCheckoutInput): Promise<CreateCheckoutResult> {
    const handle = this.handle();
    if (!handle) {
      throw new PaymentGatewayError('InfinitePay não configurada (handle ausente).', { code: 'PAYMENT_NOT_CONFIGURED' });
    }
    const totalCents = Math.round(round2(input.total) * 100);
    if (totalCents < 100) {
      throw new PaymentGatewayError('O valor mínimo para pagamento é R$ 1,00.', { code: 'MIN_ORDER_TOTAL' });
    }
    const payload = this.buildLinkPayload(input);
    if ((payload.items as unknown[]).length === 0) {
      throw new PaymentGatewayError('Pedido sem itens válidos para pagamento.', { code: 'EMPTY_CART' });
    }

    const res = await fetch(`${INFINITEPAY_BASE_URL}/links`, {
      method: 'POST',
      headers: this.headers(Boolean(this.apiKey())),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20_000),
      cache: 'no-store',
    });

    const text = await res.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }

    if (!res.ok) {
      throw new PaymentGatewayError(messageFrom(data, `Falha ao criar link de pagamento (HTTP ${res.status}).`), {
        status: res.status,
        code: res.status === 403 ? 'INFINITEPAY_FORBIDDEN' : 'INFINITEPAY_LINK_ERROR',
        raw: data,
      });
    }

    const checkoutUrl = extractCheckoutUrl(data);
    if (!checkoutUrl) {
      throw new PaymentGatewayError('A InfinitePay respondeu sem a URL do checkout.', {
        status: res.status,
        code: 'INFINITEPAY_NO_URL',
        raw: data,
      });
    }
    return { checkoutUrl, raw: data };
  }

  async checkPayment(input: PaymentCheckInput): Promise<PaymentCheckResult> {
    const handle = this.handle();
    if (!handle) {
      throw new PaymentGatewayError('InfinitePay não configurada (handle ausente).', { code: 'PAYMENT_NOT_CONFIGURED' });
    }
    const empty: PaymentCheckResult = {
      paid: false,
      success: false,
      amountCents: null,
      paidAmountCents: null,
      installments: null,
      captureMethod: null,
      raw: null,
    };
    if (!input.orderNsu || !input.transactionNsu || !input.slug) return empty;

    const res = await fetch(`${INFINITEPAY_BASE_URL}/payment_check`, {
      method: 'POST',
      headers: this.headers(Boolean(this.apiKey())),
      body: JSON.stringify({
        handle,
        order_nsu: input.orderNsu,
        transaction_nsu: input.transactionNsu,
        slug: input.slug,
      }),
      signal: AbortSignal.timeout(15_000),
      cache: 'no-store',
    });

    const text = await res.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    if (!res.ok) {
      throw new PaymentGatewayError(messageFrom(data, `Falha ao consultar pagamento (HTTP ${res.status}).`), {
        status: res.status,
        raw: data,
      });
    }
    const obj = (data ?? {}) as Record<string, unknown>;
    return {
      paid: obj.paid === true && obj.success !== false,
      success: obj.success === true,
      amountCents: numericOrNull(obj.amount),
      paidAmountCents: numericOrNull(obj.paid_amount),
      installments: numericOrNull(obj.installments),
      captureMethod: typeof obj.capture_method === 'string' ? obj.capture_method : null,
      raw: data,
    };
  }
}
