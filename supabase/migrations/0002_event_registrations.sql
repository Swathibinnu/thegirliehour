create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null,
  event_date date not null,
  full_name text not null,
  email text not null,
  amount integer not null check (amount > 0),
  currency text not null,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  registration_status text not null default 'pending'
    check (registration_status in ('pending', 'paid')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table public.event_registrations enable row level security;

-- Guest registrations are written and read only by trusted server-side code.
revoke all on public.event_registrations from anon, authenticated;
grant all on public.event_registrations to service_role;
