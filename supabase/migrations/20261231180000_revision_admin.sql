-- The admin page of the revision app: messages and gift stars sent, rewards, used tickets and devices.
-- The admin signs in with an account whose app_metadata says { "role": "admin" }. Only the server can
-- write app_metadata, so an account created by someone else has no access to anything here.
create function public.is_admin() returns boolean
language sql stable
set search_path = ''
as $$ select coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin', false) $$;

create table public.revision_messages (
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('star', 'text')),
  title text not null check (char_length(title) between 1 and 80),
  body text not null default '' check (char_length(body) <= 300),
  sent_at timestamptz not null default now(),
  seen_at timestamptz
);

-- Without a name, a reward stays a surprise.
create table public.revision_rewards (
  stars integer primary key check (stars between 1 and 500),
  name text check (char_length(name) between 1 and 80),
  photo text check (char_length(photo) <= 200)
);

-- A device is only known by the hash of its token. It gets nothing until it is approved, and its
-- progress is only kept while she shares it.
create table public.revision_devices (
  token_hash text primary key,
  label text not null check (char_length(label) <= 60),
  approved boolean not null default false,
  shares boolean not null default false,
  progress jsonb,
  progress_at timestamptz,
  created_at timestamptz not null default now(),
  check (shares or progress is null)
);

alter table public.reward_uses add column given_at timestamptz;

insert into public.revision_messages (id, kind, title, body, sent_at)
values ('2026-12-31', 'star', 'Bonnes révisions !', 'Pour ta reprise.', '2026-12-31 16:15+01');
insert into public.revision_rewards (stars, name, photo)
values (1, 'Une tarte pistache framboise', 'rewards/tarte.webp'), (5, null, null);

do $$
declare
  name text;
begin
  foreach name in array array['revision_messages', 'revision_rewards', 'revision_devices', 'reward_uses', 'reward_alerts'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant select, insert, update, delete on public.%I to authenticated, service_role', name);
    execute format(
      'create policy "admin only" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      name
    );
  end loop;
end $$;

-- Photos of the rewards, under random names: only the address given with a reached reward leads to one.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('revision-rewards', 'revision-rewards', true, 2097152, array['image/png', 'image/jpeg']);

create policy "admin adds reward photos" on storage.objects
for insert to authenticated
with check (bucket_id = 'revision-rewards' and (select public.is_admin()));
