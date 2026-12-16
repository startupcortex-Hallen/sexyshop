// Cria (ou atualiza a senha de) um usuario administrador no Supabase Auth
// e define role = 'admin' em store_profiles.
// Uso: node scripts/create-admin.mjs email@dominio.com "SenhaForte123" "Nome Completo"
import fs from 'node:fs';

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
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const email = (process.argv[2] || '').trim().toLowerCase();
const password = process.argv[3] || '';
const fullName = process.argv[4] || 'Administrador';

if (!url || !serviceKey) {
  console.error('Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local');
  process.exit(1);
}
if (!email || password.length < 8) {
  console.error('Uso: node scripts/create-admin.mjs email@dominio.com "SenhaCom8+Chars" "Nome Completo"');
  process.exit(1);
}

const authHeaders = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' };
const restHeaders = { ...authHeaders, Prefer: 'resolution=merge-duplicates' };

async function findUserByEmail() {
  for (let page = 1; page <= 20; page++) {
    const res = await fetch(`${url}/auth/v1/admin/users?page=${page}&per_page=200`, { headers: authHeaders });
    if (!res.ok) throw new Error(`Falha ao listar usuários: HTTP ${res.status}`);
    const data = await res.json();
    const users = data.users || [];
    const found = users.find((u) => (u.email || '').toLowerCase() === email);
    if (found) return found;
    if (users.length < 200) break;
  }
  return null;
}

let userId = null;
let created = false;

const createRes = await fetch(`${url}/auth/v1/admin/users`, {
  method: 'POST',
  headers: authHeaders,
  body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { full_name: fullName } }),
});
const createText = await createRes.text();
let createData = null;
try {
  createData = createText ? JSON.parse(createText) : null;
} catch {
  createData = null;
}

if (createRes.ok && createData?.id) {
  userId = createData.id;
  created = true;
} else {
  const existing = await findUserByEmail();
  if (!existing) {
    console.error('Não foi possível criar o usuário:', createData?.msg || createData?.message || createData?.error_description || createText);
    process.exit(1);
  }
  userId = existing.id;
  const updateRes = await fetch(`${url}/auth/v1/admin/users/${userId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ password, email_confirm: true, user_metadata: { ...(existing.user_metadata || {}), full_name: fullName } }),
  });
  if (!updateRes.ok) {
    const t = await updateRes.text();
    console.error('Não foi possível atualizar a senha do usuário existente:', t);
    process.exit(1);
  }
}

// Garante o perfil de administrador na tabela isolada store_profiles
const upsertRes = await fetch(`${url}/rest/v1/store_profiles?on_conflict=id`, {
  method: 'POST',
  headers: restHeaders,
  body: JSON.stringify({ id: userId, full_name: fullName, role: 'admin' }),
});
if (!upsertRes.ok) {
  const t = await upsertRes.text();
  console.error('Falha ao definir perfil de administrador:', t);
  process.exit(1);
}

console.log(`${created ? 'Administrador criado' : 'Administrador atualizado'}: ${email} (id ${userId})`);
