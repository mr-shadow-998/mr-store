-- MR Store v1.1 safe upgrade for an existing Supabase project.
-- Run once in Supabase SQL Editor. This preserves existing products/users.
alter table public.store_settings
  add column if not exists support_email text not null default 'lurob1000@gmail.com';
update public.store_settings
set whatsapp='923156282150', support_email='lurob1000@gmail.com'
where id=1;

-- Supplier/import fields support the approval-first supplier workflow.
alter table public.products
  add column if not exists supplier_name text,
  add column if not exists supplier_sku text,
  add column if not exists supplier_cost numeric(12,2) check (supplier_cost is null or supplier_cost >= 0),
  add column if not exists markup_percent numeric(5,2) not null default 40 check (markup_percent >= 0),
  add column if not exists approval_status text not null default 'approved' check (approval_status in ('pending','approved','rejected')),
  add column if not exists stock_status text not null default 'unknown' check (stock_status in ('in_stock','out_of_stock','unknown'));

create table if not exists public.supplier_import_queue (
  id uuid primary key default gen_random_uuid(),
  supplier_name text not null default 'Other supplier',
  supplier_sku text,
  product_name text not null,
  category text,
  supplier_cost numeric(12,2) not null check (supplier_cost >= 0),
  suggested_price numeric(12,2) generated always as (round(supplier_cost * 1.40, 2)) stored,
  description text default '',
  image_url text,
  stock_status text not null default 'unknown' check (stock_status in ('in_stock','out_of_stock','unknown')),
  approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
  source_payload jsonb,
  created_at timestamptz not null default now()
);
alter table public.supplier_import_queue enable row level security;
drop policy if exists "admin manages supplier import queue" on public.supplier_import_queue;
create policy "admin manages supplier import queue" on public.supplier_import_queue
  for all to authenticated using (public.is_current_user_admin())
  with check (public.is_current_user_admin());
