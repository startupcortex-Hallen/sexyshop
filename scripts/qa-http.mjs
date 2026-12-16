// Testes HTTP da loja em execucao (http://localhost:3000)
import fs from 'node:fs';
import crypto from 'node:crypto';

function loadEnv(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    let v = t.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[t.slice(0, i).trim()] = v;
  }
  return out;
}
const env = { ...loadEnv('.env.local'), ...process.env };
const base = env.QA_BASE_URL || 'http://localhost:3000';
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: Boolean(ok) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' â€” ' + detail : ''}`); };
const post = async (path, body, headers = {}) => {
  const res = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const text = await res.text();
  let data = null; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, ok: res.ok, data };
};
const get = async (path) => {
  const res = await fetch(base + path, { redirect: 'manual' });
  const text = await res.text();
  let data = null; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, ok: res.ok, data, text };
};

const restHeaders = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` };
const variantsRes = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/store_product_variants?select=id,stock_quantity,option_value,store_products(name,price,is_active)&is_active=eq.true&stock_quantity=gte.1&limit=10`, { headers: restHeaders });
const variants = await variantsRes.json();
const chosen = variants.find((v) => { const p = Array.isArray(v.store_products) ? v.store_products[0] : v.store_products; return p && p.is_active; });
check('Variante real obtida para os testes', Boolean(chosen), chosen ? `${chosen.id.slice(0, 8)}â€¦` : '');

// 1) Quote do carrinho
const quote = await post('/api/cart/quote', { items: [{ variant_id: chosen.id, quantity: 1 }], coupon_code: 'NAOEXISTE', cart_token: crypto.randomUUID() });
check('POST /api/cart/quote responde 200 com totais', quote.status === 200 && quote.data.quote && quote.data.quote.subtotal > 0, `subtotal ${quote.data?.quote?.subtotal}`);
check('Cupom inexistente retorna invÃ¡lido no quote', quote.data?.quote?.coupon?.valid === false);
const quoteOut = await post('/api/cart/quote', { items: [{ variant_id: chosen.id, quantity: 99 }], cart_token: crypto.randomUUID() });
check('Quote sinaliza estoque insuficiente (adjusted)', quoteOut.data?.quote?.hasIssues === true);

// 2) Busca de sugestoes
const suggest = await get('/api/search/suggest?q=gel');
check('Busca inteligente retorna sugestÃµes reais', suggest.status === 200 && Array.isArray(suggest.data.suggestions) && suggest.data.suggestions.length > 0, `${suggest.data?.suggestions?.length} sugestÃµes`);

// 3) CEP + frete (ViaCEP)
const cep = await get('/api/cep/47800100');
check('Consulta de CEP (ViaCEP) responde', cep.status === 200 && cep.data.address?.city, cep.data?.address ? `${cep.data.address.city}/${cep.data.address.state}` : `status ${cep.status}`);
if (cep.status === 200) {
  const ship = await post('/api/shipping/quote', { cep: '47800100', subtotal: 50 });
  const opts = ship.data?.options || [];
  check('Frete local em Barreiras calculado', ship.status === 200 && opts.some((o) => o.kind === 'local'), opts.map((o) => `${o.name}:${o.price}`).join(' | ').slice(0, 120));
  const shipFree = await post('/api/shipping/quote', { cep: '47800100', subtotal: 250 });
  check('Frete grÃ¡tis acima do limite na entrega local', (shipFree.data?.options || []).some((o) => o.kind === 'local' && o.isFree && o.price === 0));
  const shipOther = await post('/api/shipping/quote', { cep: '01310100', subtotal: 50 });
  check('Frete por regiÃ£o de CEP para outra cidade (Sudeste)', (shipOther.data?.options || []).some((o) => o.kind === 'cep_zone' && o.zoneId), (shipOther.data?.options || []).map((o) => `${o.name}:${o.price}`).join(' | ').slice(0, 140));
  const shipOtherFree = await post('/api/shipping/quote', { cep: '01310100', subtotal: 500 });
  check('Envio nacional NÃƒO fica grÃ¡tis pelo limite local', (shipOtherFree.data?.options || []).every((o) => o.kind !== 'cep_zone' || o.price > 0));
}

// 4) Newsletter
const email = `qa-news-${Date.now()}@cortex.local`;
const news = await post('/api/newsletter', { email, source: 'qa' });
check('Newsletter cadastra e-mail', news.status === 200 && news.data.ok === true);
// limpar newsletter de teste
await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/store_newsletter_subscribers?email=eq.${encodeURIComponent(email)}`, { method: 'DELETE', headers: restHeaders });

// 5) Checkout sem InfinitePay configurada -> 503 sem criar pedido
const testEmail = 'qa-checkout@cortex.local';
const beforeCountRes = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/store_orders?select=id&customer_email=eq.${encodeURIComponent(testEmail)}`, { headers: restHeaders });
const beforeCount = (await beforeCountRes.json()).length;
const checkout = await post('/api/checkout', {
  checkout_token: crypto.randomUUID(),
  items: [{ variant_id: chosen.id, quantity: 1 }],
  customer: { name: 'Cliente QA HTTP', email: testEmail, phone: '77999999999', cpf: '', marketing_consent: false, accept_terms: true },
  address: { cep: '47800100', street: 'Rua Teste', number: '10', complement: null, neighborhood: 'Centro', city: 'Barreiras', state: 'BA', recipient_name: 'Cliente QA HTTP', phone: '77999999999' },
  shipping_method_id: '00000000-0000-4000-8000-000000000000',
  coupon_code: null,
  notes: null,
});
const afterCountRes = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/store_orders?select=id&customer_email=eq.${encodeURIComponent(testEmail)}`, { headers: restHeaders });
const afterCount = (await afterCountRes.json()).length;
check('Checkout sem InfinitePay responde 503 PAYMENT_NOT_CONFIGURED', checkout.status === 503 && checkout.data.error === 'PAYMENT_NOT_CONFIGURED', `status ${checkout.status}`);
check('Nenhum pedido Ã³rfÃ£o Ã© criado sem meio de pagamento', beforeCount === afterCount);

// 6) Validacao de payload do checkout
const invalid = await post('/api/checkout', { checkout_token: 'invalido', items: [] });
check('Checkout rejeita payload invÃ¡lido (400)', invalid.status === 400 && Boolean(invalid.data.error));

// 7) Rotas protegidas / seguranca
const webhook = await post('/api/webhooks/infinitepay', { order_nsu: '999999', transaction_nsu: 'fake', invoice_slug: 'fake' });
check('Webhook nÃ£o confirma sem gateway configurado/verificaÃ§Ã£o', webhook.status === 503 || webhook.status === 200, `status ${webhook.status}`);
const cron = await get('/api/cron/automations');
check('Cron exige segredo (401 sem Authorization)', cron.status === 401);
const cronOk = await fetch(`${base}/api/cron/automations`, { headers: { Authorization: `Bearer ${env.CRON_SECRET}` } });
const cronData = await cronOk.json();
check('Cron autenticado executa automaÃ§Ãµes', cronOk.status === 200 && cronData.ok === true, JSON.stringify(cronData.summary?.notifications ?? {}).slice(0, 100));
const review = await post('/api/reviews', { product_id: chosen.id, rating: 5, comment: 'ComentÃ¡rio de teste automatizado' });
check('AvaliaÃ§Ã£o exige login (401)', review.status === 401);
const statusApi = await get('/api/orders/999999/status?token=abc');
check('Status de pedido inexistente retorna 404', statusApi.status === 404);
const recover = await get('/api/cart/recover?token=00000000-0000-4000-8000-000000000000');
check('RecuperaÃ§Ã£o de carrinho inexistente retorna 404', recover.status === 404);

// 8) Admin sem sessao nao vaza dados
const adminRes = await fetch(`${base}/admin`, { redirect: 'manual' });
const adminText = await adminRes.text();
check('Admin sem sessÃ£o nÃ£o renderiza dados do dashboard', !adminText.includes('Faturamento total') && !adminText.includes('Vendas do dia'), `status ${adminRes.status}`);

const failed = results.filter((r) => !r.ok);
console.log(`\nRESUMO HTTP: ${results.length - failed.length}/${results.length} OK`);
if (failed.length) { console.log('FALHAS:', failed.map((f) => f.name).join(' | ')); process.exit(1); }

