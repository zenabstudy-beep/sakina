create table if not exists public.sakina_push (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  sub jsonb not null, tz text not null, sent jsonb not null default '{}'
);
alter table public.sakina_push enable row level security;
create policy "own subs" on public.sakina_push for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.sakina_push to authenticated, service_role;
grant select on public.sakina_data to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('sakina-push', '* * * * *', $$
  select net.http_post(
    url := 'https://swuqldvvgzadvlnorqei.supabase.co/functions/v1/sakina-push',
    headers := '{"Content-Type":"application/json","x-cron-secret":"9295f36d990c9d9d2d67906d8e01f486635a1cb88f6c3440"}'::jsonb,
    body := '{}'::jsonb);
$$);
