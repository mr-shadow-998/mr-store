-- MR Store v1.3: admin supplier approval panel.
-- Applied to the connected Supabase project on 2026-11-30.
-- Public visitors may read only the active catalogue and public store settings.
revoke all on table public.admin_users from anon, public;
revoke all on table public.supplier_import_queue from anon, public;
revoke all on table public.products from anon, public;
revoke all on table public.store_settings from anon, public;
grant select on table public.products to anon;
grant select on table public.store_settings to anon;
grant select, insert, update, delete on table public.products to authenticated;
grant select, insert, update, delete on table public.supplier_import_queue to authenticated;
revoke all on table public.admin_users from authenticated;
grant select on table public.admin_users to authenticated;

create or replace function public.admin_approve_supplier_import(p_queue_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = public
as $function$
declare
  q public.supplier_import_queue%rowtype;
  new_product_id uuid;
begin
  if not public.is_current_user_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  select * into q from public.supplier_import_queue
  where id = p_queue_id and approval_status = 'pending'
  for update;
  if not found then raise exception 'Pending supplier item not found'; end if;
  insert into public.products (
    name, category, price, rating, review_count, description, image_url,
    active, supplier_name, supplier_sku, supplier_cost, markup_percent,
    approval_status, stock_status
  ) values (
    q.product_name, coalesce(nullif(q.category, ''), 'Accessories'),
    q.suggested_price, 5, 0, coalesce(q.description, ''), q.image_url,
    true, q.supplier_name, q.supplier_sku, q.supplier_cost, 40,
    'approved', q.stock_status
  ) returning id into new_product_id;
  update public.supplier_import_queue set approval_status = 'approved' where id = p_queue_id;
  return new_product_id;
end;
$function$;

revoke execute on function public.admin_approve_supplier_import(uuid) from public, anon;
grant execute on function public.admin_approve_supplier_import(uuid) to authenticated;
