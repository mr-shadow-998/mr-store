-- MR Store v1.4: prevent out-of-stock supplier items from going public.
create or replace function public.admin_approve_supplier_import(p_queue_id uuid)
returns uuid language plpgsql set search_path to 'public'
as $function$
declare q public.supplier_import_queue%rowtype; new_product_id uuid;
begin
  if not public.is_current_user_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  select * into q from public.supplier_import_queue
  where id = p_queue_id and approval_status = 'pending' for update;
  if not found then raise exception 'Pending supplier item not found'; end if;
  if q.stock_status = 'out_of_stock' then
    raise exception 'Out-of-stock supplier item cannot be published. Reject it or confirm stock first.';
  end if;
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
revoke all on function public.admin_approve_supplier_import(uuid) from public, anon;
grant execute on function public.admin_approve_supplier_import(uuid) to authenticated;
drop policy if exists "public products" on public.products;
create policy "public products" on public.products
  for select to anon using (active = true and approval_status = 'approved' and stock_status <> 'out_of_stock');
drop index if exists public.products_public_listing_idx;
create index products_public_listing_idx on public.products (created_at desc)
  where active = true and approval_status = 'approved' and stock_status <> 'out_of_stock';
