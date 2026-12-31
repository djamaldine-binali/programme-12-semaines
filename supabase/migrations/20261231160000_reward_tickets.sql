-- The revision app (revisions-s5) sends a notification when a reward ticket is used.
-- Its page is public, so a phone that asks for them receives nothing until it is approved by hand:
--   update public.reward_alerts set approved = true where endpoint = '...';
create table public.reward_alerts (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.reward_uses (
  id bigint generated always as identity primary key,
  reward text not null,
  used_at timestamptz not null default now()
);

alter table public.reward_alerts enable row level security;
alter table public.reward_uses enable row level security;

revoke all on public.reward_alerts, public.reward_uses from anon, authenticated;
grant select, insert, update, delete on public.reward_alerts, public.reward_uses to service_role;
