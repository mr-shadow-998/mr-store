-- MR Store v1.5: supplier-neutral import default.
-- Applied to the connected Supabase project on 2026-12-01.
alter table public.supplier_import_queue
  alter column supplier_name set default 'Other supplier';
