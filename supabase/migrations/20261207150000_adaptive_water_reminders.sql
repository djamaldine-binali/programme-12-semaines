-- What the phone sends after each change to the day's water (water-status function), overwritten every time.
alter table public.push_subscriptions
  add column water_day date,
  add column water_ml integer,
  add column water_goal_ml integer,
  add column last_drink_at timestamptz;

-- send-reminders now times each reminder from the water of the day and notes when it sent the last one.
-- The fixed hours are no longer written, but stay readable so that the previous functions keep working
-- whichever of the migration and the deployment comes first.
alter table public.push_subscriptions
  add column last_reminder_at timestamptz,
  alter column hours drop not null;

select cron.alter_job(
  job_id := (select jobid from cron.job where jobname = 'water-reminders'),
  schedule := '*/15 * * * *'
);
