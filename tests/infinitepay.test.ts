import { afterEach, describe, expect, it, vi } from 'vitest';
import { InfinitePayGateway, PaymentGatewayError, extractCheckoutUrl } from '@/lib/payment/infinitepay';

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

afterEach(() => {
  globalThis.fetch = originalFetch;
  process.env = { ...originalEnv };
  vi.restoreAllMocks();
});

describe('InfinitePayGateway', () => {
  it('extrai a URL do checkout em diferentes formatos de resposta', () => {
    expect(extractCheckoutUrl({ url: 'https://checkout.infinitepay.io/abc' })).toBe('https://checkout.infinitepay.io/abc');
    expect(extractCheckoutUrl({ checkout_url: 'https://pay.infinitepay.io/x' })).toBe('https://pay.infinitepay.io/x');
    expect(extractCheckoutUrl({ data: { link: 'https://checkout.infinitepay.io/nested' } })).toBe('https://checkout.infinitepay.io/nested');
    expect(extractCheckoutUrl({ receipt_url: 'https://comprovante', url: 'https://checkout.infinitepay.io/ok' })).toBe('https://checkout.infinitepay.io/ok');
    expect(extractCheckoutUrl({ ok: true })).toBeNull();
  });

  it('monta o payload conforme a documentação oficial (valores em centavos)', () => {
    process.env.INFINITEPAY_HANDLE = '$minhaloja';
    process.env.INFINITEPAY_API_KEY = '';
    const gateway = new InfinitePayGateway();
    const payload = gateway.buildLinkPayload({
      orderNumber: 1001,
      total: 79.9,
      items: [{ description: 'Pedido #1001', priceCents: 7990, quantity: 1 }],
      customer: { name: 'Maria', email: 'maria@example.com', phone: '77999990000' },
      address: { cep: '47800-100', street: 'Rua A', number: '10', neighborhood: 'Centro', city: 'Barreiras', state: 'BA', complement: 'Casa' },
      redirectUrl: 'https://loja.com/pedido/1001',
      webhookUrl: 'https://loja.com/api/webhooks/infinitepay',
    });
    expect(payload.handle).toBe('minhaloja');
    expect(payload.order_nsu).toBe('1001');
    expect(payload.items).toEqual([{ description: 'Pedido #1001', price: 7990, quantity: 1 }]);
    expect(payload.redirect_url).toBe('https://loja.com/pedido/1001');
    expect(payload.webhook).toEqual({ url: 'https://loja.com/api/webhooks/infinitepay', events: ['paid', 'settled', 'refunded', 'canceled'] });
    expect((payload.customer as any).phone_number).toBe('+5577999990000');
    expect((payload.address as any).cep).toBe('47800100');
    expect(payload.options).toBeUndefined();
  });

  it('inclui options (pagamento único, validade, desconto Pix) somente com API Key', () => {
    process.env.INFINITEPAY_HANDLE = 'minhaloja';
    process.env.INFINITEPAY_API_KEY = 'inchk_teste';
    const gateway = new InfinitePayGateway();
    expect(gateway.isConfigured()).toBe(true);
    expect(gateway.missingConfig()).toEqual([]);
    const expiresAt = new Date('2026-12-17T12:00:00Z');
    const payload = gateway.buildLinkPayload({
      orderNumber: 1002,
      total: 100,
      items: [{ description: 'Pedido', priceCents: 10000, quantity: 1 }],
      redirectUrl: 'https://loja.com/pedido/1002',
      webhookUrl: 'https://loja.com/webhook',
      expiresAt,
      singlePayment: true,
      pixDiscountPercent: 5,
      assuredInstallments: 3,
    });
    const options = payload.options as Record<string, unknown>;
    expect(options.single_payment).toBe(true);
    expect(options.payment_methods_enabled).toEqual(['credit_card', 'pix']);
    expect(options.assured_installments).toBe(3);
    expect(options.discounts).toEqual({ pix: 5 });
    expect(options.valid_until).toBe('2026-12-17T09:00:00-03:00');
  });

  it('createCheckout envia POST para /links com X-Api-Key e retorna a URL', async () => {
    process.env.INFINITEPAY_HANDLE = 'minhaloja';
    process.env.INFINITEPAY_API_KEY = 'inchk_teste';
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ url: 'https://checkout.infinitepay.io/abc' }), { status: 200 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const gateway = new InfinitePayGateway();
    const result = await gateway.createCheckout({
      orderNumber: 10,
      total: 50,
      items: [{ description: 'Pedido #10', priceCents: 5000, quantity: 1 }],
      redirectUrl: 'https://loja.com/pedido/10',
      webhookUrl: 'https://loja.com/webhook',
    });
    expect(result.checkoutUrl).toBe('https://checkout.infinitepay.io/abc');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.checkout.infinitepay.io/links');
    expect(init.method).toBe('POST');
    expect(init.headers['X-Api-Key']).toBe('inchk_teste');
    expect(JSON.parse(init.body).order_nsu).toBe('10');
  });

  it('checkPayment só considera pago quando paid=true e success não é false', async () => {
    process.env.INFINITEPAY_HANDLE = 'minhaloja';
    process.env.INFINITEPAY_API_KEY = '';
    const responses = [
      { success: true, paid: true, amount: 1500, paid_amount: 1510, installments: 1, capture_method: 'pix' },
      { success: false, paid: true },
      { success: true, paid: false },
      { success: true, paid: false, amount: 1000 },
    ];
    const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify(responses.shift()), { status: 200 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const gateway = new InfinitePayGateway();
    const input = { orderNsu: '10', transactionNsu: 'txn', slug: 'slug' };
    const paid = await gateway.checkPayment(input);
    expect(paid.paid).toBe(true);
    expect(paid.paidAmountCents).toBe(1510);
    expect(paid.captureMethod).toBe('pix');
    expect((await gateway.checkPayment(input)).paid).toBe(false);
    expect((await gateway.checkPayment(input)).paid).toBe(false);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.checkout.infinitepay.io/payment_check');
    expect(JSON.parse(init.body)).toEqual({ handle: 'minhaloja', order_nsu: '10', transaction_nsu: 'txn', slug: 'slug' });
    expect(init.headers['X-Api-Key']).toBeUndefined();
  });

  it('sem dados suficientes retorna não pago sem chamar a API', async () => {
    process.env.INFINITEPAY_HANDLE = 'minhaloja';
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const result = await new InfinitePayGateway().checkPayment({ orderNsu: '10', transactionNsu: '', slug: '' });
    expect(result.paid).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('propaga erro da API com status e código', async () => {
    process.env.INFINITEPAY_HANDLE = 'minhaloja';
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'external_checkout_not_enabled' }), { status: 400 })) as unknown as typeof fetch;
    await expect(
      new InfinitePayGateway().createCheckout({ orderNumber: 1, total: 10, items: [{ description: 'x', priceCents: 1000, quantity: 1 }], redirectUrl: 'https://x', webhookUrl: 'https://y' }),
    ).rejects.toBeInstanceOf(PaymentGatewayError);
  });

  it('não configurado quando handle ausente', () => {
    process.env.INFINITEPAY_HANDLE = '';
    process.env.INFINITEPAY_API_KEY = '';
    const gateway = new InfinitePayGateway();
    expect(gateway.isConfigured()).toBe(false);
    expect(gateway.missingConfig().length).toBe(2);
  });
});
