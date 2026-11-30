create table if not exists public.ai_rate_limits (
  bucket text not null check (bucket in ('minute','day')),
  ip_hash text not null,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (bucket, ip_hash)
);
alter table public.ai_rate_limits enable row level security;
revoke all on public.ai_rate_limits from public, anon, authenticated;
grant all on public.ai_rate_limits to service_role;
create or replace function public.consume_ai_rate_limit(p_bucket text,p_ip_hash text,p_window_seconds integer,p_limit integer)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_count integer; v_now timestamptz := clock_timestamp();
begin
 if p_bucket not in ('minute','day') or p_window_seconds<1 or p_window_seconds>86400 or p_limit<1 or length(p_ip_hash)<>64 then raise exception 'Invalid rate-limit arguments'; end if;
 insert into public.ai_rate_limits(bucket,ip_hash,window_started_at,request_count,updated_at) values(p_bucket,p_ip_hash,v_now,1,v_now)
 on conflict(bucket,ip_hash) do update set
 request_count=case when public.ai_rate_limits.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then 1 else public.ai_rate_limits.request_count+1 end,
 window_started_at=case when public.ai_rate_limits.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then v_now else public.ai_rate_limits.window_started_at end,
 updated_at=v_now returning request_count into v_count;
 return v_count<=p_limit;
end; $$;
revoke all on function public.consume_ai_rate_limit(text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_ai_rate_limit(text,text,integer,integer) to service_role;
create index if not exists ai_rate_limits_updated_at_idx on public.ai_rate_limits(updated_at);