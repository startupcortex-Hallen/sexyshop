-- ============================================================
-- PROJETO CORTEX - 0003 - Row Level Security
-- ============================================================

alter table public.store_settings enable row level security;
alter table public.store_profiles enable row level security;
alter table public.store_customers enable row level security;
alter table public.store_addresses enable row level security;
alter table public.store_categories enable row level security;
alter table public.store_brands enable row level security;
alter table public.store_products enable row level security;
alter table public.store_product_images enable row level security;
alter table public.store_product_variants enable row level security;
alter table public.store_product_relations enable row level security;
alter table public.store_inventory_movements enable row level security;
alter table public.store_coupons enable row level security;
alter table public.store_promotions enable row level security;
alter table public.store_shipping_methods enable row level security;
alter table public.store_shipping_zones enable row level security;
alter table public.store_carts enable row level security;
alter table public.store_cart_items enable row level security;
alter table public.store_orders enable row level security;
alter table public.store_order_items enable row level security;
alter table public.store_payments enable row level security;
alter table public.store_banners enable row level security;
alter table public.store_homepage_sections enable row level security;
alter table public.store_favorites enable row level security;
alter table public.store_reviews enable row level security;
alter table public.store_loyalty_transactions enable row level security;
alter table public.store_notifications enable row level security;
alter table public.store_newsletter_subscribers enable row level security;
alter table public.store_audit_logs enable row level security;

-- -------------------- Leitura publica (catalogo e conteudo) --------------------
create policy "store_settings_public_read" on public.store_settings
  for select to anon, authenticated using (true);

create policy "store_categories_public_read" on public.store_categories
  for select to anon, authenticated using (is_active);

create policy "store_brands_public_read" on public.store_brands
  for select to anon, authenticated using (is_active);

create policy "store_products_public_read" on public.store_products
  for select to anon, authenticated using (is_active);

create policy "store_product_images_public_read" on public.store_product_images
  for select to anon, authenticated using (true);

create policy "store_product_variants_public_read" on public.store_product_variants
  for select to anon, authenticated using (is_active);

create policy "store_product_relations_public_read" on public.store_product_relations
  for select to anon, authenticated using (true);

create policy "store_promotions_public_read" on public.store_promotions
  for select to anon, authenticated using (is_active);

create policy "store_banners_public_read" on public.store_banners
  for select to anon, authenticated using (is_active);

create policy "store_homepage_sections_public_read" on public.store_homepage_sections
  for select to anon, authenticated using (is_visible);

create policy "store_reviews_public_read" on public.store_reviews
  for select to anon, authenticated using (is_approved);

-- -------------------- Dados proprios do usuario autenticado --------------------
create policy "store_profiles_own_read" on public.store_profiles
  for select to authenticated using (id = auth.uid());
create policy "store_profiles_own_update" on public.store_profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "store_customers_own_read" on public.store_customers
  for select to authenticated using (user_id = auth.uid());
create policy "store_customers_own_update" on public.store_customers
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "store_addresses_own_all" on public.store_addresses
  for all to authenticated
  using (exists (select 1 from public.store_customers c where c.id = customer_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.store_customers c where c.id = customer_id and c.user_id = auth.uid()));

create policy "store_orders_own_read" on public.store_orders
  for select to authenticated using (user_id = auth.uid());
create policy "store_order_items_own_read" on public.store_order_items
  for select to authenticated using (exists (select 1 from public.store_orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "store_payments_own_read" on public.store_payments
  for select to authenticated using (exists (select 1 from public.store_orders o where o.id = order_id and o.user_id = auth.uid()));

create policy "store_favorites_own_all" on public.store_favorites
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "store_loyalty_own_read" on public.store_loyalty_transactions
  for select to authenticated using (exists (select 1 from public.store_customers c where c.id = customer_id and c.user_id = auth.uid()));

create policy "store_notifications_own_read" on public.store_notifications
  for select to authenticated using (exists (select 1 from public.store_customers c where c.id = customer_id and c.user_id = auth.uid()));

-- -------------------- Administradores (acesso total via JWT admin) --------------------
do $$
declare
  t text;
  v_tables text[] := array[
    'store_settings','store_profiles','store_customers','store_addresses','store_categories','store_brands',
    'store_products','store_product_images','store_product_variants','store_product_relations','store_inventory_movements',
    'store_coupons','store_promotions','store_shipping_methods','store_shipping_zones','store_carts','store_cart_items',
    'store_orders','store_order_items','store_payments','store_banners','store_homepage_sections','store_favorites',
    'store_reviews','store_loyalty_transactions','store_notifications','store_newsletter_subscribers','store_audit_logs'
  ];
begin
  foreach t in array v_tables loop
    execute format('drop policy if exists "store_admin_all" on public.%I', t);
    execute format('create policy "store_admin_all" on public.%I for all to authenticated using (public.store_is_admin()) with check (public.store_is_admin())', t);
  end loop;
end $$;
