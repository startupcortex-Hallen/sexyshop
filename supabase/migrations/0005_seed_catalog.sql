-- ============================================================
-- PROJETO CORTEX - 0005 - Seed inicial com catalogo REAL
-- Fonte: vitrine publica de barreirassexshop.com.br (nomes, precos,
-- descricoes, imagens, estoque e variacoes reais).
-- Valores de frete, banners e textos institucionais sao configuraveis
-- no painel administrativo.
-- ============================================================

-- Configuracoes iniciais da loja (dados reais da marca)
update public.store_settings set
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
where id = 1;

-- Marcas identificadas nos produtos reais
insert into public.store_brands (name, slug) values ('Sedenta', 'sedenta') on conflict (slug) do nothing;
insert into public.store_brands (name, slug) values ('Deborah Secco', 'deborah-secco') on conflict (slug) do nothing;
insert into public.store_brands (name, slug) values ('INTT', 'intt') on conflict (slug) do nothing;
insert into public.store_brands (name, slug) values ('Sexy Fantasy', 'sexy-fantasy') on conflict (slug) do nothing;
insert into public.store_brands (name, slug) values ('Momozin', 'momozin') on conflict (slug) do nothing;
insert into public.store_brands (name, slug) values ('Kama Sutra', 'kama-sutra') on conflict (slug) do nothing;
insert into public.store_brands (name, slug) values ('Nix', 'nix') on conflict (slug) do nothing;
insert into public.store_brands (name, slug) values ('Poésie', 'poesie') on conflict (slug) do nothing;
insert into public.store_brands (name, slug) values ('Phero', 'phero') on conflict (slug) do nothing;

-- Categorias comerciais
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Lubrificantes', 'lubrificantes', 'Géis, óleos e lubrificantes íntimos para mais conforto e prazer.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/f9940_2-a8419483a1a607696017787730537480-480-0.webp', 1, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Anal', 'anal', 'Plugs, kits e dessensibilizantes para uma exploração segura e confortável.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/whatsapp-image-2024-09-10-at-17-57-31-f7a41b963143562c8517260050347172-480-0.webp', 2, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Vibradores', 'vibradores', 'Vibradores, bullets e estimuladores para todos os gostos.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/1-c19d96c8c28aa7da8317767238018081-480-0.webp', 3, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Excitantes', 'excitantes', 'Géis e produtos excitantes para intensificar as sensações.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/whatsapp-image-2025-09-26-at-19-19-19-522fbc50e6a3b360ee17589251789506-480-0.webp', 4, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Para Eles', 'para-eles', 'Masturbadores, cápsulas e acessórios pensados para o prazer masculino.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/mc-071-004-a898ad9210ff61452f17867413680921-480-0.webp', 5, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Afrodisíacos', 'afrodisiacos', 'Óleos, géis e produtos afrodisíacos para esquentar o clima.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/442131-b19bddc5947fc40fc517970407829055-480-0.webp', 6, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Bolinhas', 'bolinhas', 'Bolinhas explosivas e sensoriais para brincadeiras refrescantes.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/esquenta-esfria-6193527247141d40a017044922592084-480-0.webp', 7, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Oral', 'oral', 'Géis, sprays e sabores para deixar os momentos orais ainda melhores.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/d_nq_np_2x_704394-mlb120455277800_112026-f-gel-corporal-termico-yummy-15ml-sexy-fantasy-sabores-d1bf909a56d6659f5617967604445308-480-0.webp', 8, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Brincadeiras', 'brincadeiras', 'Jogos, baralhos e dados para divertir e apimentar a relação.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/dp1300_1-1045e112576ee7a05b17970233818178-480-0.webp', 9, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Fetiche e Acessórios', 'fetiche-e-acessorios', 'Algemas, harness, cintos e acessórios para explorar fantasias.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/4d896e5d132d952a2634aa595413e6d6awsaccesskeyidakiatclmsgfx4j7tu445expires1684075913signatureaqdrrxrijov6jclin9quoz8pd4i3d-4a40c7d0bfe1963e8a16814839350268-480-0.webp', 10, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Próteses', 'proteses', 'Próteses realistas e cintas para ampliar possibilidades.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/bw-008105nr-001-1-7edc174a5fbd8a4a6817807716782569-480-0.webp', 11, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Kits', 'kits', 'Kits prontos com tudo o que você precisa.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/ap-011-005-a562ac5fc50c4d1d5e17557209297330-480-0.webp', 12, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Lingerie e Fantasias', 'lingerie-e-fantasias', 'Calcinhas, bodies, lingeries e fantasias para todas as ocasiões.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/sem-titulo-4-2e7f8cc688191e792417659669174384-480-0.webp', 13, true, true) on conflict (slug) do nothing;
insert into public.store_categories (name, slug, description, image_url, position, is_active, is_featured) values ('Bem-estar e Autocuidado', 'bem-estar-e-autocuidado', 'Sabonetes íntimos, brumas, óleos e cuidados para o dia a dia.', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/campanha-deborah-intti0696-376c7376df3bd9d84b17973413016406-480-0.webp', 14, true, true) on conflict (slug) do nothing;

-- Produtos reais do catalogo
insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'oral'), (select id from public.store_brands where slug = 'sexy-fantasy'), 'GEL PARA ORAL YUMMY (TÉRMICO)', 'gel-para-oral-yummy-termico', 'Gel para oral Yummy térmico com sabor delicioso e aquecimento suave. Intensifique beijos e preliminares. Experimente agora!', 'Gel para oral Yummy térmico com sabor delicioso e aquecimento suave. Intensifique beijos e preliminares. Experimente agora!', 24.9, null, 'BSS-001', true, true, false, now() - interval '6 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/d_nq_np_2x_704394-mlb120455277800_112026-f-gel-corporal-termico-yummy-15ml-sexy-fantasy-sabores-d1bf909a56d6659f5617967604445308-480-0.webp', 'GEL PARA ORAL YUMMY (TÉRMICO)', 0, true from public.store_products where slug = 'gel-para-oral-yummy-termico';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Bala de Goma', 3, 'BSS-001-01', 0 from public.store_products where slug = 'gel-para-oral-yummy-termico';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Chiclete', 3, 'BSS-001-02', 1 from public.store_products where slug = 'gel-para-oral-yummy-termico';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Menta', 2, 'BSS-001-03', 2 from public.store_products where slug = 'gel-para-oral-yummy-termico';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Framboesa', 2, 'BSS-001-04', 3 from public.store_products where slug = 'gel-para-oral-yummy-termico';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Ice Menta', 2, 'BSS-001-05', 4 from public.store_products where slug = 'gel-para-oral-yummy-termico';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Morango', 2, 'BSS-001-06', 5 from public.store_products where slug = 'gel-para-oral-yummy-termico';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'brincadeiras'), null, 'JOGO DE TABULEIRO DUELO DO PRAZER PICANTE', 'jogo-de-tabuleiro-duelo-do-prazer-picante-1t9px', 'Jogo de dados adulto 18+ com cartela de desafios e peças temáticas. Ideal para momentos divertidos e picantes. Compre agora!', 'Jogo de dados adulto 18+ com cartela de desafios e peças temáticas. Ideal para momentos divertidos e picantes. Compre agora!', 39.9, null, 'BSS-002', true, false, false, now() - interval '41 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/dp1300_1-1045e112576ee7a05b17970233818178-480-0.webp', 'JOGO DE TABULEIRO DUELO DO PRAZER PICANTE', 0, true from public.store_products where slug = 'jogo-de-tabuleiro-duelo-do-prazer-picante-1t9px';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-002-01', 0 from public.store_products where slug = 'jogo-de-tabuleiro-duelo-do-prazer-picante-1t9px';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'CALCINHA COM FRASE EM STRASS NO TULE - VERMELHA', 'calcinha-com-frase-em-strass-no-tule-vermelha-5tw34', 'Sensualidade em cada detalhe: Calcinha com frase em strass &#128293;Sinta-se poderosa, sexy e confiante com nossa calcinha fio dental na vibrante cor vermelh...', 'Sensualidade em cada detalhe: Calcinha com frase em strass &#128293;Sinta-se poderosa, sexy e confiante com nossa calcinha fio dental na vibrante cor vermelh...', 34.9, null, 'BSS-003', true, false, false, now() - interval '42 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/image-8-540c1d1ffd6696ab9217597683855954-480-0.webp', 'CALCINHA COM FRASE EM STRASS NO TULE - VERMELHA', 0, true from public.store_products where slug = 'calcinha-com-frase-em-strass-no-tule-vermelha-5tw34';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Frase', 'Puta', 1, 'BSS-003-01', 0 from public.store_products where slug = 'calcinha-com-frase-em-strass-no-tule-vermelha-5tw34';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Frase', 'Putinha', 1, 'BSS-003-02', 1 from public.store_products where slug = 'calcinha-com-frase-em-strass-no-tule-vermelha-5tw34';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'brincadeiras'), null, 'JOGO DADO DUPLO SADO', 'jogo-dado-duplo-sado', 'Explore suas fantasias com o Jogo Dado Duplo Sado, fácil de usar e limpar. Transforme suas noites com prazer e emoção. Compre agora!', 'Explore suas fantasias com o Jogo Dado Duplo Sado, fácil de usar e limpar. Transforme suas noites com prazer e emoção. Compre agora!', 12, 21.9, 'BSS-004', true, false, false, now() - interval '1 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/1001098853-ba1132384a6b2897df17527901634549-480-0.webp', 'JOGO DADO DUPLO SADO', 0, true from public.store_products where slug = 'jogo-dado-duplo-sado';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-004-01', 0 from public.store_products where slug = 'jogo-dado-duplo-sado';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'afrodisiacos'), null, 'MELZINHO DO AMOR AFRODISÍACO 10G', 'melzinho-do-amor-afrodisiaco-10g-1y9kd', 'É um gel natural feito à base de ingredientes que serão essenciais para uma noite de muita excitação e fogo com seu parceiro(a), um produto bastante procurad...', 'É um gel natural feito à base de ingredientes que serão essenciais para uma noite de muita excitação e fogo com seu parceiro(a), um produto bastante procurad...', 34.9, null, 'BSS-005', true, false, false, now() - interval '44 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/442131-b19bddc5947fc40fc517970407829055-480-0.webp', 'MELZINHO DO AMOR AFRODISÍACO 10G', 0, true from public.store_products where slug = 'melzinho-do-amor-afrodisiaco-10g-1y9kd';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-005-01', 0 from public.store_products where slug = 'melzinho-do-amor-afrodisiaco-10g-1y9kd';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'fetiche-e-acessorios'), null, 'ALGEMA EM METAL COM CAPA EM PELÚCIA', 'algema-em-metal-com-capa-em-pelucia', 'Algema em metal com pelúcia macia, ajustável e com trava segura. Ideal para conforto e estilo. Compre agora e garanta momentos únicos com segurança!', 'Algema em metal com pelúcia macia, ajustável e com trava segura. Ideal para conforto e estilo. Compre agora e garanta momentos únicos com segurança!', 24.9, null, 'BSS-006', true, false, false, now() - interval '45 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/bfb260887fd6e8175394152b393043dfawsaccesskeyidakiatclmsgfx4j7tu445expires1682542335signaturelpxfihhkrwsbznvzfxc2fmtgceq83d-0b92af1852ea988edc16799503608662-480-0.webp', 'ALGEMA EM METAL COM CAPA EM PELÚCIA', 0, true from public.store_products where slug = 'algema-em-metal-com-capa-em-pelucia';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Vermelho', 4, 'BSS-006-01', 0 from public.store_products where slug = 'algema-em-metal-com-capa-em-pelucia';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 3, 'BSS-006-02', 1 from public.store_products where slug = 'algema-em-metal-com-capa-em-pelucia';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'excitantes'), (select id from public.store_brands where slug = 'sedenta'), 'GEL EXCITANTE SEDENTA SAFADA 18G - PICÂNCIA MÉDIA', 'gel-excitante-sedenta-safada-18g-s3j1q', 'Descubra o Gel Excitante Sedenta Safada 18g com sabor e picância equilibrada para momentos íntimos inesquecíveis. Experimente agora!', 'Descubra o Gel Excitante Sedenta Safada 18g com sabor e picância equilibrada para momentos íntimos inesquecíveis. Experimente agora!', 29.9, null, 'BSS-007', true, false, false, now() - interval '46 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/350057-77519d4e2749222d0917945115817892-480-0.webp', 'GEL EXCITANTE SEDENTA SAFADA 18G - PICÂNCIA MÉDIA', 0, true from public.store_products where slug = 'gel-excitante-sedenta-safada-18g-s3j1q';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 11, 'BSS-007-01', 0 from public.store_products where slug = 'gel-excitante-sedenta-safada-18g-s3j1q';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lubrificantes'), null, 'LUBRIFICANTE INTIMO TRADICIONAL K-GEL 50g', 'lubrificante-intimo-tradicional-k-gel-50g-1sint', 'Lubrificante íntimo tradicional 50g, seguro e discreto para maior conforto. Aproveite bem-estar e sensação natural. Compre agora!', 'Lubrificante íntimo tradicional 50g, seguro e discreto para maior conforto. Aproveite bem-estar e sensação natural. Compre agora!', 19.9, null, 'BSS-008', true, false, false, now() - interval '47 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/33-0984b53a6ca5e4aef317767206366198-480-0.webp', 'LUBRIFICANTE INTIMO TRADICIONAL K-GEL 50g', 0, true from public.store_products where slug = 'lubrificante-intimo-tradicional-k-gel-50g-1sint';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-008-01', 0 from public.store_products where slug = 'lubrificante-intimo-tradicional-k-gel-50g-1sint';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'para-eles'), null, 'EGG MASTURBADOR', 'egg-masturbador-1qveu', 'Compre online EGG MASTURBADOR por R$12,00. Faça seu pedido e pague-o online.', 'Compre online EGG MASTURBADOR por R$12,00. Faça seu pedido e pague-o online.', 12, 34.9, 'BSS-009', true, false, true, now() - interval '48 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/1000434944-c9c7d0cef5754bc4c217970467547468-480-0.webp', 'EGG MASTURBADOR', 0, true from public.store_products where slug = 'egg-masturbador-1qveu';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-009-01', 0 from public.store_products where slug = 'egg-masturbador-1qveu';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'CALCINHA SEMI FIO RENDA COM 2 ALÇAS + TULE ILUSION - COM REGULAGEM (VESTE DO 36 ATÉ 40)', 'calcinha-tailandesa-com-regulagem-perolas-duplas-fio-dental', 'Calcinha semi fio com renda, tule ilusion e 2 alças reguláveis. Conforto, ajuste perfeito e toque sensual. Compre agora!', 'Calcinha semi fio com renda, tule ilusion e 2 alças reguláveis. Conforto, ajuste perfeito e toque sensual. Compre agora!', 29.9, null, 'BSS-010', true, false, false, now() - interval '49 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/450053-0516e6e50ce3c6da7f17972668002800-480-0.webp', 'CALCINHA SEMI FIO RENDA COM 2 ALÇAS + TULE ILUSION - COM REGULAGEM (VESTE DO 36 ATÉ 40)', 0, true from public.store_products where slug = 'calcinha-tailandesa-com-regulagem-perolas-duplas-fio-dental';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Branca', 4, 'BSS-010-01', 0 from public.store_products where slug = 'calcinha-tailandesa-com-regulagem-perolas-duplas-fio-dental';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Verde água', 3, 'BSS-010-02', 1 from public.store_products where slug = 'calcinha-tailandesa-com-regulagem-perolas-duplas-fio-dental';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Amarelo manteiga', 3, 'BSS-010-03', 2 from public.store_products where slug = 'calcinha-tailandesa-com-regulagem-perolas-duplas-fio-dental';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Azul céu', 3, 'BSS-010-04', 3 from public.store_products where slug = 'calcinha-tailandesa-com-regulagem-perolas-duplas-fio-dental';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'bem-estar-e-autocuidado'), null, 'SABONETE ÍNTIMO 200ML', 'sabonete-feminino-ylang-ylang-p48h2', 'Sabonete feminino Ylang Ylang 210ml com fragrância floral e tampa flip-top. Limpeza suave e prática. Garanta já o seu!', 'Sabonete feminino Ylang Ylang 210ml com fragrância floral e tampa flip-top. Limpeza suave e prática. Garanta já o seu!', 24.9, null, 'BSS-011', true, false, true, now() - interval '50 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/433154-efaee62c52ee46628617967640745655-480-0.webp', 'SABONETE ÍNTIMO 200ML', 0, true from public.store_products where slug = 'sabonete-feminino-ylang-ylang-p48h2';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Aroma', 'Algodão doce', 2, 'BSS-011-01', 0 from public.store_products where slug = 'sabonete-feminino-ylang-ylang-p48h2';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Aroma', 'Ylang Ylang', 2, 'BSS-011-02', 1 from public.store_products where slug = 'sabonete-feminino-ylang-ylang-p48h2';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Aroma', 'Menta', 2, 'BSS-011-03', 2 from public.store_products where slug = 'sabonete-feminino-ylang-ylang-p48h2';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'brincadeiras'), null, 'GIRO HÉTERO JOGO INTERATIVO', 'giro-hetero-jogo-interativo-ugweh', 'Brinquedo giro hetero manual com formato serrilhado e alça. Estimula com praticidade e diversão. Garanta já o seu!', 'Brinquedo giro hetero manual com formato serrilhado e alça. Estimula com praticidade e diversão. Garanta já o seu!', 44.9, null, 'BSS-012', true, false, false, now() - interval '51 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/dg1100_1-095d5f827adf4cc16b17967585716198-480-0.webp', 'GIRO HÉTERO JOGO INTERATIVO', 0, true from public.store_products where slug = 'giro-hetero-jogo-interativo-ugweh';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 4, 'BSS-012-01', 0 from public.store_products where slug = 'giro-hetero-jogo-interativo-ugweh';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'CALCINHA FIO BORBOLETA COM REGULAGEM - TAM M (VESTE DO 36 AO 40)', 'calcinha-tailandesa-sem-amarracao-tamanho-m', 'Calcinha tailandesa com pérolas internas para estímulo durante a penetração. Conforto, prazer e praticidade em uma só peça sensual.', 'Calcinha tailandesa com pérolas internas para estímulo durante a penetração. Conforto, prazer e praticidade em uma só peça sensual.', 29.9, null, 'BSS-013', true, false, false, now() - interval '52 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/image-2026-12-14t135147-522-93e5cf39aee974bb0f17972672713717-480-0.webp', 'CALCINHA FIO BORBOLETA COM REGULAGEM - TAM M (VESTE DO 36 AO 40)', 0, true from public.store_products where slug = 'calcinha-tailandesa-sem-amarracao-tamanho-m';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Vermelho', 2, 'BSS-013-01', 0 from public.store_products where slug = 'calcinha-tailandesa-sem-amarracao-tamanho-m';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 1, 'BSS-013-02', 1 from public.store_products where slug = 'calcinha-tailandesa-sem-amarracao-tamanho-m';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Branco', 1, 'BSS-013-03', 2 from public.store_products where slug = 'calcinha-tailandesa-sem-amarracao-tamanho-m';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Amarelo manteiga', 1, 'BSS-013-04', 3 from public.store_products where slug = 'calcinha-tailandesa-sem-amarracao-tamanho-m';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lubrificantes'), (select id from public.store_brands where slug = 'intt'), 'SUCULENTA GEL DESLIZANTE COM ALOE VERA E PANTENOL BY CALIANER 110g Intt', 'suculenta-gel-deslizante-com-aloe-vera-e-pantenol-by-calianer-110g-intt-8mn00', 'Experimente o Gel Deslizante Suculenta Calianer com textura leve e refrescante. Aplicação prática com válvula pump. Compre e aumente seu prazer!', 'Experimente o Gel Deslizante Suculenta Calianer com textura leve e refrescante. Aplicação prática com válvula pump. Compre e aumente seu prazer!', 109.9, null, 'BSS-014', true, false, false, now() - interval '53 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/suculenta_gel_deslizante_com_a_560-30dba2c551256492c817849174584145-480-0.webp', 'SUCULENTA GEL DESLIZANTE COM ALOE VERA E PANTENOL BY CALIANER 110g Intt', 0, true from public.store_products where slug = 'suculenta-gel-deslizante-com-aloe-vera-e-pantenol-by-calianer-110g-intt-8mn00';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 4, 'BSS-014-01', 0 from public.store_products where slug = 'suculenta-gel-deslizante-com-aloe-vera-e-pantenol-by-calianer-110g-intt-8mn00';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'excitantes'), (select id from public.store_brands where slug = 'sedenta'), 'GEL EXCITANTE SEDENTA POR TESÃO 18G - PICÂNCIA INTENSA', 'gel-excitante-sedenta-por-tesao-picancia-intensa-18g-z9bkl', 'Gel excitante Sedenta Por Tzão com efeito extra picante para intensificar seu prazer íntimo. Aumente a excitação agora mesmo! Compre já!', 'Gel excitante Sedenta Por Tzão com efeito extra picante para intensificar seu prazer íntimo. Aumente a excitação agora mesmo! Compre já!', 24.9, null, 'BSS-015', true, false, false, now() - interval '54 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/350059-74d9fc7f756d70d71f17945115222284-480-0.webp', 'GEL EXCITANTE SEDENTA POR TESÃO 18G - PICÂNCIA INTENSA', 0, true from public.store_products where slug = 'gel-excitante-sedenta-por-tesao-picancia-intensa-18g-z9bkl';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 6, 'BSS-015-01', 0 from public.store_products where slug = 'gel-excitante-sedenta-por-tesao-picancia-intensa-18g-z9bkl';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'afrodisiacos'), null, 'ÓLEO AFRODISIACO YLANG LANG - CORPORAL & MASSAGEM 120ML', 'oleo-afrodisiaco-ylang-lang-corporal-massagem-120ml-wlfhn', 'Óleo corporal afrodisíaco com fragrância de ylang ylang para massagem e relaxamento. Sinta o toque e a sensualidade! Compre já!', 'Óleo corporal afrodisíaco com fragrância de ylang ylang para massagem e relaxamento. Sinta o toque e a sensualidade! Compre já!', 79.9, null, 'BSS-016', true, false, false, now() - interval '55 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/350123-01f42cde3398ace5c217945114881178-480-0.webp', 'ÓLEO AFRODISIACO YLANG LANG - CORPORAL & MASSAGEM 120ML', 0, true from public.store_products where slug = 'oleo-afrodisiaco-ylang-lang-corporal-massagem-120ml-wlfhn';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-016-01', 0 from public.store_products where slug = 'oleo-afrodisiaco-ylang-lang-corporal-massagem-120ml-wlfhn';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'oral'), (select id from public.store_brands where slug = 'momozin'), 'GEL SUGADOR LÍQUIDO COMESTÍVEL - SUGALIK MOMOZIN 15G', 'gel-sugador-liquido-comestivel-sugalik-momozin-15g-dn01e', 'Gel sugador comestível Sugalik Momozin com sabor morango e chantilly, refrescante e vegano. Desperte seus sentidos e intensifique o prazer!', 'Gel sugador comestível Sugalik Momozin com sabor morango e chantilly, refrescante e vegano. Desperte seus sentidos e intensifique o prazer!', 89.9, null, 'BSS-017', true, true, false, now() - interval '56 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/350021-c633f6fb8ed0e278a417945115059798-480-0.webp', 'GEL SUGADOR LÍQUIDO COMESTÍVEL - SUGALIK MOMOZIN 15G', 0, true from public.store_products where slug = 'gel-sugador-liquido-comestivel-sugalik-momozin-15g-dn01e';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Frutas vermelhas', 1, 'BSS-017-01', 0 from public.store_products where slug = 'gel-sugador-liquido-comestivel-sugalik-momozin-15g-dn01e';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Momozin (Morango com Chantilly)', 1, 'BSS-017-02', 1 from public.store_products where slug = 'gel-sugador-liquido-comestivel-sugalik-momozin-15g-dn01e';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'bem-estar-e-autocuidado'), null, 'LACRADINHA ADSTRINGENTE FEMININO (SENSAÇÃO DE APERTADINHA)', 'lacradinha-adstringente-feminino-sensacao-de-apertadinha-d23lx', 'Gel adstringente feminino Lacradinha, 15g, para cuidado íntimo e pele delicada. Sinta-se fresca e protegida. Compre agora!', 'Gel adstringente feminino Lacradinha, 15g, para cuidado íntimo e pele delicada. Sinta-se fresca e protegida. Compre agora!', 29.9, null, 'BSS-018', true, false, false, now() - interval '57 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/350026-32deffae349e84748e17945115558982-480-0.webp', 'LACRADINHA ADSTRINGENTE FEMININO (SENSAÇÃO DE APERTADINHA)', 0, true from public.store_products where slug = 'lacradinha-adstringente-feminino-sensacao-de-apertadinha-d23lx';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 8, 'BSS-018-01', 0 from public.store_products where slug = 'lacradinha-adstringente-feminino-sensacao-de-apertadinha-d23lx';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'brincadeiras'), null, 'JOGO TABULEIRO DA SEDUÇÃO', 'jogo-tabuleiro-da-seducao', 'Quem não gosta daquelas preliminares quentes, que fazem arrepiar ….Torne-as ainda mais excitantes com o Jogo da Sedução, com um indicações picantes e sensuai...', 'Quem não gosta daquelas preliminares quentes, que fazem arrepiar ….Torne-as ainda mais excitantes com o Jogo da Sedução, com um indicações picantes e sensuai...', 39.9, null, 'BSS-019', true, false, false, now() - interval '58 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/9a543dc6b014c5602d64fe4f0cf86eabawsaccesskeyidakiatclmsgfx4j7tu445expires1695393486signature0vvhsj41ys2fbziwlgmue3wejnaa3d-b819ac1d61138c8ff116928015020691-480-0.webp', 'JOGO TABULEIRO DA SEDUÇÃO', 0, true from public.store_products where slug = 'jogo-tabuleiro-da-seducao';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 4, 'BSS-019-01', 0 from public.store_products where slug = 'jogo-tabuleiro-da-seducao';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'excitantes'), (select id from public.store_brands where slug = 'sedenta'), 'GEL EXCITANTE SEDENTA POR GEMIDO 18G - PICÂNCIA SUAVE', 'gel-excitante-sedenta-por-gemido-1gb16', 'Gel excitante Sedenta Por Gemido com leve picância para intensificar seu prazer íntimo. Experimente e desperte novas sensações. Compre já!', 'Gel excitante Sedenta Por Gemido com leve picância para intensificar seu prazer íntimo. Experimente e desperte novas sensações. Compre já!', 24.9, null, 'BSS-020', true, false, false, now() - interval '59 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/350058-229931603249fa2b2217956220305719-480-0.webp', 'GEL EXCITANTE SEDENTA POR GEMIDO 18G - PICÂNCIA SUAVE', 0, true from public.store_products where slug = 'gel-excitante-sedenta-por-gemido-1gb16';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-020-01', 0 from public.store_products where slug = 'gel-excitante-sedenta-por-gemido-1gb16';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'CALCINHA TAILANDESA LUXO COM PÉROLAS DUPLAS (COM REGULAGEM) - TAMANHO ÚNICO P AO GG', 'calcinha-tailandesa-luxo-com-perolas-duplas-com-regulagem-tamanho-unico-p-ao-gg', 'Calcinha tailandesa ajustável com pérolas que estimulam durante a penetração. Conforto e prazer para momentos intensos. Compre já a sua!', 'Calcinha tailandesa ajustável com pérolas que estimulam durante a penetração. Conforto e prazer para momentos intensos. Compre já a sua!', 36.9, null, 'BSS-021', true, false, false, now() - interval '60 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/213321-b6a75877ba860f180e17907236481872-480-0.webp', 'CALCINHA TAILANDESA LUXO COM PÉROLAS DUPLAS (COM REGULAGEM) - TAMANHO ÚNICO P AO GG', 0, true from public.store_products where slug = 'calcinha-tailandesa-luxo-com-perolas-duplas-com-regulagem-tamanho-unico-p-ao-gg';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 2, 'BSS-021-01', 0 from public.store_products where slug = 'calcinha-tailandesa-luxo-com-perolas-duplas-com-regulagem-tamanho-unico-p-ao-gg';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Vermelho', 2, 'BSS-021-02', 1 from public.store_products where slug = 'calcinha-tailandesa-luxo-com-perolas-duplas-com-regulagem-tamanho-unico-p-ao-gg';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Branco', 1, 'BSS-021-03', 2 from public.store_products where slug = 'calcinha-tailandesa-luxo-com-perolas-duplas-com-regulagem-tamanho-unico-p-ao-gg';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Rosa', 1, 'BSS-021-04', 3 from public.store_products where slug = 'calcinha-tailandesa-luxo-com-perolas-duplas-com-regulagem-tamanho-unico-p-ao-gg';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Onça', 1, 'BSS-021-05', 4 from public.store_products where slug = 'calcinha-tailandesa-luxo-com-perolas-duplas-com-regulagem-tamanho-unico-p-ao-gg';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Rosa com preto', 1, 'BSS-021-06', 5 from public.store_products where slug = 'calcinha-tailandesa-luxo-com-perolas-duplas-com-regulagem-tamanho-unico-p-ao-gg';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lubrificantes'), null, 'LUBRIFICANTE BREEZE GEL DESLIZANTE COM TERPENOS - 60ML', 'lubrificante-breeze-gel-deslizante-com-terpenos-60ml-dr2s1', 'Experimente o Breeze Gel Deslizante com Terpenos: hidratação, deslizamento prolongado e sensações intensas. Compre agora e eleve seu prazer!', 'Experimente o Breeze Gel Deslizante com Terpenos: hidratação, deslizamento prolongado e sensações intensas. Compre agora e eleve seu prazer!', 59.9, null, 'BSS-022', true, false, false, now() - interval '61 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/f9940_2-a8419483a1a607696017787730537480-480-0.webp', 'LUBRIFICANTE BREEZE GEL DESLIZANTE COM TERPENOS - 60ML', 0, true from public.store_products where slug = 'lubrificante-breeze-gel-deslizante-com-terpenos-60ml-dr2s1';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 3, 'BSS-022-01', 0 from public.store_products where slug = 'lubrificante-breeze-gel-deslizante-com-terpenos-60ml-dr2s1';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'CALCINHA TAILANDESA PREMIUM - AMARRAÇÃO (COM PÉROLAS DUPLAS)', 'calcinha-tailandesa-premium-amarracao-com-perolas-duplas', 'Sinta o prazer intenso da Calcinha Tailandesa Premium com pérolas duplas e amarração ajustável. Conforto e estímulo para momentos inesquecíveis. Compre já!', 'Sinta o prazer intenso da Calcinha Tailandesa Premium com pérolas duplas e amarração ajustável. Conforto e estímulo para momentos inesquecíveis. Compre já!', 36.9, null, 'BSS-023', true, false, false, now() - interval '62 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/20231216_124935_0000-4e79c11c751b0baa2117027417892611-480-0.webp', 'CALCINHA TAILANDESA PREMIUM - AMARRAÇÃO (COM PÉROLAS DUPLAS)', 0, true from public.store_products where slug = 'calcinha-tailandesa-premium-amarracao-com-perolas-duplas';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Branco', 3, 'BSS-023-01', 0 from public.store_products where slug = 'calcinha-tailandesa-premium-amarracao-com-perolas-duplas';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Vermelho', 3, 'BSS-023-02', 1 from public.store_products where slug = 'calcinha-tailandesa-premium-amarracao-com-perolas-duplas';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 3, 'BSS-023-03', 2 from public.store_products where slug = 'calcinha-tailandesa-premium-amarracao-com-perolas-duplas';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Rosa', 3, 'BSS-023-04', 3 from public.store_products where slug = 'calcinha-tailandesa-premium-amarracao-com-perolas-duplas';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), (select id from public.store_brands where slug = 'nix'), 'BODY LUXO NIX COM REGULAGEM - TAMANHO ÚNICO', 'body-luxo-nix-com-regulagem-tamanho-unico-qior2', 'Descubra o BODY LUXO NIX - uma mistura de elegância, luxo e sensualidade que transformará suas noites. Perfeito para quem busca intensificar a conexão com o ...', 'Descubra o BODY LUXO NIX - uma mistura de elegância, luxo e sensualidade que transformará suas noites. Perfeito para quem busca intensificar a conexão com o ...', 109.9, null, 'BSS-024', true, true, false, now() - interval '63 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/sem-titulo-4-2e7f8cc688191e792417659669174384-480-0.webp', 'BODY LUXO NIX COM REGULAGEM - TAMANHO ÚNICO', 0, true from public.store_products where slug = 'body-luxo-nix-com-regulagem-tamanho-unico-qior2';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 1, 'BSS-024-01', 0 from public.store_products where slug = 'body-luxo-nix-com-regulagem-tamanho-unico-qior2';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Vermelho', 0, 'BSS-024-02', 1 from public.store_products where slug = 'body-luxo-nix-com-regulagem-tamanho-unico-qior2';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Branco', 0, 'BSS-024-03', 2 from public.store_products where slug = 'body-luxo-nix-com-regulagem-tamanho-unico-qior2';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lubrificantes'), (select id from public.store_brands where slug = 'sedenta'), 'LUBRIFICANTE NEUTRO SEDENTA MOLHADA 50G - À BASE DE ÁGUA', 'lubrificante-neutro-sedenta-molhada-50g-a-base-de-agua', 'Lubrificante neutro Sedenta Molhada 50g com fórmula à base de água, toque sedoso e ultra deslizante. Aproveite conforto e prazer seguro. Compre já!', 'Lubrificante neutro Sedenta Molhada 50g com fórmula à base de água, toque sedoso e ultra deslizante. Aproveite conforto e prazer seguro. Compre já!', 29.9, null, 'BSS-025', true, false, false, now() - interval '64 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/2-fotos-com-marca-dagua-feed-2-7b389e09feb356858417543990967448-480-0.webp', 'LUBRIFICANTE NEUTRO SEDENTA MOLHADA 50G - À BASE DE ÁGUA', 0, true from public.store_products where slug = 'lubrificante-neutro-sedenta-molhada-50g-a-base-de-agua';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 3, 'BSS-025-01', 0 from public.store_products where slug = 'lubrificante-neutro-sedenta-molhada-50g-a-base-de-agua';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'vibradores'), null, 'VIBRADOR TRIPLO ORGASMO - VIBRA, SUGA E PULSA RECARREGÁVEL VIA USB', 'vibrador-triplo-orgasmo-vibra-suga-e-pulsa-recarregavel-via-usb', 'Vibrador Triplo Orgasmo Kissen oferece 10 modos de vibração, sucção e pulsação. Recarregável USB, silicone premium e design compacto. Experimente prazer único!', 'Vibrador Triplo Orgasmo Kissen oferece 10 modos de vibração, sucção e pulsação. Recarregável USB, silicone premium e design compacto. Experimente prazer único!', 489.9, null, 'BSS-026', true, true, false, now() - interval '65 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/2-fc59a57558944f0fd117508622753909-480-0.webp', 'VIBRADOR TRIPLO ORGASMO - VIBRA, SUGA E PULSA RECARREGÁVEL VIA USB', 0, true from public.store_products where slug = 'vibrador-triplo-orgasmo-vibra-suga-e-pulsa-recarregavel-via-usb';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-026-01', 0 from public.store_products where slug = 'vibrador-triplo-orgasmo-vibra-suga-e-pulsa-recarregavel-via-usb';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'excitantes'), (select id from public.store_brands where slug = 'deborah-secco'), 'GEL EXCITANTE PARA O CLITÓRIS DEBORAH SECCO - AQUECE PULSA E VIBRA 17G', 'gel-para-o-clitoris-deborah-secco-aquece-pulsa-e-vibra-17g', 'Experimente o Gel Clitoriano Deborah Secco com aquecimento, pulsação e vibração para prazer intenso. Aplique e viva sensações únicas. Compre agora!', 'Experimente o Gel Clitoriano Deborah Secco com aquecimento, pulsação e vibração para prazer intenso. Aplique e viva sensações únicas. Compre agora!', 119.9, null, 'BSS-027', true, true, false, now() - interval '66 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/whatsapp-image-2025-09-26-at-19-19-19-522fbc50e6a3b360ee17589251789506-480-0.webp', 'GEL EXCITANTE PARA O CLITÓRIS DEBORAH SECCO - AQUECE PULSA E VIBRA 17G', 0, true from public.store_products where slug = 'gel-para-o-clitoris-deborah-secco-aquece-pulsa-e-vibra-17g';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-027-01', 0 from public.store_products where slug = 'gel-para-o-clitoris-deborah-secco-aquece-pulsa-e-vibra-17g';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'bem-estar-e-autocuidado'), (select id from public.store_brands where slug = 'deborah-secco'), 'BRUMA PÉLVICA AROMÁTICA TOQUE DE SEDA 120ml DEBORAH SECCO', 'bruma-pelvica-aromatica-toque-de-seda-120ml-deborah-secco-1eij3', 'Bruma pélvica aromática com frescor, perfume marcante e toque de seda. Ideal para pele e lingeries. Experimente agora!', 'Bruma pélvica aromática com frescor, perfume marcante e toque de seda. Ideal para pele e lingeries. Experimente agora!', 69.9, null, 'BSS-028', true, false, true, now() - interval '67 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/campanha-deborah-intti0696-376c7376df3bd9d84b17973413016406-480-0.webp', 'BRUMA PÉLVICA AROMÁTICA TOQUE DE SEDA 120ml DEBORAH SECCO', 0, true from public.store_products where slug = 'bruma-pelvica-aromatica-toque-de-seda-120ml-deborah-secco-1eij3';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 3, 'BSS-028-01', 0 from public.store_products where slug = 'bruma-pelvica-aromatica-toque-de-seda-120ml-deborah-secco-1eij3';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'excitantes'), null, 'EXCITANTE GOZE+ ACELERADOR DO PRAZER 4 EM 1', 'excitante-goze-acelerador-do-prazer-4-em-1', 'Experimente o GOZE + Acelerador do Prazer 4 em 1, 4x mais potente e intenso. Sinta prazer como nunca! Aplique e descubra novas sensações!', 'Experimente o GOZE + Acelerador do Prazer 4 em 1, 4x mais potente e intenso. Sinta prazer como nunca! Aplique e descubra novas sensações!', 34.9, null, 'BSS-029', true, false, false, now() - interval '68 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/3-4d7790df7da1e7e98617418883203775-480-0.webp', 'EXCITANTE GOZE+ ACELERADOR DO PRAZER 4 EM 1', 0, true from public.store_products where slug = 'excitante-goze-acelerador-do-prazer-4-em-1';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 12, 'BSS-029-01', 0 from public.store_products where slug = 'excitante-goze-acelerador-do-prazer-4-em-1';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'oral'), null, 'GARGANTA + PROFUNDA SPRAY DESSENSIBILIZANTE PARA ORAL 15ML', 'garganta-profunda-spray-dessensibilizante-para-oral-15ml', 'O Spray muito + profunda é um dessensibilizante específico para oral, tem como função diminuir a sensibilidade da garganta pra que dessa forma você não sinta...', 'O Spray muito + profunda é um dessensibilizante específico para oral, tem como função diminuir a sensibilidade da garganta pra que dessa forma você não sinta...', 33.9, null, 'BSS-030', true, false, false, now() - interval '69 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/fa584878249f8858520254cb63ab13feawsaccesskeyidakiatclmsgfx4j7tu445expires1695389734signaturex3byykadb7meydtxcm4qun92vaq3d-1084bd135c1d27262216927977630152-480-0.webp', 'GARGANTA + PROFUNDA SPRAY DESSENSIBILIZANTE PARA ORAL 15ML', 0, true from public.store_products where slug = 'garganta-profunda-spray-dessensibilizante-para-oral-15ml';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Chiclete', 2, 'BSS-030-01', 0 from public.store_products where slug = 'garganta-profunda-spray-dessensibilizante-para-oral-15ml';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Menta Extra Forte', 2, 'BSS-030-02', 1 from public.store_products where slug = 'garganta-profunda-spray-dessensibilizante-para-oral-15ml';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Morango', 1, 'BSS-030-03', 2 from public.store_products where slug = 'garganta-profunda-spray-dessensibilizante-para-oral-15ml';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'bolinhas'), null, 'BOLINHA EXPLOSIVA ESQUENTA E ESFRIA', 'bolinha-explosiva-esquenta-e-esfria-9fhry', 'As especialistas em prazer feminino, você vai adorar as Bolinhas ESQUENTA E ESFRIA Hot Ball! Compostas por óleo lubrificante que proporciona sensações de cal...', 'As especialistas em prazer feminino, você vai adorar as Bolinhas ESQUENTA E ESFRIA Hot Ball! Compostas por óleo lubrificante que proporciona sensações de cal...', 12.9, null, 'BSS-031', true, false, false, now() - interval '70 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/esquenta-esfria-6193527247141d40a017044922592084-480-0.webp', 'BOLINHA EXPLOSIVA ESQUENTA E ESFRIA', 0, true from public.store_products where slug = 'bolinha-explosiva-esquenta-e-esfria-9fhry';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 3, 'BSS-031-01', 0 from public.store_products where slug = 'bolinha-explosiva-esquenta-e-esfria-9fhry';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'bolinhas'), null, 'BOLINHA EXPLOSIVA ESFRIA', 'bolinha-explosiva-esfria-nlyta', 'As especialistas em prazer feminino, você vai adorar as Bolinhas ESFRIA Hot Ball! Compostas por óleo lubrificante que proporciona sensações de calor e frio, ...', 'As especialistas em prazer feminino, você vai adorar as Bolinhas ESFRIA Hot Ball! Compostas por óleo lubrificante que proporciona sensações de calor e frio, ...', 12.9, null, 'BSS-032', true, false, false, now() - interval '71 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/esfria-6c48c001175c2f2e3117044921136958-480-0.webp', 'BOLINHA EXPLOSIVA ESFRIA', 0, true from public.store_products where slug = 'bolinha-explosiva-esfria-nlyta';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-032-01', 0 from public.store_products where slug = 'bolinha-explosiva-esfria-nlyta';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'oral'), (select id from public.store_brands where slug = 'momozin'), 'SACHÊ SUGALIK MOMOZIN GEL SUGADOR LIQUIDO COMESTIVEL 1G', 'sache-sugalik-momozin-gel-sugador-liquido-comestivel-1g-gelyy', 'Experimente o Sachê Sugalik Momozin, gel sugador comestível de 1g com jambu e frescor. Aumente o prazer no sexo oral com sabor irresistível!', 'Experimente o Sachê Sugalik Momozin, gel sugador comestível de 1g com jambu e frescor. Aumente o prazer no sexo oral com sabor irresistível!', 9.9, null, 'BSS-033', true, false, false, now() - interval '72 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/952400_1-5d567acd2847abe67217842331448633-480-0.webp', 'SACHÊ SUGALIK MOMOZIN GEL SUGADOR LIQUIDO COMESTIVEL 1G', 0, true from public.store_products where slug = 'sache-sugalik-momozin-gel-sugador-liquido-comestivel-1g-gelyy';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 4, 'BSS-033-01', 0 from public.store_products where slug = 'sache-sugalik-momozin-gel-sugador-liquido-comestivel-1g-gelyy';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'kits'), null, 'KIT COM 4 PLUGS ANAIS - DIFERENTES DIÂMETROS', 'kit-com-4-plugs-anais-diferentes-diametros', 'Explore o prazer anal com conforto e segurança. Kit com 4 plugs em TPE, tamanhos progressivos para iniciantes e experientes. Compre e descubra novas sensações!', 'Explore o prazer anal com conforto e segurança. Kit com 4 plugs em TPE, tamanhos progressivos para iniciantes e experientes. Compre e descubra novas sensações!', 44.9, 89.9, 'BSS-034', true, true, false, now() - interval '73 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/ap-011-005-a562ac5fc50c4d1d5e17557209297330-480-0.webp', 'KIT COM 4 PLUGS ANAIS - DIFERENTES DIÂMETROS', 0, true from public.store_products where slug = 'kit-com-4-plugs-anais-diferentes-diametros';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-034-01', 0 from public.store_products where slug = 'kit-com-4-plugs-anais-diferentes-diametros';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'anal'), null, 'DESSENSIBILIZANTE ANAL LIS IN GOLD 30G', 'dessensibilizante-anal-lis-in-gold-30g', 'Há tempos tentando agradar o parceiro com aquele pedido especial, mas nunca dá certo devido ao desconforto na hora "H"?   O Lis-in é um facilitador deslizant...', 'Há tempos tentando agradar o parceiro com aquele pedido especial, mas nunca dá certo devido ao desconforto na hora "H"?   O Lis-in é um facilitador deslizant...', 69.9, null, 'BSS-035', true, false, false, now() - interval '74 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/cb3197e594bc42f4ac3eb010b13ea988awsaccesskeyidakiatclmsgfx4j7tu445expires1682621570signature2bfsm82bs6ut3d3vhxqogcfuilg0s3d-b219213781bd0da2dc16800295792579-480-0.webp', 'DESSENSIBILIZANTE ANAL LIS IN GOLD 30G', 0, true from public.store_products where slug = 'dessensibilizante-anal-lis-in-gold-30g';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 7, 'BSS-035-01', 0 from public.store_products where slug = 'dessensibilizante-anal-lis-in-gold-30g';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'para-eles'), null, 'VOLUMÃO INTENSIFICADOR DE MACHO 25G', 'volumao-intensificador-de-macho-25g', 'Volumão é um gel excitante masculino que enrijece a ereção e causa a sensação de inchaço no pênis.     É recomendado desde homens que desejam ter um nível el...', 'Volumão é um gel excitante masculino que enrijece a ereção e causa a sensação de inchaço no pênis.     É recomendado desde homens que desejam ter um nível el...', 30.9, null, 'BSS-036', true, false, false, now() - interval '75 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/b8008dc6759f694154e0bbb44091bd71awsaccesskeyidakiatclmsgfx4j7tu445expires1682609049signaturegtredt17hzd142fyzn60jjnaoovq3d-e688c9bddd6487f3c816800170562201-480-0.webp', 'VOLUMÃO INTENSIFICADOR DE MACHO 25G', 0, true from public.store_products where slug = 'volumao-intensificador-de-macho-25g';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 8, 'BSS-036-01', 0 from public.store_products where slug = 'volumao-intensificador-de-macho-25g';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'para-eles'), null, 'MASTURBADOR TRANSLÚCIDO', 'masturbador-translucido', 'Masturbador masculino translúcido com corpo interno texturizado. Produto: 18x7x7 cm Diâmetro: 3 cm Penetráveis: 16 cm Material: TPE e ABS', 'Masturbador masculino translúcido com corpo interno texturizado. Produto: 18x7x7 cm Diâmetro: 3 cm Penetráveis: 16 cm Material: TPE e ABS', 99, null, 'BSS-037', true, false, false, now() - interval '76 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/2-fotos-com-marca-dagua-feed-2-7688e9f3766b66f49b17178084227720-480-0.webp', 'MASTURBADOR TRANSLÚCIDO', 0, true from public.store_products where slug = 'masturbador-translucido';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-037-01', 0 from public.store_products where slug = 'masturbador-translucido';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'FANTASIA BODY COELHINHA PLAYBOY', 'fantasia-body-coelhinha-playboy-1osv0', 'Fantasia Body Coelhinha Playboy com toque macio e design sensual. Conjunto completo para momentos especiais. Surpreenda com charme e elegância!', 'Fantasia Body Coelhinha Playboy com toque macio e design sensual. Conjunto completo para momentos especiais. Surpreenda com charme e elegância!', 69.9, null, 'BSS-038', true, false, false, now() - interval '77 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/fantasia-body-playboy-bruna-tallyta-1-3661abedd2549fef0217704723783698-480-0.webp', 'FANTASIA BODY COELHINHA PLAYBOY', 0, true from public.store_products where slug = 'fantasia-body-coelhinha-playboy-1osv0';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-038-01', 0 from public.store_products where slug = 'fantasia-body-coelhinha-playboy-1osv0';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'brincadeiras'), (select id from public.store_brands where slug = 'kama-sutra'), 'BARALHO KAMA SUTRA 54 CARTAS', 'baralho-kama-sutra-54-cartas', 'Baralho kama sutra confeccionado em papel couché brilhante 180g com 54 cartas e imagens explícitas.Perfeito para você que deseja descobrir novas posições e f...', 'Baralho kama sutra confeccionado em papel couché brilhante 180g com 54 cartas e imagens explícitas.Perfeito para você que deseja descobrir novas posições e f...', 39.9, null, 'BSS-039', true, false, true, now() - interval '78 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/faee567a9aa2c961bb0e8d6f4a69784fawsaccesskeyidakiatclmsgfx4j7tu445expires1682621558signatureerjgtwaixzeiiqnvz119cqqf8ka3d-4c81c54cc28edbdbfa16800295742988-480-0.webp', 'BARALHO KAMA SUTRA 54 CARTAS', 0, true from public.store_products where slug = 'baralho-kama-sutra-54-cartas';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 3, 'BSS-039-01', 0 from public.store_products where slug = 'baralho-kama-sutra-54-cartas';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'oral'), null, 'BLOW GIRL GEL EM CREME BEIJÁVEL 320ML', 'blow-girl-gel-em-creme-beijavel-320ml', 'BLOW GIRL GEL AROMATIZANTE 320ML Para virilha e corpo, não é lubrificante! Sua pele merece o mesmo cuidado e carinho que você dedica a todo o resto do corpo ...', 'BLOW GIRL GEL AROMATIZANTE 320ML Para virilha e corpo, não é lubrificante! Sua pele merece o mesmo cuidado e carinho que você dedica a todo o resto do corpo ...', 69.9, null, 'BSS-040', true, false, false, now() - interval '79 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/4-1c43b800a80a6ba68717418890873721-480-0.webp', 'BLOW GIRL GEL EM CREME BEIJÁVEL 320ML', 0, true from public.store_products where slug = 'blow-girl-gel-em-creme-beijavel-320ml';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-040-01', 0 from public.store_products where slug = 'blow-girl-gel-em-creme-beijavel-320ml';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'bem-estar-e-autocuidado'), null, 'CONDUTOR URINARIO (XIXI EM PÉ) FLEXIVEL FEMININO COM ESTOJO', 'condutor-urinario-flexivel-feminino-com-estojo', 'Condutor urinário feminino flexível em silicone com estojo prático. Higiene e conforto onde quiser. Compre agora e tenha liberdade em qualquer lugar!', 'Condutor urinário feminino flexível em silicone com estojo prático. Higiene e conforto onde quiser. Compre agora e tenha liberdade em qualquer lugar!', 39.9, null, 'BSS-041', true, false, false, now() - interval '80 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/ur-002-roxo-001-38dd1941558c88320a17557218691462-480-0.webp', 'CONDUTOR URINARIO (XIXI EM PÉ) FLEXIVEL FEMININO COM ESTOJO', 0, true from public.store_products where slug = 'condutor-urinario-flexivel-feminino-com-estojo';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 3, 'BSS-041-01', 0 from public.store_products where slug = 'condutor-urinario-flexivel-feminino-com-estojo';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'afrodisiacos'), (select id from public.store_brands where slug = 'intt'), 'ÓLEO MAÇÃ DO AMOR INTT - 130ml', 'oleo-maca-do-amor-intt-130ml-sh382', 'Desperte todos os sentidos do seu/sua parceiro(a) com o novo Óleo tantra Tantric Apple. Criado com componentes que prometem revolucionar o seu momento a dois...', 'Desperte todos os sentidos do seu/sua parceiro(a) com o novo Óleo tantra Tantric Apple. Criado com componentes que prometem revolucionar o seu momento a dois...', 59.9, null, 'BSS-042', true, false, false, now() - interval '81 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/adc4c87f849c685100573a8f04974e3cawsaccesskeyidakiatclmsgfx4j7tu445expires1691070628signatureelar2zvk4tbj9wpj4ndlrungvtg3d-46b18e88f3a06be5d416884786354362-480-0.webp', 'ÓLEO MAÇÃ DO AMOR INTT - 130ml', 0, true from public.store_products where slug = 'oleo-maca-do-amor-intt-130ml-sh382';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 4, 'BSS-042-01', 0 from public.store_products where slug = 'oleo-maca-do-amor-intt-130ml-sh382';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'bem-estar-e-autocuidado'), null, 'ÓLEO HOT PARA MASSAGEM CORPO A CORPO', 'oleo-hot-para-massagem-corpo-a-corpo', 'O Óleo Hot para Massagem Corpo a Corpo Hot é perfeito para momentos de intimidade e relaxamento. Com um delicioso sabor de morango e um efeito térmico que es...', 'O Óleo Hot para Massagem Corpo a Corpo Hot é perfeito para momentos de intimidade e relaxamento. Com um delicioso sabor de morango e um efeito térmico que es...', 34.9, null, 'BSS-043', true, false, true, now() - interval '82 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/20231110_113401_0001-808065290b6165744c16996269478722-480-0.webp', 'ÓLEO HOT PARA MASSAGEM CORPO A CORPO', 0, true from public.store_products where slug = 'oleo-hot-para-massagem-corpo-a-corpo';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Chiclete', 3, 'BSS-043-01', 0 from public.store_products where slug = 'oleo-hot-para-massagem-corpo-a-corpo';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Morango', 3, 'BSS-043-02', 1 from public.store_products where slug = 'oleo-hot-para-massagem-corpo-a-corpo';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Hot', 2, 'BSS-043-03', 2 from public.store_products where slug = 'oleo-hot-para-massagem-corpo-a-corpo';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'fetiche-e-acessorios'), null, 'ALGEMA DE METAL COM CHAVES', 'algema-de-metal-com-chaves', 'Algema de Metal com Chaves Sexy Import Ah, um belo par de algemas é a certeza de que a noite promete!   Para aqueles casais que buscam inovar durante o momen...', 'Algema de Metal com Chaves Sexy Import Ah, um belo par de algemas é a certeza de que a noite promete!   Para aqueles casais que buscam inovar durante o momen...', 24.9, null, 'BSS-044', true, false, false, now() - interval '83 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/433d3429b2ab13eb208ed14866185546awsaccesskeyidakiatclmsgfx4j7tu445expires1682621367signatureigoztitmy3f7wv5u5u7rz0vu5si3d-ffc4850928c06671b516800293766062-480-0.webp', 'ALGEMA DE METAL COM CHAVES', 0, true from public.store_products where slug = 'algema-de-metal-com-chaves';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 4, 'BSS-044-01', 0 from public.store_products where slug = 'algema-de-metal-com-chaves';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'fetiche-e-acessorios'), null, 'HARNESS ACESSÓRIO ERÓTICO PARA CINTURA COM ALGEMAS', 'harness-acessorio-erotico-para-cintura-com-algemas', 'A cinta é altamente ajustável, podendo ser regulada conforme a necessidade de quem a veste. Ela pode ser utilizada de diversas maneiras, seja apenas para se...', 'A cinta é altamente ajustável, podendo ser regulada conforme a necessidade de quem a veste. Ela pode ser utilizada de diversas maneiras, seja apenas para se...', 149.9, null, 'BSS-045', true, true, false, now() - interval '84 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/4d896e5d132d952a2634aa595413e6d6awsaccesskeyidakiatclmsgfx4j7tu445expires1684075913signatureaqdrrxrijov6jclin9quoz8pd4i3d-4a40c7d0bfe1963e8a16814839350268-480-0.webp', 'HARNESS ACESSÓRIO ERÓTICO PARA CINTURA COM ALGEMAS', 0, true from public.store_products where slug = 'harness-acessorio-erotico-para-cintura-com-algemas';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Vermelho', 1, 'BSS-045-01', 0 from public.store_products where slug = 'harness-acessorio-erotico-para-cintura-com-algemas';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 0, 'BSS-045-02', 1 from public.store_products where slug = 'harness-acessorio-erotico-para-cintura-com-algemas';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'vibradores'), null, 'VIBRADOR RECARREGÀVEL - VELVET PULSE 12 MODOS', 'vibrador-recarregavel-velvet-pulse-197w9', 'Explore o prazer com o Vibrador Velvet Pulse, design ergonômico, estimulação dupla e recarregável. Compre agora e viva sensações únicas!', 'Explore o prazer com o Vibrador Velvet Pulse, design ergonômico, estimulação dupla e recarregável. Compre agora e viva sensações únicas!', 289.9, null, 'BSS-046', true, true, false, now() - interval '85 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/1-c19d96c8c28aa7da8317767238018081-480-0.webp', 'VIBRADOR RECARREGÀVEL - VELVET PULSE 12 MODOS', 0, true from public.store_products where slug = 'vibrador-recarregavel-velvet-pulse-197w9';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-046-01', 0 from public.store_products where slug = 'vibrador-recarregavel-velvet-pulse-197w9';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'vibradores'), null, 'VIBRADOR GOLFINHO (PILHA)', 'vibrador-golfinho-1-modo-de-vibracao-pilha-qr5p2', 'Vibrador Personal Golfinho é um vibrador feito de plástico rígido liso em ABS, super resistente, interna e rosqueie para fechar. Gire a extremidade da base...', 'Vibrador Personal Golfinho é um vibrador feito de plástico rígido liso em ABS, super resistente, interna e rosqueie para fechar. Gire a extremidade da base...', 49.9, null, 'BSS-047', true, false, true, now() - interval '86 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/ae17c8925533931d3fee791eafe6f70dawsaccesskeyidakiatclmsgfx4j7tu445expires1685303534signaturefu3qj5o2l10dxysgjclhqvbh2fzs3d-0cecfb1f89c69cfeef16827115506589-480-0.webp', 'VIBRADOR GOLFINHO (PILHA)', 0, true from public.store_products where slug = 'vibrador-golfinho-1-modo-de-vibracao-pilha-qr5p2';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Roxo', 5, 'BSS-047-01', 0 from public.store_products where slug = 'vibrador-golfinho-1-modo-de-vibracao-pilha-qr5p2';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Rosa', 5, 'BSS-047-02', 1 from public.store_products where slug = 'vibrador-golfinho-1-modo-de-vibracao-pilha-qr5p2';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'proteses'), null, 'PRÓTESE ULTRA REALISTICA 21,8 CM COM ESCROTO E VENTOSA', 'protese-ultra-realistica-218-cm-com-escroto-e-ventosa-1dqp7', 'Prótese realística de 21,8 cm com escroto e ventosa para fixação, oferecendo textura macia e prazer autêntico. Experimente sensações intensas hoje!', 'Prótese realística de 21,8 cm com escroto e ventosa para fixação, oferecendo textura macia e prazer autêntico. Experimente sensações intensas hoje!', 149.9, null, 'BSS-048', true, false, false, now() - interval '87 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/bw-008105nr-001-1-7edc174a5fbd8a4a6817807716782569-480-0.webp', 'PRÓTESE ULTRA REALISTICA 21,8 CM COM ESCROTO E VENTOSA', 0, true from public.store_products where slug = 'protese-ultra-realistica-218-cm-com-escroto-e-ventosa-1dqp7';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-048-01', 0 from public.store_products where slug = 'protese-ultra-realistica-218-cm-com-escroto-e-ventosa-1dqp7';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'vibradores'), null, 'BULLET RECARREGÁVEL COM CONTROLE VIA APP - LITTLE STARS', 'bullet-recarregavel-com-controle-via-app-little-stars-cj4jg', 'Bullet recarregável Little Stars com app, 9 vibrações, design ergonômico e silicone premium. Controle seu prazer onde estiver. Compre já!', 'Bullet recarregável Little Stars com app, 9 vibrações, design ergonômico e silicone premium. Controle seu prazer onde estiver. Compre já!', 239.9, null, 'BSS-049', true, false, false, now() - interval '2 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/27-f833beab5360975a7817767214363439-480-0.webp', 'BULLET RECARREGÁVEL COM CONTROLE VIA APP - LITTLE STARS', 0, true from public.store_products where slug = 'bullet-recarregavel-com-controle-via-app-little-stars-cj4jg';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-049-01', 0 from public.store_products where slug = 'bullet-recarregavel-com-controle-via-app-little-stars-cj4jg';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'para-eles'), null, 'CAPA PENIANA EXTENSORA REALÍSTICA DE 3,5 CM, POSSUI VEIAS SALIENTES E GLANDE', 'capa-peniana-extensora-realistica-de-35-cm-possui-veias-salientes-e-glande', 'Eleve o prazer com a Capa Peniana Extensora 3,5 cm, veias salientes e glande realística. Conforto e estímulo garantidos. Compre agora e transforme seu momento!', 'Eleve o prazer com a Capa Peniana Extensora 3,5 cm, veias salientes e glande realística. Conforto e estímulo garantidos. Compre agora e transforme seu momento!', 59.9, null, 'BSS-050', true, false, false, now() - interval '3 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/barreiras-zip-1-0b71031f0f5ca2ee6f17557247332870-480-0.webp', 'CAPA PENIANA EXTENSORA REALÍSTICA DE 3,5 CM, POSSUI VEIAS SALIENTES E GLANDE', 0, true from public.store_products where slug = 'capa-peniana-extensora-realistica-de-35-cm-possui-veias-salientes-e-glande';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 3, 'BSS-050-01', 0 from public.store_products where slug = 'capa-peniana-extensora-realistica-de-35-cm-possui-veias-salientes-e-glande';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'anal'), null, 'PLUG ANAL TAMANHO G (CORAÇÃO)', 'plug-anal-tamanho-g-coracao', 'PLUG ANAL TAMANHO G (CORAÇÃO) Desperte novas sensações com o nosso Plug Anal com Pedra em Formato Coração- Tamanho G! Este produto inovador traz uma delicada...', 'PLUG ANAL TAMANHO G (CORAÇÃO) Desperte novas sensações com o nosso Plug Anal com Pedra em Formato Coração- Tamanho G! Este produto inovador traz uma delicada...', 79.9, null, 'BSS-051', true, false, false, now() - interval '4 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/whatsapp-image-2024-09-10-at-17-57-31-f7a41b963143562c8517260050347172-480-0.webp', 'PLUG ANAL TAMANHO G (CORAÇÃO)', 0, true from public.store_products where slug = 'plug-anal-tamanho-g-coracao';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Rosa', 1, 'BSS-051-01', 0 from public.store_products where slug = 'plug-anal-tamanho-g-coracao';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Roxo', 1, 'BSS-051-02', 1 from public.store_products where slug = 'plug-anal-tamanho-g-coracao';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Vermelho', 0, 'BSS-051-03', 2 from public.store_products where slug = 'plug-anal-tamanho-g-coracao';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'para-eles'), null, 'MASTURBADOR ANNIE VAGINA E ÂNUS 1,3kg', 'masturbador-annie-anus-e-vagina-13kg-1kp93', 'Masturbador Annie com dupla entrada e túnel texturizado para máximo prazer. Toque macio e design firme. Compre e viva sensações únicas!', 'Masturbador Annie com dupla entrada e túnel texturizado para máximo prazer. Toque macio e design firme. Compre e viva sensações únicas!', 204.9, null, 'BSS-052', true, false, false, now() - interval '5 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/mc-071-004-a898ad9210ff61452f17867413680921-480-0.webp', 'MASTURBADOR ANNIE VAGINA E ÂNUS 1,3kg', 0, true from public.store_products where slug = 'masturbador-annie-anus-e-vagina-13kg-1kp93';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-052-01', 0 from public.store_products where slug = 'masturbador-annie-anus-e-vagina-13kg-1kp93';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'vibradores'), null, 'VIBRADOR DUPLO FORMATO ROSA COM ONDAS DE PRESSÃO E MOVIMENTO SOBE E DESCE', 'vibrador-duplo-formato-rosa-com-ondas-de-pressao-e-movimento-sobe-e-desce', 'Vibrador Duplo Formato de Rosa com Penetrador com Movimentos de Vai e Vem Desfrute de uma experiência de prazer única com o Vibrador Duplo em Formato de Rosa...', 'Vibrador Duplo Formato de Rosa com Penetrador com Movimentos de Vai e Vem Desfrute de uma experiência de prazer única com o Vibrador Duplo em Formato de Rosa...', 229.9, null, 'BSS-053', true, false, false, now() - interval '7 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/4-fecc0158bc6552b60a17178068182028-480-0.webp', 'VIBRADOR DUPLO FORMATO ROSA COM ONDAS DE PRESSÃO E MOVIMENTO SOBE E DESCE', 0, true from public.store_products where slug = 'vibrador-duplo-formato-rosa-com-ondas-de-pressao-e-movimento-sobe-e-desce';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-053-01', 0 from public.store_products where slug = 'vibrador-duplo-formato-rosa-com-ondas-de-pressao-e-movimento-sobe-e-desce';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'para-eles'), null, 'CAPSULA MASTURBADORA VAZADA', 'capsula-masturbadora-vazada', 'A Cápsula diferente do ovinho (egg) é vazada e o material é mais resistente e elástico, contribuindo para uma melhor masturbação com mais movimentos. Após de...', 'A Cápsula diferente do ovinho (egg) é vazada e o material é mais resistente e elástico, contribuindo para uma melhor masturbação com mais movimentos. Após de...', 49.9, null, 'BSS-054', true, false, false, now() - interval '8 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/385cb5f2748c7f62f12c511204b0d850awsaccesskeyidakiatclmsgfx4j7tu445expires1685197343signatureopwwahxo5e42x8kyqwvajpzatkg3d-5b9e0ca56669586dc916826053584224-480-0.webp', 'CAPSULA MASTURBADORA VAZADA', 0, true from public.store_products where slug = 'capsula-masturbadora-vazada';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Textura', 'Clicker (verde)', 1, 'BSS-054-01', 0 from public.store_products where slug = 'capsula-masturbadora-vazada';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Textura', 'Silky (cinza)', 1, 'BSS-054-02', 1 from public.store_products where slug = 'capsula-masturbadora-vazada';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Textura', 'Spider (roxo)', 1, 'BSS-054-03', 2 from public.store_products where slug = 'capsula-masturbadora-vazada';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Textura', 'Stepper (rosa)', 1, 'BSS-054-04', 3 from public.store_products where slug = 'capsula-masturbadora-vazada';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Textura', 'Twister (laranja)', 0, 'BSS-054-05', 4 from public.store_products where slug = 'capsula-masturbadora-vazada';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Textura', 'Wavy (azul)', 0, 'BSS-054-06', 5 from public.store_products where slug = 'capsula-masturbadora-vazada';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'fetiche-e-acessorios'), null, 'VELA BEIJÁVEL FOGO DA PAIXÃO COM GLITTER', 'vela-beijavel-fogo-da-paixao-com-glitter-17y83', 'Desperte os sentidos com a Vela Beijável Fogo da Paixão: óleo quente, glitter e aromas irresistíveis para momentos íntimos únicos.', 'Desperte os sentidos com a Vela Beijável Fogo da Paixão: óleo quente, glitter e aromas irresistíveis para momentos íntimos únicos.', 29.9, null, 'BSS-055', true, false, true, now() - interval '9 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/fogo-da-paixao-vela-beijavel-para-massagem-com-glitter-20g-sexy-fantasy-5-1e3bdd00bbf7d9443d17787089219805-480-0.webp', 'VELA BEIJÁVEL FOGO DA PAIXÃO COM GLITTER', 0, true from public.store_products where slug = 'vela-beijavel-fogo-da-paixao-com-glitter-17y83';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Menta', 2, 'BSS-055-01', 0 from public.store_products where slug = 'vela-beijavel-fogo-da-paixao-com-glitter-17y83';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Morango', 2, 'BSS-055-02', 1 from public.store_products where slug = 'vela-beijavel-fogo-da-paixao-com-glitter-17y83';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Chiclete', 2, 'BSS-055-03', 2 from public.store_products where slug = 'vela-beijavel-fogo-da-paixao-com-glitter-17y83';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'proteses'), null, 'CINTA PARA PRÓTESE COM ALÇA DUPLA', 'cinta-para-protese-com-alca-dupla-1jsxf', 'Cinta para prótese com alça dupla em poliamida, ajustável e resistente para conforto e segurança no uso diário. Garanta já a sua!', 'Cinta para prótese com alça dupla em poliamida, ajustável e resistente para conforto e segurança no uso diário. Garanta já a sua!', 54.9, null, 'BSS-056', true, false, false, now() - interval '10 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/image-32-18b210d483031aaffa17690338530667-480-0.webp', 'CINTA PARA PRÓTESE COM ALÇA DUPLA', 0, true from public.store_products where slug = 'cinta-para-protese-com-alca-dupla-1jsxf';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-056-01', 0 from public.store_products where slug = 'cinta-para-protese-com-alca-dupla-1jsxf';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'proteses'), null, 'PRÓTESE REALISTICA PURA LUXURIA15,3x4', 'protese-realistica-pura-luxuria153x4', 'Prótese com Ventosa 15,3x4   A Prótese dispõe de um material com altíssima qualidade, perfeito para a segurança na sua utilização. Penetração confortável, se...', 'Prótese com Ventosa 15,3x4   A Prótese dispõe de um material com altíssima qualidade, perfeito para a segurança na sua utilização. Penetração confortável, se...', 64.9, null, 'BSS-057', true, false, false, now() - interval '11 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/46ce4d832c93b7558f0bb3949cb5585fawsaccesskeyidakiatclmsgfx4j7tu445expires1679055332signature2bcnskct2xkilsk85nbdz0ujtpyu3d-86e1755dd28306d23f16764633593857-480-0.webp', 'PRÓTESE REALISTICA PURA LUXURIA15,3x4', 0, true from public.store_products where slug = 'protese-realistica-pura-luxuria153x4';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Bege', 1, 'BSS-057-01', 0 from public.store_products where slug = 'protese-realistica-pura-luxuria153x4';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Marrom', 1, 'BSS-057-02', 1 from public.store_products where slug = 'protese-realistica-pura-luxuria153x4';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 1, 'BSS-057-03', 2 from public.store_products where slug = 'protese-realistica-pura-luxuria153x4';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'CALCINHA AFRODITE - TAM M COM REGULAGEM (VESTE ATÉ 42)', 'calcinha-afrodite-52b52', 'Descubra a sensual Calcinha Afrodite em renda, confortável e sofisticada, com abertura estratégica para momentos especiais. Compre já!', 'Descubra a sensual Calcinha Afrodite em renda, confortável e sofisticada, com abertura estratégica para momentos especiais. Compre já!', 29.9, null, 'BSS-058', true, false, false, now() - interval '12 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/img_0905-09225b86a19c0c0d5017464547906496-1024-1024-d90a454df743ad1db217810100277092-480-0.webp', 'CALCINHA AFRODITE - TAM M COM REGULAGEM (VESTE ATÉ 42)', 0, true from public.store_products where slug = 'calcinha-afrodite-52b52';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Marrom', 7, 'BSS-058-01', 0 from public.store_products where slug = 'calcinha-afrodite-52b52';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Branco', 7, 'BSS-058-02', 1 from public.store_products where slug = 'calcinha-afrodite-52b52';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 7, 'BSS-058-03', 2 from public.store_products where slug = 'calcinha-afrodite-52b52';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Vermelho', 6, 'BSS-058-04', 3 from public.store_products where slug = 'calcinha-afrodite-52b52';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'LINGERIE ROMANCE TAM P', 'lingerie-romance-tam-p-1p343', 'Descubra o Conjunto Romance, uma lingerie romântica e sofisticada, confeccionada em tule coração com detalhes apaixonantes. Elegância, conforto e sensualidade em uma peça única, perfeita para surpreender e encantar em momentos especiais.', 'Descubra o Conjunto Romance, uma lingerie romântica e sofisticada, confeccionada em tule coração com detalhes apaixonantes. Elegância, conforto e sensualidade em uma peça única, perfeita para surpreender e encantar em momentos especiais.', 104.9, null, 'BSS-059', true, false, false, now() - interval '13 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/img_4858-fed56dd67c32bea2c317780740166116-1024-1024-4fe5e0c639ac16eee917810097291493-480-0.webp', 'LINGERIE ROMANCE TAM P', 0, true from public.store_products where slug = 'lingerie-romance-tam-p-1p343';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Preto', 2, 'BSS-059-01', 0 from public.store_products where slug = 'lingerie-romance-tam-p-1p343';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Cor', 'Branco', 1, 'BSS-059-02', 1 from public.store_products where slug = 'lingerie-romance-tam-p-1p343';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'oral'), null, 'BALA EM LÂMINAS REFRESCANTES ZERO AÇUCAR', 'bala-em-laminas-refrescantes-zero-acucar-1goiy', 'Bala Papermint sabor hortelã, zero açúcar, 20 unidades. Refresque seu hálito com sabor intenso. Compre agora e sinta o frescor!', 'Bala Papermint sabor hortelã, zero açúcar, 20 unidades. Refresque seu hálito com sabor intenso. Compre agora e sinta o frescor!', 7.9, null, 'BSS-060', true, false, false, now() - interval '14 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/12674-morango-2750e494f65fbd5bbc17867399353969-480-0.webp', 'BALA EM LÂMINAS REFRESCANTES ZERO AÇUCAR', 0, true from public.store_products where slug = 'bala-em-laminas-refrescantes-zero-acucar-1goiy';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Morango', 3, 'BSS-060-01', 0 from public.store_products where slug = 'bala-em-laminas-refrescantes-zero-acucar-1goiy';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Hortelã', 2, 'BSS-060-02', 1 from public.store_products where slug = 'bala-em-laminas-refrescantes-zero-acucar-1goiy';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'fetiche-e-acessorios'), null, 'CINTO AJUSTÁVEL PARA POSIÇÕES SEXUAIS EM PÉ', 'cinto-ajustavel-para-posicoes-sexuais-em-pe', 'Explore novas posições com o Cinto Ajustável para Posições Sexuais em Pé, acolchoado e resistente até 140kg. Aproveite conforto e prazer intenso. Compre já!', 'Explore novas posições com o Cinto Ajustável para Posições Sexuais em Pé, acolchoado e resistente até 140kg. Aproveite conforto e prazer intenso. Compre já!', 74.9, 149.9, 'BSS-061', true, false, false, now() - interval '15 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/sd-023-002-600x600-5395f0e0b1c0b4e14b17388766162553-480-0.webp', 'CINTO AJUSTÁVEL PARA POSIÇÕES SEXUAIS EM PÉ', 0, true from public.store_products where slug = 'cinto-ajustavel-para-posicoes-sexuais-em-pe';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-061-01', 0 from public.store_products where slug = 'cinto-ajustavel-para-posicoes-sexuais-em-pe';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'bem-estar-e-autocuidado'), (select id from public.store_brands where slug = 'poesie'), 'SABONETE ÍNTIMO POÉSIE 60G', 'sabonete-intimo-60g-chiclete', 'Sabonete Íntimo Poésie – Fragrâncias  Sua higiene íntima merece cuidado especial! O Sabonete Íntimo Poésie foi formulado para garantir uma limpeza suave, res...', 'Sabonete Íntimo Poésie – Fragrâncias  Sua higiene íntima merece cuidado especial! O Sabonete Íntimo Poésie foi formulado para garantir uma limpeza suave, res...', 24.9, null, 'BSS-062', true, false, false, now() - interval '16 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/3-1977abed4712ce703017511282739242-480-0.webp', 'SABONETE ÍNTIMO POÉSIE 60G', 0, true from public.store_products where slug = 'sabonete-intimo-60g-chiclete';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Morango', 1, 'BSS-062-01', 0 from public.store_products where slug = 'sabonete-intimo-60g-chiclete';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Sabor', 'Chiclete', 0, 'BSS-062-02', 1 from public.store_products where slug = 'sabonete-intimo-60g-chiclete';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'afrodisiacos'), (select id from public.store_brands where slug = 'phero'), 'PERFUME COM FEROMÔNIO - PHERO AROMA FEMININO 15ML', 'perfume-com-feromonio-phero-aroma-feminino-15ml', 'Desperte sua feminilidade com o Perfume Phero Aroma Feminino 15ml, uma fragrância envolvente que potencializa sua atração. Experimente agora!', 'Desperte sua feminilidade com o Perfume Phero Aroma Feminino 15ml, uma fragrância envolvente que potencializa sua atração. Experimente agora!', 34.9, null, 'BSS-063', true, false, true, now() - interval '17 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/2-5c78ab32a552c0060417418882250684-480-0.webp', 'PERFUME COM FEROMÔNIO - PHERO AROMA FEMININO 15ML', 0, true from public.store_products where slug = 'perfume-com-feromonio-phero-aroma-feminino-15ml';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 4, 'BSS-063-01', 0 from public.store_products where slug = 'perfume-com-feromonio-phero-aroma-feminino-15ml';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'para-eles'), null, 'CAPA PENIANA EXTENSORA REALÍSTICA DE 5 CM, POSSUI VEIAS SALIENTES E GLANDE', 'capa-peniana-extensora-realistica-de-5-cm-possui-veias-salientes-e-glande', 'Amplie o prazer com a capa peniana extensora 5 cm, veias salientes e glande realista. Conforto e estímulo intensos. Compre agora e surpreenda!', 'Amplie o prazer com a capa peniana extensora 5 cm, veias salientes e glande realista. Conforto e estímulo intensos. Compre agora e surpreenda!', 39.9, 69.9, 'BSS-064', true, false, false, now() - interval '18 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/barreiras-zip-2-b936da695ae5d6c94b17557244287227-480-0.webp', 'CAPA PENIANA EXTENSORA REALÍSTICA DE 5 CM, POSSUI VEIAS SALIENTES E GLANDE', 0, true from public.store_products where slug = 'capa-peniana-extensora-realistica-de-5-cm-possui-veias-salientes-e-glande';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 5, 'BSS-064-01', 0 from public.store_products where slug = 'capa-peniana-extensora-realistica-de-5-cm-possui-veias-salientes-e-glande';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'CALCINHA BRILHA NO ESCURO "AMO VOCÊ"', 'calcinha-neon-amo-voce-1r45n', 'Descubra a calcinha neon Amo Você que brilha no escuro, com tecido leve e resistente. Garanta já a sua e arrase com estilo e diversão!', 'Descubra a calcinha neon Amo Você que brilha no escuro, com tecido leve e resistente. Garanta já a sua e arrase com estilo e diversão!', 34.9, null, 'BSS-065', true, false, false, now() - interval '19 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/img_9671-41206e99e939b6352317794626381787-1024-1024-4078808d6db67d252317807772046880-480-0.webp', 'CALCINHA BRILHA NO ESCURO "AMO VOCÊ"', 0, true from public.store_products where slug = 'calcinha-neon-amo-voce-1r45n';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 1, 'BSS-065-01', 0 from public.store_products where slug = 'calcinha-neon-amo-voce-1r45n';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'afrodisiacos'), null, 'TESÃO DE TOURO ESTIMULANTE AFRODISÍACO 10ML', 'tesao-de-touro-estimulante-afrodisiaco-10ml-9s9um', 'Perfeito &#128527; Aqui está uma nova versão da sua descrição — com o mesmo sentido, mas com uma linguagem mais envolvente, moderna e com emojis estratégicos...', 'Perfeito &#128527; Aqui está uma nova versão da sua descrição — com o mesmo sentido, mas com uma linguagem mais envolvente, moderna e com emojis estratégicos...', 12.9, null, 'BSS-066', true, false, false, now() - interval '20 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/34-ffa6952cdbf0de79d517767205853578-480-0.webp', 'TESÃO DE TOURO ESTIMULANTE AFRODISÍACO 10ML', 0, true from public.store_products where slug = 'tesao-de-touro-estimulante-afrodisiaco-10ml-9s9um';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 7, 'BSS-066-01', 0 from public.store_products where slug = 'tesao-de-touro-estimulante-afrodisiaco-10ml-9s9um';

insert into public.store_products (category_id, brand_id, name, slug, short_description, description, price, compare_at_price, sku, is_active, is_featured, is_recommended, created_at, updated_at)
values ((select id from public.store_categories where slug = 'lingerie-e-fantasias'), null, 'LINGERIE RITA', 'lingerie-rita', 'Descubra a Lingerie Rita com calcinha fio dental e sutiã sem bojo, para conforto e charme. Garanta já seu estilo e sensualidade únicos!', 'Descubra a Lingerie Rita com calcinha fio dental e sutiã sem bojo, para conforto e charme. Garanta já seu estilo e sensualidade únicos!', 79.9, null, 'BSS-067', true, false, false, now() - interval '21 hours', now());
insert into public.store_product_images (product_id, url, alt, position, is_primary)
select id, 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/whatsapp-image-2025-09-24-at-13-21-24-29207dbadbf22f33a717587382761252-480-0.webp', 'LINGERIE RITA', 0, true from public.store_products where slug = 'lingerie-rita';
insert into public.store_product_variants (product_id, option_type, option_value, stock_quantity, sku, position)
select id, 'Opção', 'Padrão', 2, 'BSS-067-01', 0 from public.store_products where slug = 'lingerie-rita';

-- Banners iniciais da homepage (editaveis no painel)
insert into public.store_banners (title, subtitle, description, badge, image_url, cta_label, cta_url, placement, position, is_active)
values ('Prazer, cuidado e bem-estar íntimo.', 'Desde 2017 em Barreiras, a Barreiras Sex Shop by Universo Íntimo cuida da sua experiência com discrição e atendimento de verdade.', null, 'Entrega discreta', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/1-c19d96c8c28aa7da8317767238018081-480-0.webp', 'Explorar catálogo', '/produtos', 'hero', 1, true);
insert into public.store_banners (title, subtitle, description, badge, image_url, cta_label, cta_url, placement, position, is_active)
values ('Até 3x sem juros no cartão.', 'Nas compras a partir de R$ 100 você parcela sem juros. No Pix, o pagamento é rápido e seguro pelo checkout InfinitePay.', null, 'Parcele sem juros', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/2-fc59a57558944f0fd117508622753909-480-0.webp', 'Ver ofertas', '/ofertas', 'hero', 2, true);
insert into public.store_banners (title, subtitle, description, badge, image_url, cta_label, cta_url, placement, position, is_active)
values ('Kit 4 Plugs Anais', '50% OFF', 'Quatro diâmetros diferentes para explorar no seu ritmo.', 'Oferta', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/ap-011-005-a562ac5fc50c4d1d5e17557209297330-480-0.webp', 'Aproveitar oferta', '/produto/kit-com-4-plugs-anais-diferentes-diametros', 'secondary', 1, true);
insert into public.store_banners (title, subtitle, description, badge, image_url, cta_label, cta_url, placement, position, is_active)
values ('Lingerie & Fantasias', 'Para se sentir bem do seu jeito', 'Calcinhas, bodies e fantasias selecionadas para todas as ocasiões.', 'Coleção', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/sem-titulo-4-2e7f8cc688191e792417659669174384-480-0.webp', 'Ver lingerie', '/categoria/lingerie-e-fantasias', 'secondary', 2, true);
insert into public.store_banners (title, subtitle, description, badge, image_url, cta_label, cta_url, placement, position, is_active)
values ('Entrega grátis em Barreiras', 'Em compras acima de R$ 200', 'Válido para bairros dentro da cidade de Barreiras (BA), com embalagem discreta.', 'Barreiras (BA)', 'https://acdn-us.mitiendanube.com/stores/002/826/243/products/campanha-deborah-intti0696-376c7376df3bd9d84b17973413016406-480-0.webp', 'Saiba mais', '/entrega-gratis', 'secondary', 3, true);

-- Secoes da homepage (ordem, visibilidade e textos editaveis no painel)
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('hero', 'Destaques', null, 1, true, '{}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('benefits', null, null, 2, true, '{"items":[{"icon":"shield","title":"Compra segura","text":"Ambiente protegido e dados tratados com sigilo."},{"icon":"truck","title":"Entrega discreta","text":"Embalagem neutra, sem identificação do conteúdo."},{"icon":"credit-card","title":"Até 3x sem juros","text":"Em compras a partir de R$ 100 no cartão."},{"icon":"message-circle","title":"Atendimento humano","text":"Tire dúvidas pelo WhatsApp antes de comprar."}]}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('categories', 'Navegue por categorias', 'Encontre exatamente o que você procura', 3, true, '{"limit":14}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('secondary_banners', null, null, 4, true, '{}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('offers', 'Ofertas do dia', 'Descontos reais em produtos selecionados', 5, true, '{"limit":8}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('featured', 'Produtos em destaque', 'Selecionados com carinho para você', 6, true, '{"limit":8}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('best_sellers', 'Mais vendidos', 'Os queridinhos de quem já compra com a gente', 7, true, '{"limit":8}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('new_arrivals', 'Acabaram de chegar', 'Novidades fresquinhas no catálogo', 8, true, '{"limit":8}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('kits', 'Kits e combos', 'Tudo junto para uma experiência completa', 9, true, '{"limit":4}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('recommended', 'Recomendados para você', 'Escolhas que combinam com o seu momento', 10, true, '{"limit":8}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('store_benefits', 'Por que comprar na Barreiras Sex Shop', null, 11, true, '{"items":[{"title":"Sem juros até 3x","text":"Nas compras a partir de R$ 100, parcele sem juros até 3x no cartão de crédito."},{"title":"Entrega grátis em Barreiras","text":"Em compras a partir de R$ 200 sua entrega sai grátis para bairros dentro da cidade de Barreiras (BA)."},{"title":"Atendimento personalizado no WhatsApp","text":"Fale com a gente pelo WhatsApp (77) 99951-0020 e tire suas dúvidas com discrição."}]}'::jsonb)
on conflict (section_key) do nothing;
insert into public.store_homepage_sections (section_key, title, subtitle, position, is_visible, config)
values ('newsletter', 'Receba ofertas com exclusividade', 'Cadastre seu e-mail e receba novidades e cupons. Sem spam.', 12, true, '{}'::jsonb)
on conflict (section_key) do nothing;

-- Modalidades e regioes de entrega iniciais (ajuste os valores no painel)
insert into public.store_shipping_methods (name, description, kind, base_price, free_above, min_days, max_days, city, state, instructions, is_active, position)
values
  ('Entrega local em Barreiras', 'Entrega discreta na cidade de Barreiras (BA), em embalagem neutra.', 'local', 10.00, 200.00, 1, 2, 'Barreiras', 'BA', 'Entregamos em bairros da cidade de Barreiras (BA). O prazo e combinado com a nossa equipe.', true, 1),
  ('Envio para outras cidades', 'Envio para todo o Brasil com embalagem neutra e código de rastreio.', 'cep_zone', 0, 0, 3, 12, null, null, 'O prazo comeca a contar apos a confirmacao do pagamento.', true, 2),
  ('Retirada', 'Retirada combinada com a loja (habilitar somente se disponivel).', 'pickup', 0, 0, 0, 1, null, null, 'Retirada mediante combinacao previa pelo WhatsApp.', false, 3);
insert into public.store_shipping_zones (method_id, name, cep_from, cep_to, price, min_days, max_days)
select id, z.name, z.cep_from, z.cep_to, z.price, z.min_days, z.max_days
from public.store_shipping_methods m
cross join (values
  ('Sudeste (SP, RJ, ES, MG)', '01000000', '39999999', 29.90, 4, 10),
  ('Nordeste (BA e demais estados)', '40000000', '65999999', 24.90, 3, 9),
  ('Norte', '66000000', '69999999', 36.90, 6, 14),
  ('Centro-Oeste', '70000000', '79999999', 32.90, 5, 12),
  ('Sul', '80000000', '99999999', 34.90, 5, 12)
) as z(name, cep_from, cep_to, price, min_days, max_days)
where m.kind = 'cep_zone' and m.name = 'Envio para outras cidades';
