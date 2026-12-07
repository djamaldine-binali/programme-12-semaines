-- What the phone sends after each change to the day's water (water-status function), overwritten every time.
alter table public.push_subscriptions
  add column water_day date,
  add column water_ml integer,
  add column water_goal_ml integer,
  add column last_drink_at timestamptz;
