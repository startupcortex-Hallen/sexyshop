// Aplica as migrations SQL versionadas no projeto Supabase via Management API.
// Uso: npm run db:push (requer SUPABASE_ACCESS_TOKEN e NEXT_PUBLIC_SUPABASE_URL no .env.local)
import fs from 'node:fs';
import path from 'node:path';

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
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

const env = { ...loadEnv('.env.local'), ...loadEnv('.env'), ...process.env };
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const ref = env.SUPABASE_PROJECT_REF || (supabaseUrl ? new URL(supabaseUrl).hostname.split('.')[0] : '');
const token = env.SUPABASE_ACCESS_TOKEN;

if (!token || !ref) {
  console.error('Defina SUPABASE_ACCESS_TOKEN e NEXT_PUBLIC_SUPABASE_URL (ou SUPABASE_PROJECT_REF) no .env.local');
  process.exit(1);
}

async function query(sql) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: sql }),
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const message = data?.message || data?.error || text || `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data;
}

const migrationsDir = path.join(process.cwd(), 'supabase', 'migrations');
const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

await query(`
  create table if not exists public.store_schema_migrations (
    version text primary key,
    applied_at timestamptz not null default now()
  );
`);

const appliedRows = await query('select version from public.store_schema_migrations order by version');
const applied = new Set((appliedRows || []).map((r) => r.version));

let count = 0;
for (const file of files) {
  if (applied.has(file)) {
    console.log(`= ${file} (ja aplicada)`);
    continue;
  }
  const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
  process.stdout.write(`> aplicando ${file} ... `);
  try {
    await query(sql);
    await query(`insert into public.store_schema_migrations (version) values ('${file.replace(/'/g, "''")}')`);
    console.log('ok');
    count += 1;
  } catch (err) {
    console.log('ERRO');
    console.error(err.message);
    process.exit(1);
  }
}
console.log(count === 0 ? 'Tudo atualizado.' : `${count} migration(s) aplicada(s).`);
