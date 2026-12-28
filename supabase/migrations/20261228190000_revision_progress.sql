-- Progress sent by the revision app (revisions-s5) when she taps "Envoyer ma progression".
-- Only the Edge Functions (secret key) read or write it.
create table public.revision_progress (
  id bigint generated always as identity primary key,
  received_at timestamptz not null default now(),
  progress jsonb not null
);

alter table public.revision_progress enable row level security;

revoke all on public.revision_progress from anon, authenticated;
grant select, insert, update, delete on public.revision_progress to service_role;
