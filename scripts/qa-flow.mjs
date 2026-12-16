// Teste de ponta a ponta do fluxo transacional no Supabase (pedido -> pagamento -> cancelamento)
// e verificacao de RLS com a chave anon. Cria dados temporarios e remove tudo ao final.
import fs from 'node:fs';
import crypto from 'node:crypto';

function loadEnv(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  const content = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let value = trimmed.slice(idx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    out[key] = value;
  }
  return out;
}

const env = { ...loadEnv('.env.local'), ...loadEnv('.env'), ...process.env };
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const svc = env.SUPABASE_SERVICE_ROLE_KEY;
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !svc || !anon) {
  console.error('Env Supabase ausente');
  process.exit(1);
}

const results = [];
function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

const svcHeaders = { apikey: svc, Authorization: `Bearer ${svc}`, 'Content-Type': 'application/json' };
const anonHeaders = { apikey: anon, Authorization: `Bearer ${anon}`, 'Content-Type': 'application/json' };

async function rest(path, { method = 'GET', body, headers = svcHeaders, prefer } = {}) {
  const h = { ...headers };
  if (prefer) h.Prefer = prefer;
  const res = await fetch(`${url}/rest/v1/${path}`, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: res.ok, status: res.status, data };
}

async function rpc(fn, args) {
  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: svcHeaders, body: JSON.stringify(args) });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: res.ok, status: res.status, data };
}

const round2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
let order = null;
let couponId = null;
let variantId = null;
let productId = null;
let beforeStock = 0;
let beforeProductStock = 0;
let beforeSales = 0;
let shippingMethod = null;
let createdCustomerId = null;
let total = 0;
const couponCode = 'QATEST' + Math.floor(Math.random() * 900 + 100);

try {
  // 1) Dados reais do catalogo
  const vRes = await rest('store_product_variants?select=id,product_id,stock_quantity,option_value,store_products(id,name,price,is_active,sales_count,stock_quantity)&is_active=eq.true&stock_quantity=gte.3&limit=20');
  const candidate = (vRes.data || []).find((v) => {
    const p = Array.isArray(v.store_products) ? v.store_products[0] : v.store_products;
    return p && p.is_active;
  });
  const product = Array.isArray(candidate.store_products) ? candidate.store_products[0] : candidate.store_products;
  variantId = candidate.id;
  productId = product.id;
  beforeStock = candidate.stock_quantity;
  beforeSales = product.sales_count;
  beforeProductStock = Number(product.stock_quantity);
  check('Catalogo publico acessivel via service role', Boolean(product), `${product.name} · estoque ${beforeStock}`);

  const mRes = await rest('store_shipping_methods?select=*&kind=eq.local&is_active=eq.true&limit=1');
  shippingMethod = mRes.data[0];
  check('Modalidade de entrega local configurada', Boolean(shippingMethod), shippingMethod?.name);

  // 2) Cupom de teste (10%)
  const cRes = await rest('store_coupons', { method: 'POST', body: { code: couponCode, description: 'QA automatizado', discount_type: 'percent', discount_value: 10, min_subtotal: 5, usage_limit: 5, is_active: true }, prefer: 'return=representation' });
  couponId = cRes.data[0].id;
  check('Cupom de teste criado', Boolean(couponId), couponCode);

  // 3) Criacao de pedido via RPC
  const token = crypto.randomUUID();
  const customer = { name: 'Cliente QA', email: 'qa@cortex.local', phone: '77999999999', cpf: '', marketing_consent: false };
  const address = { recipient_name: 'Cliente QA', phone: '77999999999', cep: '47800000', street: 'Rua de Teste', number: '100', complement: null, neighborhood: 'Centro', city: 'Barreiras', state: 'BA' };
  const orderArgs = {
    p_checkout_token: token,
    p_items: [{ variant_id: variantId, quantity: 1 }],
    p_customer: customer,
    p_address: address,
    p_shipping_method_id: shippingMethod.id,
    p_shipping_zone_id: null,
    p_coupon_code: couponCode,
    p_notes: 'Pedido de QA automatizado',
    p_user_id: null,
  };
  const oRes = await rpc('store_create_order', orderArgs);
  if (!oRes.ok) throw new Error('store_create_order falhou: ' + JSON.stringify(oRes.data));
  order = oRes.data;
  const expectedSubtotal = round2(Number(product.price));
  const expectedDiscount = round2(expectedSubtotal * 0.1);
  const threshold = shippingMethod.free_above ?? 200;
  const expectedShipping = expectedSubtotal >= threshold ? 0 : round2(Number(shippingMethod.base_price));
  total = round2(expectedSubtotal - expectedDiscount + expectedShipping);
  check('Pedido criado no servidor', oRes.ok && order.order_number > 0, `#${order.order_number}`);
  check('Total calculado no banco confere (produto - cupom + frete)', Math.abs(Number(order.total) - total) < 0.011, `esperado ${total} / obtido ${order.total}`);
  check('Campos de desconto e frete corretos', Math.abs(Number(order.discount_total) - expectedDiscount) < 0.011 && Math.abs(Number(order.shipping_total) - expectedShipping) < 0.011, `desc ${order.discount_total} · frete ${order.shipping_total}`);

  // 4) Idempotencia (mesmo token)
  const dupRes = await rpc('store_create_order', orderArgs);
  check('Idempotencia: mesmo checkout_token devolve o mesmo pedido', dupRes.ok && dupRes.data.existing === true && Number(dupRes.data.order_number) === Number(order.order_number));

  // 5) Estoque reservado e cupom contabilizado
  const vAfter = await rest(`store_product_variants?id=eq.${variantId}&select=stock_quantity`);
  const pAfter = await rest(`store_products?id=eq.${productId}&select=stock_quantity`);
  const cAfter = await rest(`store_coupons?id=eq.${couponId}&select=used_count`);
  check('Estoque da variante decrementado na criacao', vAfter.data[0].stock_quantity === beforeStock - 1, `${beforeStock} -> ${vAfter.data[0].stock_quantity}`);
  check('Estoque do produto sincronizado pelo trigger', Number(pAfter.data[0].stock_quantity) === beforeProductStock - 1, `${beforeProductStock} -> ${pAfter.data[0].stock_quantity}`);
  check('Cupom marcado como utilizado', cAfter.data[0].used_count === 1);

  // 6) Estoque insuficiente deve falhar e nao criar pedido
  const badRes = await rpc('store_create_order', { ...orderArgs, p_checkout_token: crypto.randomUUID(), p_items: [{ variant_id: variantId, quantity: 99 }] });
  check('Pedido com estoque insuficiente e bloqueado no banco', !badRes.ok || /INSUFFICIENT_STOCK/.test(JSON.stringify(badRes.data)), badRes.ok ? 'aceitou!' : (badRes.data?.message || '').slice(0, 60));

  // 7) Cupom invalido bloqueado
  const badCoupon = await rpc('store_create_order', { ...orderArgs, p_checkout_token: crypto.randomUUID(), p_coupon_code: 'NAOEXISTE' });
  check('Cupom inexistente e bloqueado no banco', !badCoupon.ok || /COUPON_INVALID/.test(JSON.stringify(badCoupon.data)));

  // 8) Confirmacao de pagamento (idempotente)
  const txn = 'qa-txn-' + crypto.randomUUID();
  const confirmArgs = { p_order_nsu: String(order.order_number), p_provider: 'infinitepay', p_transaction_nsu: txn, p_invoice_slug: 'qa-slug-' + Date.now(), p_paid_amount: total, p_amount: total, p_installments: 1, p_capture_method: 'pix', p_receipt_url: null, p_raw: { source: 'qa-script' } };
  const confirmRes = await rpc('store_confirm_order_payment', confirmArgs);
  check('Pagamento confirmado via RPC', confirmRes.ok && confirmRes.data.status === 'confirmed', JSON.stringify(confirmRes.data?.status));
  const confirmAgain = await rpc('store_confirm_order_payment', confirmArgs);
  check('Confirmacao duplicada e idempotente (already_paid)', confirmAgain.ok && confirmAgain.data.status === 'already_paid');

  const orderPaid = await rest(`store_orders?id=eq.${order.id}&select=status,payment_status,paid_at`);
  check('Pedido atualizado para pago', orderPaid.data[0].status === 'paid' && orderPaid.data[0].payment_status === 'paid' && Boolean(orderPaid.data[0].paid_at));
  const payments = await rest(`store_payments?order_id=eq.${order.id}&select=status,transaction_nsu,paid_amount,capture_method`);
  check('Registro de pagamento salvo', payments.data.length === 1 && payments.data[0].status === 'paid' && payments.data[0].transaction_nsu === txn);
  const pAfterPaid = await rest(`store_products?id=eq.${productId}&select=sales_count`);
  check('Contador real de vendas incrementado', Number(pAfterPaid.data[0].sales_count) === beforeSales + 1, `${beforeSales} -> ${pAfterPaid.data[0].sales_count}`);
  const notifs = await rest(`store_notifications?order_id=eq.${order.id}&select=template,channel,status`);
  check('Notificacoes de pedido/pagamento enfileiradas', notifs.data.some((n) => n.template === 'payment_confirmed') && notifs.data.some((n) => n.template === 'admin_new_paid_order'));

  // 9) Cancelamento com estorno e devolucao de estoque
  const cancelRes = await rpc('store_cancel_order', { p_order_id: order.id, p_reason: 'QA cleanup', p_refunded: true, p_actor: null, p_actor_email: 'qa-script' });
  check('Cancelamento com estorno executado', cancelRes.ok && cancelRes.data.status === 'refunded', JSON.stringify(cancelRes.data?.status));
  const vRestored = await rest(`store_product_variants?id=eq.${variantId}&select=stock_quantity`);
  const cRestored = await rest(`store_coupons?id=eq.${couponId}&select=used_count`);
  const pRestored = await rest(`store_products?id=eq.${productId}&select=sales_count,stock_quantity`);
  check('Estoque devolvido no cancelamento', vRestored.data[0].stock_quantity === beforeStock && Number(pRestored.data[0].stock_quantity) === beforeProductStock, `variante ${vRestored.data[0].stock_quantity} · produto ${pRestored.data[0].stock_quantity}`);
  check('Uso do cupom estornado', cRestored.data[0].used_count === 0);
  check('Contador de vendas revertido no estorno', Number(pRestored.data[0].sales_count) === beforeSales);

  // 10) RLS com chave anon
  const pubProducts = await rest('store_products?select=id,name&limit=1', { headers: anonHeaders });
  check('RLS: anon le produtos ativos (politica publica)', pubProducts.ok && Array.isArray(pubProducts.data) && pubProducts.data.length === 1);
  const anonOrders = await rest('store_orders?select=id&limit=1', { headers: anonHeaders });
  check('RLS: anon NAO acessa pedidos', !anonOrders.ok || (Array.isArray(anonOrders.data) && anonOrders.data.length === 0), `status ${anonOrders.status}`);
  const anonCoupons = await rest('store_coupons?select=code&limit=1', { headers: anonHeaders });
  check('RLS: anon NAO acessa cupons', !anonCoupons.ok || (Array.isArray(anonCoupons.data) && anonCoupons.data.length === 0), `status ${anonCoupons.status}`);
  const anonCustomers = await rest('store_customers?select=email&limit=1', { headers: anonHeaders });
  check('RLS: anon NAO acessa clientes', !anonCustomers.ok || (Array.isArray(anonCustomers.data) && anonCustomers.data.length === 0), `status ${anonCustomers.status}`);
  const anonAudit = await rest('store_audit_logs?select=id&limit=1', { headers: anonHeaders });
  check('RLS: anon NAO acessa auditoria', !anonAudit.ok || (Array.isArray(anonAudit.data) && anonAudit.data.length === 0), `status ${anonAudit.status}`);
  const anonSettings = await rest('store_settings?select=store_name&limit=1', { headers: anonHeaders });
  check('RLS: anon le configuracoes publicas da loja', anonSettings.ok && anonSettings.data.length === 1);
} catch (err) {
  console.error('ERRO NO TESTE:', err.message);
  results.push({ name: 'excecao', ok: false, detail: err.message });
} finally {
  // Limpeza dos dados de QA
  try {
    if (order?.id) {
      await rest(`store_notifications?order_id=eq.${order.id}`, { method: 'DELETE' });
      await rest(`store_inventory_movements?order_id=eq.${order.id}`, { method: 'DELETE' });
      await rest(`store_audit_logs?entity_id=eq.${order.id}`, { method: 'DELETE' });
      await rest(`store_orders?id=eq.${order.id}`, { method: 'DELETE' });
    }
    await rest(`store_audit_logs?details->>coupon_code=eq.${couponCode}`, { method: 'DELETE' });
    if (couponId) await rest(`store_coupons?id=eq.${couponId}`, { method: 'DELETE' });
    const cust = await rest(`store_customers?email=eq.qa@cortex.local&select=id`);
    if (cust.data?.length) {
      const ids = cust.data.map((c) => c.id).join(',');
      await rest(`store_audit_logs?entity_id=in.(${ids})`, { method: 'DELETE' });
      await rest(`store_customers?email=eq.qa@cortex.local`, { method: 'DELETE' });
    }
    const leaked = await rest(`store_orders?customer_email=eq.qa@cortex.local&select=id`);
    console.log(`Limpeza: pedidos QA restantes = ${leaked.data?.length ?? '?'}; cupom removido = ${Boolean(couponId)}`);
  } catch (e) {
    console.error('Falha na limpeza:', e.message);
  }
}

const failed = results.filter((r) => !r.ok);
console.log(`\nRESUMO: ${results.length - failed.length}/${results.length} verificações OK`);
if (failed.length > 0) {
  console.log('FALHAS:', failed.map((f) => f.name).join(' | '));
  process.exit(1);
}
