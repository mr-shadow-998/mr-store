-- MR Store public catalogue hardening and performance.
alter table public.store_settings alter column whatsapp set default '923156282150';
drop policy if exists "public products" on public.products;
create policy "public products" on public.products
  for select to anon using (active = true and approval_status = 'approved');
create index if not exists products_public_listing_idx
  on public.products (created_at desc)
  where active = true and approval_status = 'approved';
