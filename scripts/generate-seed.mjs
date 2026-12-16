// Gera a migration de seed (0005) a partir dos dados reais coletados da loja de referencia.
// Fonte: scripts/data/reference-products.json (nome, preco, descricao, imagem, estoque e URL reais).
import fs from 'node:fs';
import path from 'node:path';

const rawJson = fs.readFileSync(path.join(process.cwd(), 'scripts/data/reference-products.json'), 'utf8').replace(/^\uFEFF/, '');
const products = JSON.parse(rawJson);

// Remove duplicatas de URL mantendo a primeira ocorrencia
const seen = new Set();
const list = products.filter((p) => {
  if (seen.has(p.url)) return false;
  seen.add(p.url);
  return true;
});

if (list.length !== 67) {
  console.error('Esperado 67 produtos unicos, encontrado', list.length);
  process.exit(1);
}

const CATEGORIES = [
  ['lubrificantes', 'Lubrificantes', 'Géis, óleos e lubrificantes íntimos para mais conforto e prazer.', 21],
  ['anal', 'Anal', 'Plugs, kits e dessensibilizantes para uma exploração segura e confortável.', 50],
  ['vibradores', 'Vibradores', 'Vibradores, bullets e estimuladores para todos os gostos.', 45],
  ['excitantes', 'Excitantes', 'Géis e produtos excitantes para intensificar as sensações.', 26],
  ['para-eles', 'Para Eles', 'Masturbadores, cápsulas e acessórios pensados para o prazer masculino.', 51],
  ['afrodisiacos', 'Afrodisíacos', 'Óleos, géis e produtos afrodisíacos para esquentar o clima.', 4],
  ['bolinhas', 'Bolinhas', 'Bolinhas explosivas e sensoriais para brincadeiras refrescantes.', 30],
  ['oral', 'Oral', 'Géis, sprays e sabores para deixar os momentos orais ainda melhores.', 0],
  ['brincadeiras', 'Brincadeiras', 'Jogos, baralhos e dados para divertir e apimentar a relação.', 1],
  ['fetiche-e-acessorios', 'Fetiche e Acessórios', 'Algemas, harness, cintos e acessórios para explorar fantasias.', 44],
  ['proteses', 'Próteses', 'Próteses realistas e cintas para ampliar possibilidades.', 47],
  ['kits', 'Kits', 'Kits prontos com tudo o que você precisa.', 33],
  ['lingerie-e-fantasias', 'Lingerie e Fantasias', 'Calcinhas, bodies, lingeries e fantasias para todas as ocasiões.', 23],
  ['bem-estar-e-autocuidado', 'Bem-estar e Autocuidado', 'Sabonetes íntimos, brumas, óleos e cuidados para o dia a dia.', 27],
];

const BRANDS = [
  ['sedenta', 'Sedenta'],
  ['deborah-secco', 'Deborah Secco'],
  ['intt', 'INTT'],
  ['sexy-fantasy', 'Sexy Fantasy'],
  ['momozin', 'Momozin'],
  ['kama-sutra', 'Kama Sutra'],
  ['nix', 'Nix'],
  ['poesie', 'Poésie'],
  ['phero', 'Phero'],
];

// [categoria, marca, tipoOpcao, opcoes[]]
const MAP = [
  ['oral', 'sexy-fantasy', 'Sabor', ['Bala de Goma', 'Chiclete', 'Menta', 'Framboesa', 'Ice Menta', 'Morango']],
  ['brincadeiras', null],
  ['lingerie-e-fantasias', null, 'Frase', ['Puta', 'Putinha']],
  ['brincadeiras', null],
  ['afrodisiacos', null],
  ['fetiche-e-acessorios', null, 'Cor', ['Vermelho', 'Preto']],
  ['excitantes', 'sedenta'],
  ['lubrificantes', null],
  ['para-eles', null],
  ['lingerie-e-fantasias', null, 'Cor', ['Branca', 'Verde água', 'Amarelo manteiga', 'Azul céu']],
  ['bem-estar-e-autocuidado', null, 'Aroma', ['Algodão doce', 'Ylang Ylang', 'Menta']],
  ['brincadeiras', null],
  ['lingerie-e-fantasias', null, 'Cor', ['Vermelho', 'Preto', 'Branco', 'Amarelo manteiga']],
  ['lubrificantes', 'intt'],
  ['excitantes', 'sedenta'],
  ['afrodisiacos', null],
  ['oral', 'momozin', 'Sabor', ['Frutas vermelhas', 'Momozin (Morango com Chantilly)']],
  ['bem-estar-e-autocuidado', null],
  ['brincadeiras', null],
  ['excitantes', 'sedenta'],
  ['lingerie-e-fantasias', null, 'Cor', ['Preto', 'Vermelho', 'Branco', 'Rosa', 'Onça', 'Rosa com preto']],
  ['lubrificantes', null],
  ['lingerie-e-fantasias', null, 'Cor', ['Branco', 'Vermelho', 'Preto', 'Rosa']],
  ['lingerie-e-fantasias', 'nix', 'Cor', ['Preto', 'Vermelho', 'Branco']],
  ['lubrificantes', 'sedenta'],
  ['vibradores', null],
  ['excitantes', 'deborah-secco'],
  ['bem-estar-e-autocuidado', 'deborah-secco'],
  ['excitantes', null],
  ['oral', null, 'Sabor', ['Chiclete', 'Menta Extra Forte', 'Morango']],
  ['bolinhas', null],
  ['bolinhas', null],
  ['oral', 'momozin'],
  ['kits', null],
  ['anal', null],
  ['para-eles', null],
  ['para-eles', null],
  ['lingerie-e-fantasias', null],
  ['brincadeiras', 'kama-sutra'],
  ['oral', null],
  ['bem-estar-e-autocuidado', null],
  ['afrodisiacos', 'intt'],
  ['bem-estar-e-autocuidado', null, 'Sabor', ['Chiclete', 'Morango', 'Hot']],
  ['fetiche-e-acessorios', null],
  ['fetiche-e-acessorios', null, 'Cor', ['Vermelho', 'Preto']],
  ['vibradores', null],
  ['vibradores', null, 'Cor', ['Roxo', 'Rosa']],
  ['proteses', null],
  ['vibradores', null],
  ['para-eles', null],
  ['anal', null, 'Cor', ['Rosa', 'Roxo', 'Vermelho']],
  ['para-eles', null],
  ['vibradores', null],
  ['para-eles', null, 'Textura', ['Clicker (verde)', 'Silky (cinza)', 'Spider (roxo)', 'Stepper (rosa)', 'Twister (laranja)', 'Wavy (azul)']],
  ['fetiche-e-acessorios', null, 'Sabor', ['Menta', 'Morango', 'Chiclete']],
  ['proteses', null],
  ['proteses', null, 'Cor', ['Bege', 'Marrom', 'Preto']],
  ['lingerie-e-fantasias', null, 'Cor', ['Marrom', 'Branco', 'Preto', 'Vermelho']],
  ['lingerie-e-fantasias', null, 'Cor', ['Preto', 'Branco']],
  ['oral', null, 'Sabor', ['Morango', 'Hortelã']],
  ['fetiche-e-acessorios', null],
  ['bem-estar-e-autocuidado', 'poesie', 'Sabor', ['Morango', 'Chiclete']],
  ['afrodisiacos', 'phero'],
  ['para-eles', null],
  ['lingerie-e-fantasias', null],
  ['afrodisiacos', null],
  ['lingerie-e-fantasias', null],
];

if (MAP.length !== list.length) {
  console.error('MAP divergente:', MAP.length, list.length);
  process.exit(1);
}

// Ofertas reais observadas na vitrine de referencia (preco "de" riscado)
const COMPARE_AT = { 3: 21.9, 8: 34.9, 33: 89.9, 60: 149.9, 63: 69.9 };
const FEATURED = new Set([25, 26, 23, 33, 16, 44, 0, 45]);
const RECOMMENDED = new Set([42, 54, 62, 46, 8, 27, 38, 10]);

// Ordem real da secao "Acabaram de chegar" da referencia (mais recentes primeiro)
const RECENT_ORDER = [3, 48, 49, 50, 51, 0, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66];
const hoursAgo = (i) => {
  const pos = RECENT_ORDER.indexOf(i);
  return pos >= 0 ? pos + 1 : 40 + i;
};

const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const n = (v) => (v === null || v === undefined ? 'null' : String(v));
const slugOf = (url) => url.split('/produtos/')[1].replace(/\/$/, '');
const imageOf = (p) => p.image;

const lines = [];
lines.push('-- ============================================================');
lines.push('-- PROJETO CORTEX - 0005 - Seed inicial com catalogo REAL');
lines.push('-- Fonte: vitrine publica de barreirassexshop.com.br (nomes, precos,');
lines.push('-- descricoes, imagens, estoque e variacoes reais).');
lines.push('-- Valores de frete, banners e textos institucionais sao configuraveis');
lines.push('-- no painel administrativo.');
lines.push('-- ============================================================');
lines.push('');

lines.push('-- Configuracoes iniciais da loja (dados reais da marca)');
lines.push(`update public.store_settings set
  store_name = 'Barreiras Sex Shop',
  tagline = 'by Universo Íntimo',
  seo_title = 'Barreiras Sex Shop by Universo Íntimo | Bem-estar e autocuidado íntimo',
  seo_description = 'Loja online de Barreiras (BA), desde 2017, com produtos de bem-estar e autocuidado íntimo. Entrega discreta, parcelamento e atendimento pelo WhatsApp.',
  whatsapp = '5577999510020',
  email = 'universointimobrrs@gmail.com',
  phone = '77999510020',
  address_text = 'Barreiras - BA · Loja online',
  announcement_text = 'Entrega discreta · 3x sem juros acima de R$ 100 · Frete grátis acima de R$ 200 para Barreiras',
  free_shipping_threshold = 200,
  interest_free_installments = 3,
  max_installments = 12,
  min_installment_value = 20,
  age_gate_enabled = true,
  loyalty_enabled = false
where id = 1;`);
lines.push('');

lines.push('-- Marcas identificadas nos produtos reais');
for (const [slug, name] of BRANDS) {
  lines.push(`insert into public.store_brands (name, slug) values (${q(name)}, ${q(slug)}) on conflict (slug) do nothing;`);
}
lines.push('');

lines.push('-- Categorias comerciais');
for (let i = 0; i < CATEGORIES.length; i++) {
  const [slug, name, description, imgIdx] = CATEGORIES[i];
  const img = imageOf(list[imgIdx]);
  lines.push(`insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values (${q(name)}, ${q(slug)}, ${q(description)}, ${q(img)}, ${i + 1}, true, true) on conflict (slug) do nothing;`);
}
lines.push('');

lines.push('-- Produtos reais do catalogo');
for (let i = 0; i < list.length; i++) {
  const p = list[i];
  const [cat, brand] = MAP[i];
  const slug = slugOf(p.url);
  const name = p.name;
  const desc = (p.description || '').trim();
  const shortDesc = desc;
  const stock = p.stock === null || p.stock === undefined || p.stock === '' ? 5 : Number(p.stock);
  const price = Number(p.price);
  const compareAt = COMPARE_AT[i] ?? null;
  const sku = `BSS-${String(i + 1).padStart(3, '0')}`;
  const created = `now() - interval '${hoursAgo(i)} hours'`;
  const brandExpr = brand ? `(select id from public.store_brands where slug = ${q(brand)})` : 'null';
  const catExpr = `(select id from public.store_categories where slug = ${q(cat)})`;
  lines.push(`insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values (${catExpr}, ${brandExpr}, ${q(name)}, ${q(slug)}, ${q(shortDesc)}, ${q(desc)}, ${n(price)}, ${n(compareAt)}, ${q(sku)}, true, ${FEATURED.has(i)}, ${RECOMMENDED.has(i)}, ${created}, now());`);
  lines.push(`insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, ${q(imageOf(p))}, ${q(name)}, 0, true from public.store_products where slug = ${q(slug)};`);

  const optionType = MAP[i][2];
  const options = MAP[i][3];
  if (options && options.length > 0) {
    // Distribui o estoque real total entre as opcoes (soma permanece igual ao estoque real)
    const base = Math.floor(stock / options.length);
    const rem = stock % options.length;
    options.forEach((opt, oi) => {
      const vStock = base + (oi < rem ? 1 : 0);
      lines.push(`insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, ${q(optionType)}, ${q(opt)}, ${vStock}, ${q(`${sku}-${String(oi + 1).padStart(2, '0')}`)}, ${oi} from public.store_products where slug = ${q(slug)};`);
    });
  } else {
    lines.push(`insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', ${stock}, ${q(`${sku}-01`)}, 0 from public.store_products where slug = ${q(slug)};`);
  }
  lines.push('');
}

lines.push('-- Banners iniciais da homepage (editaveis no painel)');
const bannerImg = (idx) => imageOf(list[idx]);
const banners = [
  {
    title: 'Prazer, cuidado e bem-estar íntimo.',
    subtitle: 'Desde 2017 em Barreiras, a Barreiras Sex Shop by Universo Íntimo cuida da sua experiência com discrição e atendimento de verdade.',
    description: null,
    badge: 'Entrega discreta',
    image_url: bannerImg(45),
    cta_label: 'Explorar catálogo',
    cta_url: '/produtos',
    placement: 'hero',
    position: 1,
  },
  {
    title: 'Até 3x sem juros no cartão.',
    subtitle: 'Nas compras a partir de R$ 100 você parcela sem juros. No Pix, o pagamento é rápido e seguro pelo checkout InfinitePay.',
    description: null,
    badge: 'Parcele sem juros',
    image_url: bannerImg(25),
    cta_label: 'Ver ofertas',
    cta_url: '/ofertas',
    placement: 'hero',
    position: 2,
  },
  {
    title: 'Kit 4 Plugs Anais',
    subtitle: '50% OFF',
    description: 'Quatro diâmetros diferentes para explorar no seu ritmo.',
    badge: 'Oferta',
    image_url: bannerImg(33),
    cta_label: 'Aproveitar oferta',
    cta_url: '/produto/kit-com-4-plugs-anais-diferentes-diametros',
    placement: 'secondary',
    position: 1,
  },
  {
    title: 'Lingerie & Fantasias',
    subtitle: 'Para se sentir bem do seu jeito',
    description: 'Calcinhas, bodies e fantasias selecionadas para todas as ocasiões.',
    badge: 'Coleção',
    image_url: bannerImg(23),
    cta_label: 'Ver lingerie',
    cta_url: '/categoria/lingerie-e-fantasias',
    placement: 'secondary',
    position: 2,
  },
  {
    title: 'Entrega grátis em Barreiras',
    subtitle: 'Em compras acima de R$ 200',
    description: 'Válido para bairros dentro da cidade de Barreiras (BA), com embalagem discreta.',
    badge: 'Barreiras (BA)',
    image_url: bannerImg(27),
    cta_label: 'Saiba mais',
    cta_url: '/entrega-gratis',
    placement: 'secondary',
    position: 3,
  },
];
for (const b of banners) {
  lines.push(`insert into public.store_banners (title, subtitle, description, badge, image_url, cta_label, cta_url, placement, position, is_active)
values (${q(b.title)}, ${q(b.subtitle)}, ${q(b.description)}, ${q(b.badge)}, ${q(b.image_url)}, ${q(b.cta_label)}, ${q(b.cta_url)}, ${q(b.placement)}, ${b.position}, true);`);
}
lines.push('');

lines.push('-- Secoes da homepage (ordem, visibilidade e textos editaveis no painel)');
const sections = [
  ['hero', 'Destaques', null, 1, {}],
  ['benefits', null, null, 2, {
    items: [
      { icon: 'shield', title: 'Compra segura', text: 'Ambiente protegido e dados tratados com sigilo.' },
      { icon: 'truck', title: 'Entrega discreta', text: 'Embalagem neutra, sem identificação do conteúdo.' },
      { icon: 'credit-card', title: 'Até 3x sem juros', text: 'Em compras a partir de R$ 100 no cartão.' },
      { icon: 'message-circle', title: 'Atendimento humano', text: 'Tire dúvidas pelo WhatsApp antes de comprar.' },
    ],
  }],
  ['categories', 'Navegue por categorias', 'Encontre exatamente o que você procura', 3, { limit: 14 }],
  ['secondary_banners', null, null, 4, {}],
  ['offers', 'Ofertas do dia', 'Descontos reais em produtos selecionados', 5, { limit: 8 }],
  ['featured', 'Produtos em destaque', 'Selecionados com carinho para você', 6, { limit: 8 }],
  ['best_sellers', 'Mais vendidos', 'Os queridinhos de quem já compra com a gente', 7, { limit: 8 }],
  ['new_arrivals', 'Acabaram de chegar', 'Novidades fresquinhas no catálogo', 8, { limit: 8 }],
  ['kits', 'Kits e combos', 'Tudo junto para uma experiência completa', 9, { limit: 4 }],
  ['recommended', 'Recomendados para você', 'Escolhas que combinam com o seu momento', 10, { limit: 8 }],
  ['store_benefits', 'Por que comprar na Barreiras Sex Shop', null, 11, {
    items: [
      { title: 'Sem juros até 3x', text: 'Nas compras a partir de R$ 100, parcele sem juros até 3x no cartão de crédito.' },
      { title: 'Entrega grátis em Barreiras', text: 'Em compras a partir de R$ 200 sua entrega sai grátis para bairros dentro da cidade de Barreiras (BA).' },
      { title: 'Atendimento personalizado no WhatsApp', text: 'Fale com a gente pelo WhatsApp (77) 99951-0020 e tire suas dúvidas com discrição.' },
    ],
  }],
  ['newsletter', 'Receba ofertas com exclusividade', 'Cadastre seu e-mail e receba novidades e cupons. Sem spam.', 12, {}],
];
for (const [key, title, subtitle, position, config] of sections) {
  lines.push(`insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values (${q(key)}, ${q(title)}, ${q(subtitle)}, ${position}, true, ${q(JSON.stringify(config))}::jsonb)
on conflict (section_key) do nothing;`);
}
lines.push('');

lines.push('-- Modalidades e regioes de entrega iniciais (ajuste os valores no painel)');
lines.push(`insert into public.store_shipping_methods (name, description, kind, base_price, free_above, min_days, max_days, city, state, instructions, is_active, position)
values
  ('Entrega local em Barreiras', 'Entrega discreta na cidade de Barreiras (BA), em embalagem neutra.', 'local', 10.00, 200.00, 1, 2, 'Barreiras', 'BA', 'Entregamos em bairros da cidade de Barreiras (BA). O prazo e combinado com a nossa equipe.', true, 1),
  ('Envio para outras cidades', 'Envio para todo o Brasil com embalagem neutra e código de rastreio.', 'cep_zone', 0, 0, 3, 12, null, null, 'O prazo comeca a contar apos a confirmacao do pagamento.', true, 2),
  ('Retirada', 'Retirada combinada com a loja (habilitar somente se disponivel).', 'pickup', 0, 0, 0, 1, null, null, 'Retirada mediante combinacao previa pelo WhatsApp.', false, 3);`);
lines.push(`insert into public.store_shipping_zones (method_id, name, cep_from, cep_to, price, min_days, max_days)
select id, z.name, z.cep_from, z.cep_to, z.price, z.min_days, z.max_days
from public.store_shipping_methods m
cross join (values
  ('Sudeste (SP, RJ, ES, MG)', '01000000', '39999999', 29.90, 4, 10),
  ('Nordeste (BA e demais estados)', '40000000', '65999999', 24.90, 3, 9),
  ('Norte', '66000000', '69999999', 36.90, 6, 14),
  ('Centro-Oeste', '70000000', '79999999', 32.90, 5, 12),
  ('Sul', '80000000', '99999999', 34.90, 5, 12)
) as z(name, cep_from, cep_to, price, min_days, max_days)
where m.kind = 'cep_zone' and m.name = 'Envio para outras cidades';`);
lines.push('');

const outPath = path.join(process.cwd(), 'supabase/migrations/0005_seed_catalog.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log('Seed gerado:', outPath, '| produtos:', list.length, '| linhas:', lines.length);
