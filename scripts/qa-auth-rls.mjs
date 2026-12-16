// Verifica autenticacao admin, politicas RLS para usuario autenticado e protecao contra escalonamento de privilegio.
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
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const svc = env.SUPABASE_SERVICE_ROLE_KEY;
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: Boolean(ok) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); };
const svcHeaders = { apikey: svc, Authorization: `Bearer ${svc}`, 'Content-Type': 'application/json' };

async function signIn(email, password) {
  const res = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: anon, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const data = await res.json();
  return { ok: res.ok, data };
}
async function restAs(path, token, opts = {}) {
  const res = await fetch(`${url}/rest/v1/${path}`, { method: opts.method || 'GET', headers: { apikey: anon, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(opts.headers || {}) }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: res.ok, status: res.status, data };
}

// 1) Login do administrador criado via script
const admin = await signIn('admin@barreirassexshop.com.br', 'Cortex@Barreiras2026!');
check('Login do administrador funciona no Supabase Auth', admin.ok && Boolean(admin.data.access_token));
const adminToken = admin.data.access_token;
const adminId = admin.data.user?.id;
const prof = await restAs(`store_profiles?id=eq.${adminId}&select=role,full_name`, adminToken);
check('Perfil do administrador tem role = admin', prof.ok && prof.data[0]?.role === 'admin');
const adminOrders = await restAs('store_orders?select=id&limit=1', adminToken);
check('RLS: admin autenticado acessa pedidos', adminOrders.ok && Array.isArray(adminOrders.data));
const adminCoupons = await restAs('store_coupons?select=id&limit=1', adminToken);
check('RLS: admin autenticado acessa cupons', adminCoupons.ok && Array.isArray(adminCoupons.data));
const adminAudit = await restAs('store_audit_logs?select=id&limit=1', adminToken);
check('RLS: admin autenticado acessa auditoria', adminAudit.ok && Array.isArray(adminAudit.data));

// 2) Usuario comum: nao ve dados alheios e nao consegue se promover
const tempEmail = `qa-user-${Date.now()}@cortex.local`;
const tempPassword = 'QaUser#2026!';
const createRes = await fetch(`${url}/auth/v1/admin/users`, { method: 'POST', headers: svcHeaders, body: JSON.stringify({ email: tempEmail, password: tempPassword, email_confirm: true, user_metadata: { full_name: 'Usuário QA' } }) });
const created = await createRes.json();
const tempId = created.id;
check('Usuário comum de teste criado e perfil automático gerado', Boolean(tempId) && createRes.ok);
const profileAuto = await fetch(`${url}/rest/v1/store_profiles?id=eq.${tempId}&select=role,full_name`, { headers: svcHeaders });
const profileAutoData = await profileAuto.json();
check('Trigger de novo usuário criou perfil "customer"', profileAutoData[0]?.role === 'customer');

const userLogin = await signIn(tempEmail, tempPassword);
const userToken = userLogin.data.access_token;
check('Login do usuário comum funciona', Boolean(userToken));
const userOrders = await restAs('store_orders?select=id&limit=5', userToken);
check('RLS: usuário comum não vê pedidos de terceiros', userOrders.ok && Array.isArray(userOrders.data) && userOrders.data.length === 0, `status ${userOrders.status}`);
const userCoupons = await restAs('store_coupons?select=code&limit=5', userToken);
check('RLS: usuário comum não vê cupons', !userCoupons.ok || (Array.isArray(userCoupons.data) && userCoupons.data.length === 0), `status ${userCoupons.status}`);
const userCustomers = await restAs('store_customers?select=email&limit=5', userToken);
check('RLS: usuário comum não vê clientes', userCustomers.ok && Array.isArray(userCustomers.data) && userCustomers.data.length === 0);
const escalate = await restAs(`store_profiles?id=eq.${tempId}`, userToken, { method: 'PATCH', body: { role: 'admin' }, headers: { Prefer: 'return=representation' } });
check('Trigger bloqueia escalonamento de privilégio (role -> admin)', !escalate.ok || escalate.data?.length === 0 || escalate.data?.[0]?.role === 'customer', escalate.ok ? JSON.stringify(escalate.data?.[0]?.role) : `status ${escalate.status}`);
const roleAfter = await fetch(`${url}/rest/v1/store_profiles?id=eq.${tempId}&select=role`, { headers: svcHeaders });
const roleAfterData = await roleAfter.json();
check('Role do usuário permanece customer após tentativa', roleAfterData[0]?.role === 'customer');

// limpeza do usuario temporario
await fetch(`${url}/auth/v1/admin/users/${tempId}`, { method: 'DELETE', headers: svcHeaders });
const afterDelete = await fetch(`${url}/rest/v1/store_profiles?id=eq.${tempId}&select=id`, { headers: svcHeaders });
check('Limpeza: usuário temporário removido (perfil em cascata)', (await afterDelete.json()).length === 0);

const failed = results.filter((r) => !r.ok);
console.log(`\nRESUMO RLS/AUTH: ${results.length - failed.length}/${results.length} OK`);
if (failed.length) { console.log('FALHAS:', failed.map((f) => f.name).join(' | ')); process.exit(1); }
