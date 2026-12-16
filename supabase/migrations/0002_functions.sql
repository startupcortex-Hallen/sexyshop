-- ============================================================
-- PROJETO CORTEX - 0002 - Funcoes, triggers e RPCs transacionais
-- ============================================================

-- ------------------------------------------------------------
-- Utilidades
-- ------------------------------------------------------------
create or replace function public.store_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
  v_tables text[] := array[
    'store_settings','store_profiles','store_customers','store_categories','store_brands','store_products',
    'store_product_variants','store_coupons','store_promotions','store_shipping_methods','store_shipping_zones',
    'store_carts','store_orders','store_payments','store_banners','store_homepage_sections','store_reviews'
  ];
begin
  foreach t in array v_tables loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I', t, t);
    execute format('create trigger trg_%s_updated_at before update on public.%I for each row execute function public.store_set_updated_at()', t, t);
  end loop;
end $$;

create or replace function public.store_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.store_profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

grant execute on function public.store_is_admin() to anon, authenticated, service_role;

-- Perfil automatico para novos usuarios do Auth (nao interfere no sistema existente)
create or replace function public.store_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.store_profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), ''),
    nullif(trim(new.raw_user_meta_data->>'phone'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists store_on_auth_user_created on auth.users;
create trigger store_on_auth_user_created
  after insert on auth.users
  for each row execute function public.store_handle_new_user();

-- Impede que o proprio usuario altere o proprio papel (role) via API
create or replace function public.store_prevent_role_change()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role
     and current_user not in ('postgres', 'supabase_admin', 'service_role')
     and coalesce(auth.jwt()->>'role', '') <> 'service_role' then
    raise exception 'ROLE_CHANGE_NOT_ALLOWED';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_store_profiles_prevent_role_change on public.store_profiles;
create trigger trg_store_profiles_prevent_role_change
  before update on public.store_profiles
  for each row execute function public.store_prevent_role_change();

-- ------------------------------------------------------------
-- Estoque: products.stock_quantity e sempre a soma das variantes ativas
-- ------------------------------------------------------------
create or replace function public.store_sync_product_stock()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_product_id uuid;
begin
  if tg_op = 'DELETE' then
    v_product_id := old.product_id;
  else
    v_product_id := new.product_id;
  end if;

  update public.store_products p
     set stock_quantity = coalesce((
           select sum(v.stock_quantity)::int
             from public.store_product_variants v
            where v.product_id = v_product_id and v.is_active
         ), 0),
         updated_at = now()
   where p.id = v_product_id;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_store_variants_sync_stock on public.store_product_variants;
create trigger trg_store_variants_sync_stock
  after insert or update of stock_quantity, is_active, product_id or delete
  on public.store_product_variants
  for each row execute function public.store_sync_product_stock();

-- Tambem sincroniza quando uma variante e removida em cascata (produto)
update public.store_products p
   set stock_quantity = coalesce((
         select sum(v.stock_quantity)::int from public.store_product_variants v
          where v.product_id = p.id and v.is_active
       ), 0)
 where stock_quantity is distinct from coalesce((
         select sum(v.stock_quantity)::int from public.store_product_variants v
          where v.product_id = p.id and v.is_active
       ), 0);

-- ------------------------------------------------------------
-- Avaliacoes: nota media somente de avaliacoes aprovadas e reais
-- ------------------------------------------------------------
create or replace function public.store_recompute_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_product_id uuid;
begin
  if tg_op = 'DELETE' then
    v_product_id := old.product_id;
  else
    v_product_id := new.product_id;
  end if;

  update public.store_products p
     set rating_avg = coalesce((select round(avg(r.rating)::numeric, 2) from public.store_reviews r where r.product_id = v_product_id and r.is_approved), 0),
         rating_count = (select count(*)::int from public.store_reviews r where r.product_id = v_product_id and r.is_approved)
   where p.id = v_product_id;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_store_reviews_rating on public.store_reviews;
create trigger trg_store_reviews_rating
  after insert or update of is_approved, rating, product_id or delete
  on public.store_reviews
  for each row execute function public.store_recompute_product_rating();

-- ============================================================
-- RPC: criacao de pedido (servidor confiavel / service_role)
-- Valida estoque, precos, promocoes, cupom e frete no banco.
-- ============================================================
create or replace function public.store_create_order(
  p_checkout_token uuid,
  p_items jsonb,
  p_customer jsonb,
  p_address jsonb,
  p_shipping_method_id uuid,
  p_shipping_zone_id uuid default null,
  p_coupon_code text default null,
  p_notes text default null,
  p_user_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_existing public.store_orders%rowtype;
  v_settings public.store_settings%rowtype;
  v_item jsonb;
  v_variant_id uuid;
  v_qty integer;
  v_variant public.store_product_variants%rowtype;
  v_product public.store_products%rowtype;
  v_base_price numeric(12,2);
  v_unit_price numeric(12,2);
  v_promo numeric(5,2);
  v_item_total numeric(12,2);
  v_items jsonb := '[]'::jsonb;
  v_subtotal numeric(12,2) := 0;
  v_image text;
  v_seen uuid[] := array[]::uuid[];
  v_coupon public.store_coupons%rowtype;
  v_code text;
  v_discount numeric(12,2) := 0;
  v_free_shipping_coupon boolean := false;
  v_email text;
  v_name text;
  v_phone text;
  v_cpf text;
  v_consent boolean;
  v_customer_id uuid;
  v_user_id uuid;
  v_method public.store_shipping_methods%rowtype;
  v_zone public.store_shipping_zones%rowtype;
  v_shipping numeric(12,2) := 0;
  v_threshold numeric(12,2);
  v_estimate text;
  v_address jsonb := null;
  v_cep text;
  v_city text;
  v_state text;
  v_total numeric(12,2);
  v_order public.store_orders%rowtype;
  v_item_rec record;
  v_prior integer;
  v_money text;
begin
  if p_checkout_token is null then
    raise exception 'CHECKOUT_TOKEN_REQUIRED';
  end if;

  select * into v_existing from public.store_orders where checkout_token = p_checkout_token;
  if found then
    return jsonb_build_object(
      'id', v_existing.id, 'order_number', v_existing.order_number, 'access_token', v_existing.access_token,
      'total', v_existing.total, 'status', v_existing.status, 'existing', true
    );
  end if;

  select * into v_settings from public.store_settings where id = 1;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;
  if jsonb_array_length(p_items) > 50 then
    raise exception 'TOO_MANY_ITEMS';
  end if;

  -- Dados do cliente
  v_email := lower(trim(coalesce(p_customer->>'email', '')));
  v_name := trim(coalesce(p_customer->>'name', ''));
  v_phone := nullif(regexp_replace(coalesce(p_customer->>'phone', ''), '[^0-9]', '', 'g'), '');
  v_cpf := nullif(regexp_replace(coalesce(p_customer->>'cpf', ''), '[^0-9]', '', 'g'), '');
  v_consent := coalesce((p_customer->>'marketing_consent')::boolean, false);
  v_user_id := coalesce(p_user_id, auth.uid());

  if length(v_name) < 2 then raise exception 'INVALID_NAME'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'INVALID_EMAIL'; end if;
  if v_cpf is not null and length(v_cpf) <> 11 then raise exception 'INVALID_CPF'; end if;

  -- Cliente (cadastro ou visitante)
  v_customer_id := null;
  if v_user_id is not null then
    select id into v_customer_id from public.store_customers where user_id = v_user_id order by created_at asc limit 1;
  end if;
  if v_customer_id is null then
    select id into v_customer_id from public.store_customers where lower(email) = v_email limit 1;
  end if;

  if v_customer_id is null then
    insert into public.store_customers (user_id, full_name, email, phone, cpf, marketing_consent)
    values (v_user_id, v_name, v_email, v_phone, v_cpf, v_consent)
    returning id into v_customer_id;
  else
    update public.store_customers
       set full_name = v_name,
           phone = coalesce(v_phone, phone),
           cpf = coalesce(v_cpf, cpf),
           user_id = coalesce(user_id, v_user_id),
           marketing_consent = marketing_consent or v_consent,
           updated_at = now()
     where id = v_customer_id;
  end if;

  -- Itens: trava variantes, valida disponibilidade e calcula preco vigente
  for v_item in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_item) <> 'object' or coalesce(v_item->>'variant_id', '') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
      raise exception 'INVALID_ITEM';
    end if;
    v_variant_id := (v_item->>'variant_id')::uuid;
    begin
      v_qty := (v_item->>'quantity')::integer;
    exception when others then
      raise exception 'INVALID_QUANTITY';
    end;
    if v_qty is null or v_qty < 1 or v_qty > 99 then raise exception 'INVALID_QUANTITY'; end if;
    if v_variant_id = any(v_seen) then raise exception 'DUPLICATE_ITEM'; end if;
    v_seen := array_append(v_seen, v_variant_id);

    select * into v_variant from public.store_product_variants where id = v_variant_id for update;
    if not found then raise exception 'ITEM_UNAVAILABLE'; end if;
    select * into v_product from public.store_products where id = v_variant.product_id;
    if not found or not v_product.is_active or not v_variant.is_active then
      raise exception 'ITEM_UNAVAILABLE';
    end if;
    if v_variant.stock_quantity < v_qty then
      raise exception 'INSUFFICIENT_STOCK:%', v_product.name;
    end if;

    v_base_price := coalesce(v_variant.price_override, v_product.price);
    select max(pr.discount_percent) into v_promo
      from public.store_promotions pr
     where pr.is_active
       and (pr.starts_at is null or pr.starts_at <= now())
       and (pr.ends_at is null or pr.ends_at > now())
       and (pr.category_id is null or pr.category_id = v_product.category_id);
    v_unit_price := v_base_price;
    if v_promo is not null and v_promo > 0 then
      v_unit_price := round(v_base_price * (1 - v_promo / 100.0), 2);
    end if;
    v_item_total := round(v_unit_price * v_qty, 2);

    select url into v_image
      from public.store_product_images
     where product_id = v_product.id
     order by is_primary desc, position asc, created_at asc
     limit 1;

    v_items := v_items || jsonb_build_array(jsonb_build_object(
      'product_id', v_product.id,
      'variant_id', v_variant.id,
      'product_name', v_product.name,
      'variant_name', case when v_variant.option_type = 'Opção' then v_variant.option_value
                           else v_variant.option_type || ': ' || v_variant.option_value end,
      'unit_price', v_unit_price,
      'quantity', v_qty,
      'total_price', v_item_total,
      'image_url', v_image
    ));
    v_subtotal := v_subtotal + v_item_total;
  end loop;

  -- Cupom
  v_code := nullif(upper(trim(coalesce(p_coupon_code, ''))), '');
  if v_code is not null then
    select * into v_coupon from public.store_coupons where upper(code) = v_code for update;
    if not found or not v_coupon.is_active then raise exception 'COUPON_INVALID'; end if;
    if v_coupon.starts_at is not null and v_coupon.starts_at > now() then raise exception 'COUPON_NOT_STARTED'; end if;
    if v_coupon.expires_at is not null and v_coupon.expires_at < now() then raise exception 'COUPON_EXPIRED'; end if;
    if v_coupon.usage_limit is not null and v_coupon.used_count >= v_coupon.usage_limit then raise exception 'COUPON_LIMIT'; end if;
    if v_subtotal < v_coupon.min_subtotal then raise exception 'COUPON_MIN_SUBTOTAL'; end if;
    if v_coupon.customer_id is not null and v_coupon.customer_id <> v_customer_id then raise exception 'COUPON_INVALID'; end if;
    if v_coupon.first_purchase_only then
      select count(*) into v_prior from public.store_orders where lower(customer_email) = v_email and payment_status = 'paid';
      if v_prior > 0 then raise exception 'COUPON_FIRST_PURCHASE'; end if;
    end if;
    if v_coupon.usage_limit_per_customer is not null then
      select count(*) into v_prior from public.store_orders
       where lower(customer_email) = v_email and upper(coalesce(coupon_code, '')) = v_code and status <> 'canceled';
      if v_prior >= v_coupon.usage_limit_per_customer then raise exception 'COUPON_LIMIT'; end if;
    end if;

    if v_coupon.discount_type = 'percent' then
      v_discount := round(v_subtotal * v_coupon.discount_value / 100.0, 2);
      if v_coupon.max_discount is not null then v_discount := least(v_discount, v_coupon.max_discount); end if;
    elsif v_coupon.discount_type = 'fixed' then
      v_discount := least(v_coupon.discount_value, v_subtotal);
    else
      v_free_shipping_coupon := true;
    end if;
    v_discount := least(v_discount, v_subtotal);
  end if;

  -- Entrega
  select * into v_method from public.store_shipping_methods where id = p_shipping_method_id and is_active;
  if not found then raise exception 'SHIPPING_UNAVAILABLE'; end if;

  if v_method.kind = 'pickup' then
    v_shipping := 0;
    v_estimate := 'Retirada';
    v_address := null;
  else
    if p_address is null or jsonb_typeof(p_address) <> 'object' then raise exception 'ADDRESS_REQUIRED'; end if;
    v_cep := regexp_replace(coalesce(p_address->>'cep', ''), '[^0-9]', '', 'g');
    v_city := trim(coalesce(p_address->>'city', ''));
    v_state := upper(trim(coalesce(p_address->>'state', '')));
    if length(v_cep) <> 8
       or trim(coalesce(p_address->>'street', '')) = ''
       or trim(coalesce(p_address->>'number', '')) = ''
       or trim(coalesce(p_address->>'neighborhood', '')) = ''
       or v_city = '' or length(v_state) <> 2 then
      raise exception 'ADDRESS_REQUIRED';
    end if;

    if v_method.kind = 'local' then
      if v_method.city is not null and lower(trim(v_method.city)) <> lower(v_city) then raise exception 'SHIPPING_UNAVAILABLE'; end if;
      if v_method.state is not null and upper(trim(v_method.state)) <> v_state then raise exception 'SHIPPING_UNAVAILABLE'; end if;
      v_shipping := v_method.base_price;
      v_estimate := case when v_method.min_days = v_method.max_days
                          then v_method.min_days || ' dia(s) útil(eis)'
                          else v_method.min_days || ' a ' || v_method.max_days || ' dias úteis' end;
    else
      select * into v_zone from public.store_shipping_zones z
       where z.id = p_shipping_zone_id and z.method_id = v_method.id and z.is_active
         and v_cep between z.cep_from and z.cep_to;
      if not found then raise exception 'SHIPPING_UNAVAILABLE'; end if;
      v_shipping := v_zone.price;
      v_estimate := case when v_zone.min_days = v_zone.max_days
                          then v_zone.min_days || ' dia(s) útil(eis)'
                          else v_zone.min_days || ' a ' || v_zone.max_days || ' dias úteis' end;
    end if;

    v_threshold := coalesce(v_method.free_above, v_settings.free_shipping_threshold, 0);
    if v_threshold > 0 and v_subtotal >= v_threshold then v_shipping := 0; end if;
    if v_free_shipping_coupon then v_shipping := 0; end if;

    v_address := jsonb_build_object(
      'recipient_name', coalesce(nullif(trim(coalesce(p_address->>'recipient_name', '')), ''), v_name),
      'phone', coalesce(nullif(regexp_replace(coalesce(p_address->>'phone', ''), '[^0-9]', '', 'g'), ''), v_phone),
      'cep', v_cep,
      'street', trim(p_address->>'street'),
      'number', trim(p_address->>'number'),
      'complement', nullif(trim(coalesce(p_address->>'complement', '')), ''),
      'neighborhood', trim(p_address->>'neighborhood'),
      'city', v_city,
      'state', v_state
    );
  end if;

  v_total := round(v_subtotal - v_discount + v_shipping, 2);
  if v_total < 1 then raise exception 'MIN_ORDER_TOTAL'; end if;

  insert into public.store_orders (
    checkout_token, customer_id, user_id, status, payment_status,
    subtotal, discount_total, shipping_total, total,
    coupon_code, coupon_id, shipping_method_id, shipping_method_name, shipping_zone_id,
    shipping_estimate, shipping_address,
    customer_name, customer_email, customer_phone, customer_cpf, notes
  ) values (
    p_checkout_token, v_customer_id, v_user_id, 'pending', 'pending',
    v_subtotal, v_discount, v_shipping, v_total,
    v_code, v_coupon.id, v_method.id, v_method.name, v_zone.id,
    v_estimate, v_address,
    v_name, v_email, v_phone, v_cpf, nullif(trim(coalesce(p_notes, '')), '')
  ) returning * into v_order;

  for v_item_rec in
    select * from jsonb_to_recordset(v_items) as x(
      product_id uuid, variant_id uuid, product_name text, variant_name text,
      unit_price numeric, quantity integer, total_price numeric, image_url text
    )
  loop
    insert into public.store_order_items (order_id, product_id, variant_id, product_name, variant_name, unit_price, quantity, total_price, image_url)
    values (v_order.id, v_item_rec.product_id, v_item_rec.variant_id, v_item_rec.product_name, v_item_rec.variant_name, v_item_rec.unit_price, v_item_rec.quantity, v_item_rec.total_price, v_item_rec.image_url);

    update public.store_product_variants
       set stock_quantity = stock_quantity - v_item_rec.quantity
     where id = v_item_rec.variant_id;

    insert into public.store_inventory_movements (product_id, variant_id, order_id, delta, reason, note)
    values (v_item_rec.product_id, v_item_rec.variant_id, v_order.id, -v_item_rec.quantity, 'order', 'Pedido #' || v_order.order_number);
  end loop;

  if v_coupon.id is not null then
    update public.store_coupons set used_count = used_count + 1 where id = v_coupon.id;
  end if;

  v_money := replace(to_char(v_total, 'FM999999990.00'), '.', ',');
  insert into public.store_notifications (customer_id, order_id, channel, template, recipient, subject, body, metadata)
  values (
    v_customer_id, v_order.id, 'email', 'order_created', v_email,
    'Recebemos seu pedido #' || v_order.order_number || ' | ' || v_settings.store_name,
    'Oi, ' || split_part(v_name, ' ', 1) || '!' || E'\n\n' ||
    'Seu pedido #' || v_order.order_number || ' foi registrado e aguarda a confirmação do pagamento.' || E'\n' ||
    'Total: R$ ' || v_money || E'\n\n' ||
    'Assim que o pagamento for confirmado, avisaremos por aqui. Se precisar de ajuda, fale com a gente pelo WhatsApp.' || E'\n\n' ||
    'Equipe ' || v_settings.store_name,
    jsonb_build_object('order_number', v_order.order_number)
  );

  return jsonb_build_object(
    'id', v_order.id, 'order_number', v_order.order_number, 'access_token', v_order.access_token,
    'total', v_order.total, 'subtotal', v_order.subtotal, 'discount_total', v_order.discount_total,
    'shipping_total', v_order.shipping_total, 'status', v_order.status, 'existing', false
  );
end;
$$;

revoke all on function public.store_create_order(uuid, jsonb, jsonb, jsonb, uuid, uuid, text, text, uuid) from public, anon, authenticated;
grant execute on function public.store_create_order(uuid, jsonb, jsonb, jsonb, uuid, uuid, text, text, uuid) to service_role;

-- ============================================================
-- RPC: confirmacao de pagamento (chamada apos payment_check oficial)
-- Idempotente: nunca confirma duas vezes o mesmo pedido.
-- ============================================================
create or replace function public.store_confirm_order_payment(
  p_order_nsu text,
  p_provider text,
  p_transaction_nsu text,
  p_invoice_slug text,
  p_paid_amount numeric,
  p_amount numeric,
  p_installments integer,
  p_capture_method text,
  p_receipt_url text,
  p_raw jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.store_orders%rowtype;
  v_payment public.store_payments%rowtype;
  v_settings public.store_settings%rowtype;
  v_items_total integer;
  v_points integer := 0;
  v_money text;
begin
  if p_order_nsu is null or p_order_nsu !~ '^[0-9]+$' then
    return jsonb_build_object('status', 'order_not_found');
  end if;

  select * into v_order from public.store_orders where order_number = p_order_nsu::bigint for update;
  if not found then
    return jsonb_build_object('status', 'order_not_found');
  end if;

  if v_order.payment_status = 'paid' then
    return jsonb_build_object('status', 'already_paid', 'order_number', v_order.order_number);
  end if;

  if v_order.status in ('canceled', 'refunded') then
    insert into public.store_audit_logs (action, entity, entity_id, details)
    values ('payment_received_for_canceled_order', 'order', v_order.id::text, coalesce(p_raw, '{}'::jsonb));
    insert into public.store_notifications (order_id, channel, template, recipient, subject, body, metadata)
    select v_order.id, 'email', 'admin_payment_review',
           coalesce(nullif(s.email, ''), nullif(s.phone, ''), 'admin'),
           'ATENCAO: pagamento recebido para pedido cancelado #' || v_order.order_number,
           'O pedido #' || v_order.order_number || ' estava cancelado quando um pagamento foi identificado na InfinitePay. Verifique e, se necessario, faca o estorno pelo App/Conta Web da InfinitePay.',
           jsonb_build_object('order_number', v_order.order_number, 'raw', coalesce(p_raw, '{}'::jsonb))
      from public.store_settings s where s.id = 1;
    return jsonb_build_object('status', 'canceled_order', 'order_number', v_order.order_number);
  end if;

  -- Registro de pagamento (atualiza o link criado anteriormente ou cria um novo registro)
  select * into v_payment from public.store_payments
   where order_id = v_order.id and provider = p_provider
     and (transaction_nsu = p_transaction_nsu or transaction_nsu is null)
   order by created_at desc limit 1
   for update;

  if not found then
    select * into v_payment from public.store_payments
     where order_id = v_order.id and provider = p_provider
     order by created_at desc limit 1
     for update;
  end if;

  if found then
    update public.store_payments
       set status = 'paid',
           transaction_nsu = coalesce(p_transaction_nsu, transaction_nsu),
           invoice_slug = coalesce(p_invoice_slug, invoice_slug),
           paid_amount = p_paid_amount,
           amount = coalesce(p_amount, amount),
           installments = p_installments,
           capture_method = p_capture_method,
           receipt_url = p_receipt_url,
           raw = p_raw,
           paid_at = now()
     where id = v_payment.id;
  else
    insert into public.store_payments (
      order_id, provider, status, amount, paid_amount, installments, capture_method,
      transaction_nsu, invoice_slug, order_nsu, receipt_url, raw, paid_at
    ) values (
      v_order.id, p_provider, 'paid', coalesce(p_amount, v_order.total), p_paid_amount, p_installments, p_capture_method,
      p_transaction_nsu, p_invoice_slug, p_order_nsu, p_receipt_url, p_raw, now()
    );
  end if;

  update public.store_orders
     set status = 'paid', payment_status = 'paid', paid_at = now()
   where id = v_order.id;

  update public.store_products p
     set sales_count = p.sales_count + x.qty
    from (
      select oi.product_id, sum(oi.quantity)::int as qty
        from public.store_order_items oi
       where oi.order_id = v_order.id and oi.product_id is not null
       group by oi.product_id
    ) x
   where p.id = x.product_id;

  select * into v_settings from public.store_settings where id = 1;

  -- Programa de fidelidade (pontos reais sobre o total pago)
  if v_settings.loyalty_enabled and v_settings.loyalty_points_per_real > 0 and v_order.customer_id is not null then
    v_points := floor(v_order.total * v_settings.loyalty_points_per_real)::int;
    if v_points > 0 then
      update public.store_customers
         set loyalty_points = loyalty_points + v_points
       where id = v_order.customer_id;
      insert into public.store_loyalty_transactions (customer_id, order_id, points, kind, note)
      values (v_order.customer_id, v_order.id, v_points, 'earn', 'Pedido #' || v_order.order_number);
    end if;
  end if;

  v_money := replace(to_char(coalesce(p_paid_amount, v_order.total), 'FM999999990.00'), '.', ',');

  insert into public.store_notifications (customer_id, order_id, channel, template, recipient, subject, body, metadata)
  values (
    v_order.customer_id, v_order.id, 'email', 'payment_confirmed', v_order.customer_email,
    'Pagamento confirmado | Pedido #' || v_order.order_number,
    'Oi, ' || split_part(v_order.customer_name, ' ', 1) || '!' || E'\n\n' ||
    'Recebemos a confirmacao do pagamento do seu pedido #' || v_order.order_number || ' no valor de R$ ' || v_money || '.' || E'\n' ||
    'Agora vamos preparar tudo com cuidado e discricao. Voce recebera uma nova mensagem quando o pedido for enviado.' || E'\n\n' ||
    'Obrigado pela confianca!' || E'\n' || 'Equipe ' || v_settings.store_name,
    jsonb_build_object('order_number', v_order.order_number, 'paid_amount', p_paid_amount)
  );

  insert into public.store_notifications (order_id, channel, template, recipient, subject, body, metadata)
  values (
    v_order.id, 'email', 'admin_new_paid_order',
    coalesce(nullif(v_settings.email, ''), 'admin@loja.local'),
    'Novo pedido pago #' || v_order.order_number,
    'Pedido #' || v_order.order_number || ' de ' || v_order.customer_name || ' foi pago. Total: R$ ' || v_money || '. Acesse o painel administrativo para separar e enviar.',
    jsonb_build_object('order_number', v_order.order_number)
  );

  insert into public.store_audit_logs (action, entity, entity_id, details)
  values ('payment_confirmed', 'order', v_order.id::text, jsonb_build_object('provider', p_provider, 'transaction_nsu', p_transaction_nsu, 'paid_amount', p_paid_amount, 'status', 'paid'));

  return jsonb_build_object(
    'status', 'confirmed', 'order_number', v_order.order_number,
    'paid_amount', coalesce(p_paid_amount, v_order.total), 'loyalty_points', v_points
  );
end;
$$;

revoke all on function public.store_confirm_order_payment(text, text, text, text, numeric, numeric, integer, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.store_confirm_order_payment(text, text, text, text, numeric, numeric, integer, text, text, jsonb) to service_role;

-- ============================================================
-- RPC: cancelamento de pedido (admin) com devolucao de estoque
-- ============================================================
create or replace function public.store_cancel_order(
  p_order_id uuid,
  p_reason text default null,
  p_refunded boolean default false,
  p_actor uuid default null,
  p_actor_email text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.store_orders%rowtype;
  v_item record;
  v_was_paid boolean;
  v_settings public.store_settings%rowtype;
begin
  select * into v_order from public.store_orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.status = 'canceled' then
    return jsonb_build_object('status', 'already_canceled', 'order_number', v_order.order_number);
  end if;
  if v_order.status in ('shipped', 'delivered') then
    raise exception 'CANNOT_CANCEL_SHIPPED';
  end if;

  v_was_paid := v_order.payment_status = 'paid';
  if v_was_paid and not p_refunded then
    raise exception 'REFUND_REQUIRED';
  end if;

  for v_item in
    select variant_id, product_id, quantity from public.store_order_items where order_id = v_order.id
  loop
    if v_item.variant_id is not null then
      update public.store_product_variants
         set stock_quantity = stock_quantity + v_item.quantity
       where id = v_item.variant_id;
    end if;
    if v_item.product_id is not null then
      insert into public.store_inventory_movements (product_id, variant_id, order_id, delta, reason, note, created_by)
      values (v_item.product_id, v_item.variant_id, v_order.id, v_item.quantity, 'cancellation', 'Cancelamento do pedido #' || v_order.order_number, p_actor);
      if v_was_paid then
        update public.store_products
           set sales_count = greatest(0, sales_count - v_item.quantity)
         where id = v_item.product_id;
      end if;
    end if;
  end loop;

  if v_order.coupon_id is not null then
    update public.store_coupons set used_count = greatest(0, used_count - 1) where id = v_order.coupon_id;
  end if;

  update public.store_orders
     set status = case when v_was_paid then 'refunded' else 'canceled' end,
         payment_status = case when v_was_paid then 'refunded' else 'canceled' end,
         canceled_at = now()
   where id = v_order.id;

  update public.store_payments
     set status = case when status = 'paid' then 'refunded' else 'canceled' end
   where order_id = v_order.id and status in ('pending', 'failed', 'paid');

  select * into v_settings from public.store_settings where id = 1;

  insert into public.store_notifications (customer_id, order_id, channel, template, recipient, subject, body, metadata)
  values (
    v_order.customer_id, v_order.id, 'email', 'order_canceled', v_order.customer_email,
    'Pedido #' || v_order.order_number || ' cancelado',
    'Oi, ' || split_part(v_order.customer_name, ' ', 1) || '!' || E'\n\n' ||
    'Seu pedido #' || v_order.order_number || ' foi cancelado.' ||
    case when v_was_paid then E'\nO estorno foi registrado e seguira as regras do meio de pagamento utilizado.' else '' end ||
    E'\n\nSe tiver qualquer duvida, fale com a gente pelo WhatsApp.' || E'\n\nEquipe ' || v_settings.store_name,
    jsonb_build_object('order_number', v_order.order_number, 'reason', p_reason)
  );

  insert into public.store_audit_logs (actor_id, actor_email, action, entity, entity_id, details)
  values (p_actor, p_actor_email, 'order_canceled', 'order', v_order.id::text,
          jsonb_build_object('order_number', v_order.order_number, 'reason', p_reason, 'refunded', v_was_paid, 'refund_registered', p_refunded));

  return jsonb_build_object('status', case when v_was_paid then 'refunded' else 'canceled' end, 'order_number', v_order.order_number);
end;
$$;

revoke all on function public.store_cancel_order(uuid, text, boolean, uuid, text) from public, anon, authenticated;
grant execute on function public.store_cancel_order(uuid, text, boolean, uuid, text) to service_role;

-- ============================================================
-- RPC: resgate de pontos de fidelidade -> cupom pessoal
-- ============================================================
create or replace function public.store_redeem_loyalty_points()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_customer public.store_customers%rowtype;
  v_settings public.store_settings%rowtype;
  v_points integer;
  v_value numeric(12,2);
  v_code text;
  v_coupon public.store_coupons%rowtype;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into v_settings from public.store_settings where id = 1;
  if not v_settings.loyalty_enabled or v_settings.loyalty_point_value_cents <= 0 then
    raise exception 'LOYALTY_DISABLED';
  end if;
  select * into v_customer from public.store_customers where user_id = v_uid order by created_at asc limit 1 for update;
  if not found then raise exception 'CUSTOMER_NOT_FOUND'; end if;
  v_points := v_customer.loyalty_points;
  if v_points < 1 then raise exception 'INSUFFICIENT_POINTS'; end if;
  v_value := round(v_points * v_settings.loyalty_point_value_cents / 100.0, 2);
  if v_value < 1 then raise exception 'INSUFFICIENT_POINTS'; end if;

  v_code := 'FID-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.store_coupons (
    code, description, discount_type, discount_value, min_subtotal, usage_limit, usage_limit_per_customer,
    is_active, expires_at, customer_id
  ) values (
    v_code, 'Resgate de fidelidade (' || v_points || ' pontos)', 'fixed', v_value, v_value, 1, 1,
    true, now() + interval '90 days', v_customer.id
  ) returning * into v_coupon;

  update public.store_customers set loyalty_points = 0 where id = v_customer.id;
  insert into public.store_loyalty_transactions (customer_id, points, kind, note)
  values (v_customer.id, -v_points, 'redeem', 'Cupom ' || v_code);

  return jsonb_build_object('code', v_code, 'value', v_value, 'points', v_points, 'expires_at', v_coupon.expires_at);
end;
$$;

revoke all on function public.store_redeem_loyalty_points() from public, anon;
grant execute on function public.store_redeem_loyalty_points() to authenticated, service_role;

-- ============================================================
-- RPC: metricas reais do dashboard administrativo
-- ============================================================
create or replace function public.store_dashboard_metrics()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_today date := (now() at time zone 'America/Bahia')::date;
  v_month_start date := date_trunc('month', now() at time zone 'America/Bahia')::date;
  v_low_stock_threshold integer := coalesce((select low_stock_threshold from public.store_settings where id = 1), 3);
  v_result jsonb;
begin
  select jsonb_build_object(
    'sales_today', (
      select jsonb_build_object('count', count(*), 'revenue', coalesce(sum(total), 0))
        from public.store_orders
       where payment_status = 'paid' and (paid_at at time zone 'America/Bahia')::date = v_today
    ),
    'sales_month', (
      select jsonb_build_object('count', count(*), 'revenue', coalesce(sum(total), 0))
        from public.store_orders
       where payment_status = 'paid' and (paid_at at time zone 'America/Bahia')::date >= v_month_start
    ),
    'revenue_total', (select coalesce(sum(total), 0) from public.store_orders where payment_status = 'paid'),
    'pending_orders', (select count(*) from public.store_orders where status = 'pending'),
    'paid_orders', (select count(*) from public.store_orders where status = 'paid'),
    'processing_orders', (select count(*) from public.store_orders where status = 'processing'),
    'shipped_orders', (select count(*) from public.store_orders where status = 'shipped'),
    'delivered_orders', (select count(*) from public.store_orders where status = 'delivered'),
    'canceled_orders', (select count(*) from public.store_orders where status in ('canceled', 'refunded')),
    'average_ticket', (select coalesce(round(avg(total), 2), 0) from public.store_orders where payment_status = 'paid'),
    'customers_count', (select count(*) from public.store_customers),
    'products_count', (select count(*) from public.store_products),
    'low_stock_count', (select count(*) from public.store_products where is_active and stock_quantity <= v_low_stock_threshold),
    'abandoned_carts_count', (
      select count(*) from public.store_carts
       where status in ('active', 'abandoned') and contact_email is not null
         and marketing_consent and last_activity_at < now() - interval '6 hours'
    ),
    'low_stock', coalesce((
      select jsonb_agg(to_jsonb(x)) from (
        select id, name, slug, stock_quantity from public.store_products
         where is_active and stock_quantity <= v_low_stock_threshold
         order by stock_quantity asc, name asc limit 8
      ) x
    ), '[]'::jsonb),
    'top_products', coalesce((
      select jsonb_agg(to_jsonb(x)) from (
        select oi.product_name, sum(oi.quantity)::int as quantity, sum(oi.total_price) as revenue
          from public.store_order_items oi
          join public.store_orders o on o.id = oi.order_id
         where o.payment_status = 'paid'
         group by oi.product_name
         order by quantity desc, revenue desc
         limit 6
      ) x
    ), '[]'::jsonb),
    'recent_orders', coalesce((
      select jsonb_agg(to_jsonb(x)) from (
        select id, order_number, customer_name, total, status, payment_status, created_at
          from public.store_orders order by created_at desc limit 6
      ) x
    ), '[]'::jsonb),
    'daily', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.day) from (
        select d::date as day, coalesce(sum(o.total), 0) as revenue, count(o.id)::int as orders
          from generate_series(v_today - interval '6 days', v_today, interval '1 day') d
          left join public.store_orders o
            on (o.paid_at at time zone 'America/Bahia')::date = d::date and o.payment_status = 'paid'
         group by d
      ) x
    ), '[]'::jsonb)
  ) into v_result;
  return v_result;
end;
$$;

revoke all on function public.store_dashboard_metrics() from public, anon, authenticated;
grant execute on function public.store_dashboard_metrics() to service_role;
