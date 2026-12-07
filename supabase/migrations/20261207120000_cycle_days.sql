-- Period days sent by the iPhone shortcut from Apple Health. Dates only: no flow, no symptoms.
-- Only the Edge Functions (secret key) read or write it.
create table public.cycle_days (
  day date primary key,
  received_at timestamptz not null default now()
);

alter table public.cycle_days enable row level security;

revoke all on public.cycle_days from anon, authenticated;
grant select, insert, update, delete on public.cycle_days to service_role;
