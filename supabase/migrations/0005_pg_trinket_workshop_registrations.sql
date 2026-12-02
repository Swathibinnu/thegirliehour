create table if not exists public.pg_workshop_registrations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  whatsapp_number text not null check (char_length(whatsapp_number) between 10 and 20),
  workshop_date date not null check (workshop_date = '2026-12-06'),
  amount integer not null default 399 check (amount in (349, 399)),
  currency text not null default 'INR' check (currency = 'INR'),
  payment_screenshot_path text not null,
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'confirmed', 'rejected')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);

alter table public.pg_workshop_registrations enable row level security;
revoke all on public.pg_workshop_registrations from anon, authenticated;
grant all on public.pg_workshop_registrations to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pg-workshop-payment-proofs',
  'pg-workshop-payment-proofs',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
