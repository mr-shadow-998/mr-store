-- MR Store v1.2 security hardening (applied to production on 2026-11-30).
drop policy if exists "public products" on public.products;
create policy "public products" on public.products
  for select to anon using (active = true);

drop policy if exists "public settings" on public.store_settings;
create policy "public settings" on public.store_settings
  for select to anon using (true);

drop policy if exists "admin own row" on public.admin_users;
create policy "admin own row" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

revoke execute on function public.is_current_user_admin() from public, anon;
grant execute on function public.is_current_user_admin() to authenticated;
grant select on public.admin_users to authenticated;
alter function public.is_current_user_admin() security invoker;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

create index if not exists ratings_product_id_idx on public.ratings(product_id);
