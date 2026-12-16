-- ============================================================
-- PROJETO CORTEX - 0001 - Estrutura do e-commerce (schema store_*)
-- Isolado no schema public com prefixo store_ para coexistir com
-- os demais sistemas do projeto Supabase sem colisao ou duplicacao.
-- ============================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ------------------------------------------------------------
-- Configuracoes da loja (linha unica)
-- ------------------------------------------------------------
create table if not exists public.store_settings (
  id smallint primary key default 1 check (id = 1),
  store_name text not null default 'Barreiras Sex Shop',
  tagline text not null default 'by Universo Íntimo',
  logo_url text,
  og_image_url text,
  seo_title text,
  seo_description text,
  whatsapp text,
  email text,
  phone text,
  instagram text,
  facebook text,
  tiktok text,
  legal_name text,
  cnpj text,
  address_text text,
  announcement_text text,
  free_shipping_threshold numeric(12,2) not null default 200 check (free_shipping_threshold >= 0),
  pix_discount_percent numeric(5,2) not null default 0 check (pix_discount_percent between 0 and 90),
  max_installments integer not null default 12 check (max_installments between 1 and 12),
  interest_free_installments integer not null default 3 check (interest_free_installments between 1 and 12),
  min_installment_value numeric(12,2) not null default 20 check (min_installment_value > 0),
  low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  order_expiry_hours integer not null default 48 check (order_expiry_hours >= 1),
  abandoned_cart_hours integer not null default 24 check (abandoned_cart_hours >= 1),
  age_gate_enabled boolean not null default true,
  loyalty_enabled boolean not null default false,
  loyalty_points_per_real numeric(6,2) not null default 1 check (loyalty_points_per_real >= 0),
  loyalty_point_value_cents integer not null default 5 check (loyalty_point_value_cents >= 0),
  ga_measurement_id text,
  meta_pixel_id text,
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- ------------------------------------------------------------
-- Contas e clientes
-- ------------------------------------------------------------
create table if not exists public.store_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  cpf text,
  marketing_consent boolean not null default false,
  loyalty_points integer not null default 0 check (loyalty_points >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists store_customers_email_key on public.store_customers (lower(email));
create index if not exists store_customers_user_idx on public.store_customers (user_id);

create table if not exists public.store_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.store_customers(id) on delete cascade,
  label text,
  recipient_name text not null,
  phone text,
  cep text not null check (cep ~ '^[0-9]{8}$'),
  street text not null,
  number text not null,
  complement text,
  neighborhood text not null,
  city text not null,
  state text not null check (length(state) = 2),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists store_addresses_customer_idx on public.store_addresses (customer_id);

-- ------------------------------------------------------------
-- Catalogo
-- ------------------------------------------------------------
create table if not exists public.store_categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.store_categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  position integer not null default 0,
  is_active boolean not null default true,
  is_featured boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.store_categories(id) on delete restrict,
  brand_id uuid references public.store_brands(id) on delete set null,
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  sku text,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  weight_grams integer not null default 500 check (weight_grams > 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  is_recommended boolean not null default false,
  sales_count integer not null default 0 check (sales_count >= 0),
  rating_avg numeric(3,2) not null default 0 check (rating_avg >= 0 and rating_avg <= 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists store_products_category_idx on public.store_products (category_id);
create index if not exists store_products_brand_idx on public.store_products (brand_id);
create index if not exists store_products_name_trgm_idx on public.store_products using gin (name gin_trgm_ops);
create index if not exists store_products_active_created_idx on public.store_products (is_active, created_at desc);
create index if not exists store_products_price_idx on public.store_products (price);

create table if not exists public.store_product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.store_products(id) on delete cascade,
  url text not null,
  alt text,
  position integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists store_product_images_product_idx on public.store_product_images (product_id, position);

create table if not exists public.store_product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.store_products(id) on delete cascade,
  option_type text not null default 'Opção',
  option_value text not null default 'Padrão',
  price_override numeric(12,2) check (price_override is null or price_override >= 0),
  compare_at_override numeric(12,2) check (compare_at_override is null or compare_at_override >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  sku text,
  is_active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists store_product_variants_product_idx on public.store_product_variants (product_id, position);
create unique index if not exists store_product_variants_option_key on public.store_product_variants (product_id, option_type, option_value);

create table if not exists public.store_product_relations (
  product_id uuid not null references public.store_products(id) on delete cascade,
  related_product_id uuid not null references public.store_products(id) on delete cascade,
  kind text not null default 'related' check (kind in ('related', 'complementary', 'frequently_bought')),
  created_at timestamptz not null default now(),
  primary key (product_id, related_product_id, kind),
  check (product_id <> related_product_id)
);

-- ------------------------------------------------------------
-- Promocoes, cupons e frete
-- ------------------------------------------------------------
create table if not exists public.store_coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  description text,
  discount_type text not null check (discount_type in ('percent', 'fixed', 'free_shipping')),
  discount_value numeric(12,2) not null default 0 check (discount_value >= 0),
  min_subtotal numeric(12,2) not null default 0 check (min_subtotal >= 0),
  max_discount numeric(12,2) check (max_discount is null or max_discount >= 0),
  first_purchase_only boolean not null default false,
  starts_at timestamptz,
  expires_at timestamptz,
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  usage_limit_per_customer integer check (usage_limit_per_customer is null or usage_limit_per_customer > 0),
  used_count integer not null default 0 check (used_count >= 0),
  is_active boolean not null default true,
  customer_id uuid references public.store_customers(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists store_coupons_code_key on public.store_coupons (upper(code));

create table if not exists public.store_promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category_id uuid references public.store_categories(id) on delete set null,
  discount_percent numeric(5,2) not null check (discount_percent > 0 and discount_percent < 100),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_shipping_methods (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  kind text not null check (kind in ('local', 'pickup', 'cep_zone')),
  base_price numeric(12,2) not null default 0 check (base_price >= 0),
  free_above numeric(12,2) check (free_above is null or free_above >= 0),
  min_days integer not null default 1 check (min_days >= 0),
  max_days integer not null default 5 check (max_days >= min_days),
  city text,
  state text,
  instructions text,
  is_active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_shipping_zones (
  id uuid primary key default gen_random_uuid(),
  method_id uuid not null references public.store_shipping_methods(id) on delete cascade,
  name text not null,
  cep_from text not null check (cep_from ~ '^[0-9]{8}$'),
  cep_to text not null check (cep_to ~ '^[0-9]{8}$' and cep_to >= cep_from),
  price numeric(12,2) not null check (price >= 0),
  min_days integer not null default 2 check (min_days >= 0),
  max_days integer not null default 8 check (max_days >= min_days),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists store_shipping_zones_method_idx on public.store_shipping_zones (method_id);

-- ------------------------------------------------------------
-- Carrinhos (recuperacao de carrinho abandonado)
-- ------------------------------------------------------------
create table if not exists public.store_carts (
  id uuid primary key default gen_random_uuid(),
  token uuid not null unique default gen_random_uuid(),
  customer_id uuid references public.store_customers(id) on delete set null,
  contact_email text,
  marketing_consent boolean not null default false,
  coupon_code text,
  status text not null default 'active' check (status in ('active', 'converted', 'abandoned')),
  last_activity_at timestamptz not null default now(),
  reminded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists store_carts_status_idx on public.store_carts (status, last_activity_at);

create table if not exists public.store_cart_items (
  id bigint generated always as identity primary key,
  cart_id uuid not null references public.store_carts(id) on delete cascade,
  product_id uuid not null references public.store_products(id) on delete cascade,
  variant_id uuid not null references public.store_product_variants(id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  created_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

-- ------------------------------------------------------------
-- Pedidos e pagamentos
-- ------------------------------------------------------------
create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 1001) unique,
  access_token uuid not null default gen_random_uuid(),
  checkout_token uuid unique,
  customer_id uuid references public.store_customers(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'processing', 'shipped', 'delivered', 'canceled', 'refunded')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'canceled', 'refunded')),
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  discount_total numeric(12,2) not null default 0 check (discount_total >= 0),
  shipping_total numeric(12,2) not null default 0 check (shipping_total >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  coupon_code text,
  coupon_id uuid references public.store_coupons(id) on delete set null,
  shipping_method_id uuid references public.store_shipping_methods(id) on delete set null,
  shipping_method_name text,
  shipping_zone_id uuid references public.store_shipping_zones(id) on delete set null,
  shipping_estimate text,
  shipping_address jsonb,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  customer_cpf text,
  notes text,
  tracking_code text,
  paid_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists store_orders_user_idx on public.store_orders (user_id, created_at desc);
create index if not exists store_orders_customer_idx on public.store_orders (customer_id, created_at desc);
create index if not exists store_orders_status_idx on public.store_orders (status, created_at desc);
create index if not exists store_orders_email_idx on public.store_orders (lower(customer_email));
create index if not exists store_orders_paid_idx on public.store_orders (paid_at desc) where payment_status = 'paid';

create table if not exists public.store_order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.store_orders(id) on delete cascade,
  product_id uuid references public.store_products(id) on delete set null,
  variant_id uuid references public.store_product_variants(id) on delete set null,
  product_name text not null,
  variant_name text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  total_price numeric(12,2) not null check (total_price >= 0),
  image_url text,
  created_at timestamptz not null default now()
);
create index if not exists store_order_items_order_idx on public.store_order_items (order_id);

create table if not exists public.store_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.store_orders(id) on delete cascade,
  provider text not null default 'infinitepay',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'canceled', 'refunded')),
  amount numeric(12,2) not null check (amount >= 0),
  paid_amount numeric(12,2),
  installments integer,
  capture_method text,
  checkout_url text,
  transaction_nsu text,
  invoice_slug text,
  order_nsu text,
  receipt_url text,
  raw jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists store_payments_order_idx on public.store_payments (order_id);
create unique index if not exists store_payments_provider_txn_key on public.store_payments (provider, transaction_nsu) where transaction_nsu is not null;

create table if not exists public.store_inventory_movements (
  id bigint generated always as identity primary key,
  product_id uuid not null references public.store_products(id) on delete cascade,
  variant_id uuid references public.store_product_variants(id) on delete set null,
  order_id uuid references public.store_orders(id) on delete set null,
  delta integer not null,
  reason text not null check (reason in ('order', 'restock', 'adjustment', 'cancellation', 'manual')),
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists store_inventory_movements_product_idx on public.store_inventory_movements (product_id, created_at desc);

-- ------------------------------------------------------------
-- Home, banners, avaliacoes, favoritos, fidelidade e automacoes
-- ------------------------------------------------------------
create table if not exists public.store_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  description text,
  badge text,
  image_url text,
  mobile_image_url text,
  cta_label text,
  cta_url text,
  placement text not null default 'hero' check (placement in ('hero', 'secondary', 'strip')),
  position integer not null default 0,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text,
  subtitle text,
  position integer not null default 0,
  is_visible boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.store_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.store_products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.store_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.store_products(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  customer_id uuid references public.store_customers(id) on delete set null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text,
  comment text not null,
  is_approved boolean not null default false,
  is_verified_purchase boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists store_reviews_product_idx on public.store_reviews (product_id, is_approved, created_at desc);

create table if not exists public.store_loyalty_transactions (
  id bigint generated always as identity primary key,
  customer_id uuid not null references public.store_customers(id) on delete cascade,
  order_id uuid references public.store_orders(id) on delete set null,
  points integer not null,
  kind text not null check (kind in ('earn', 'redeem', 'adjustment')),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists store_loyalty_customer_idx on public.store_loyalty_transactions (customer_id, created_at desc);

create table if not exists public.store_notifications (
  id bigint generated always as identity primary key,
  customer_id uuid references public.store_customers(id) on delete set null,
  order_id uuid references public.store_orders(id) on delete set null,
  channel text not null check (channel in ('email', 'whatsapp', 'in_app')),
  template text not null,
  recipient text,
  subject text,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped')),
  provider text,
  provider_message_id text,
  error text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists store_notifications_status_idx on public.store_notifications (status, created_at);

create table if not exists public.store_newsletter_subscribers (
  id bigint generated always as identity primary key,
  email text not null,
  source text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);
create unique index if not exists store_newsletter_email_key on public.store_newsletter_subscribers (lower(email));

create table if not exists public.store_audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text,
  action text not null,
  entity text,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists store_audit_logs_created_idx on public.store_audit_logs (created_at desc);

-- ------------------------------------------------------------
-- Grants explicitos (as policies de RLS filtram o acesso)
-- ------------------------------------------------------------
grant select on
  public.store_settings,
  public.store_categories,
  public.store_brands,
  public.store_products,
  public.store_product_images,
  public.store_product_variants,
  public.store_product_relations,
  public.store_banners,
  public.store_homepage_sections,
  public.store_promotions,
  public.store_reviews
to anon, authenticated;

grant select, update on public.store_profiles to authenticated;
grant select, update on public.store_customers to authenticated;
grant select, insert, update, delete on public.store_addresses to authenticated;
grant select on public.store_orders, public.store_order_items, public.store_payments to authenticated;
grant select, insert, update, delete on public.store_favorites to authenticated;
grant select on public.store_loyalty_transactions, public.store_notifications to authenticated;

do $$
declare
  t text;
  v_tables text[] := array[
    'store_settings','store_profiles','store_customers','store_addresses','store_categories','store_brands',
    'store_products','store_product_images','store_product_variants','store_product_relations','store_coupons',
    'store_promotions','store_shipping_methods','store_shipping_zones','store_carts','store_cart_items',
    'store_orders','store_order_items','store_payments','store_inventory_movements','store_banners',
    'store_homepage_sections','store_favorites','store_reviews','store_loyalty_transactions',
    'store_notifications','store_newsletter_subscribers','store_audit_logs'
  ];
begin
  foreach t in array v_tables loop
    execute format('grant all privileges on table public.%I to service_role', t);
  end loop;
  for t in select sequence_name from information_schema.sequences where sequence_schema = 'public' and sequence_name like 'store\_%' loop
    execute format('grant usage, select on sequence public.%I to service_role', t);
  end loop;
end $$;
