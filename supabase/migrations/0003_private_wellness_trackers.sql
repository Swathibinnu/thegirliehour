create table if not exists public.period_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_start date not null,
  period_end date,
  flow_level text check (flow_level is null or flow_level in ('light', 'moderate', 'heavy')),
  symptoms_notes text not null default '' check (char_length(symptoms_notes) <= 2000),
  created_at timestamptz not null default now(),
  check (period_end is null or period_end >= period_start)
);

create index if not exists period_logs_user_start_idx
  on public.period_logs(user_id, period_start desc);

create table if not exists public.daily_wellness_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  breakfast text not null default '' check (char_length(breakfast) <= 500),
  lunch text not null default '' check (char_length(lunch) <= 500),
  dinner text not null default '' check (char_length(dinner) <= 500),
  snacks text not null default '' check (char_length(snacks) <= 500),
  water_cups integer not null default 0 check (water_cups between 0 and 50),
  notes text not null default '' check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

create index if not exists daily_wellness_logs_user_date_idx
  on public.daily_wellness_logs(user_id, log_date desc);

alter table public.period_logs enable row level security;
alter table public.daily_wellness_logs enable row level security;

create policy "period_logs_manage_own" on public.period_logs
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "daily_wellness_logs_manage_own" on public.daily_wellness_logs
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

revoke all on public.period_logs, public.daily_wellness_logs from anon;
grant select, insert, update, delete on public.period_logs, public.daily_wellness_logs to authenticated;
