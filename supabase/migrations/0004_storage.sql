-- ============================================================
-- PROJETO CORTEX - 0004 - Storage de imagens de produtos
-- Bucket proprio (store-products) para nao interferir nos buckets existentes.
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-products', 'store-products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "store_products_images_public_read" on storage.objects;
create policy "store_products_images_public_read" on storage.objects
  for select using (bucket_id = 'store-products');

drop policy if exists "store_products_images_admin_insert" on storage.objects;
create policy "store_products_images_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'store-products' and public.store_is_admin());

drop policy if exists "store_products_images_admin_update" on storage.objects;
create policy "store_products_images_admin_update" on storage.objects
  for update to authenticated using (bucket_id = 'store-products' and public.store_is_admin())
  with check (bucket_id = 'store-products' and public.store_is_admin());

drop policy if exists "store_products_images_admin_delete" on storage.objects;
create policy "store_products_images_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'store-products' and public.store_is_admin());
