create extension if not exists pgcrypto;

-- Profiles are created by the auth.users trigger. A user cannot choose their own role.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  city text,
  date_of_birth date,
  avatar_url text,
  role text not null default 'member' check (role in ('member','expert','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_adult_only check (
    date_of_birth is null or date_of_birth <= (current_date - interval '18 years')::date
  )
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  category text not null,
  cover_image_url text,
  venue text,
  event_date timestamptz not null,
  price numeric(10,2) not null default 0 check (price >= 0),
  currency text not null default 'INR',
  capacity integer not null check (capacity > 0),
  status text not null default 'draft' check (status in ('draft','published','cancelled','completed')),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  attendee_count integer not null default 1 check (attendee_count between 1 and 10),
  booking_status text not null default 'pending' check (booking_status in ('pending','confirmed','cancelled','waitlisted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, event_id)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  amount numeric(10,2) not null check (amount >= 0),
  currency text not null default 'INR',
  provider text not null default 'razorpay',
  provider_order_id text unique,
  provider_payment_id text unique,
  payment_status text not null default 'pending' check (payment_status in ('pending','successful','failed','refunded')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.experts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  qualifications text not null,
  speciality text not null,
  bio text,
  photo_url text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.wellness_sessions (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references public.experts(id) on delete restrict,
  title text not null,
  description text,
  session_date timestamptz not null,
  format text not null default 'online' check (format in ('online','in_person')),
  venue_or_link text,
  price numeric(10,2) not null default 0 check (price >= 0),
  capacity integer check (capacity is null or capacity > 0),
  status text not null default 'draft' check (status in ('draft','published','cancelled','completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.session_bookings (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.wellness_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  booking_status text not null default 'pending' check (booking_status in ('pending','confirmed','cancelled','waitlisted')),
  created_at timestamptz not null default now(),
  unique (session_id, user_id)
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null,
  excerpt text,
  content text not null,
  author_id uuid references public.profiles(id) on delete set null,
  reviewed_by_expert_id uuid references public.experts(id) on delete set null,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  title text not null,
  story_content text not null,
  anonymous boolean not null default false,
  consent_to_publish boolean not null default false,
  moderation_status text not null default 'pending' check (moderation_status in ('pending','approved','rejected','removed')),
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  subscription_status text not null default 'active' check (subscription_status in ('active','unsubscribed')),
  consented_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  status text not null default 'new' check (status in ('new','in_progress','resolved')),
  created_at timestamptz not null default now()
);

create index if not exists events_status_date_idx on public.events(status, event_date);
create index if not exists bookings_user_idx on public.bookings(user_id, created_at desc);
create index if not exists bookings_event_idx on public.bookings(event_id, booking_status);
create index if not exists articles_published_idx on public.articles(published, published_at desc);
create index if not exists stories_moderation_idx on public.stories(moderation_status, created_at desc);
create index if not exists sessions_status_date_idx on public.wellness_sessions(status, session_date);

-- Safe profile creation: role is always member; DOB must satisfy 18+.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  dob date;
begin
  if (new.raw_user_meta_data ->> 'date_of_birth') is not null then
    dob := (new.raw_user_meta_data ->> 'date_of_birth')::date;
    if dob > (current_date - interval '18 years')::date then
      raise exception 'The Girlie Hour is currently for members aged 18 and above.';
    end if;
  else
    raise exception 'Date of birth is required.';
  end if;

  insert into public.profiles (id, full_name, email, date_of_birth, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    dob,
    'member'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

-- Enable RLS everywhere.
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.experts enable row level security;
alter table public.wellness_sessions enable row level security;
alter table public.session_bookings enable row level security;
alter table public.articles enable row level security;
alter table public.stories enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- Profiles: member can see/update only their own profile; admin can manage all.
create policy "profiles_select_own_or_admin" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

create policy "profiles_update_own_or_admin" on public.profiles
for update to authenticated
using (id = (select auth.uid()) or public.is_admin())
with check (
  (id = (select auth.uid()) and role = 'member')
  or public.is_admin()
);

-- Public can read published events; admins manage all events.
create policy "events_read_published" on public.events
for select to anon, authenticated
using (status = 'published' or public.is_admin());

create policy "events_admin_insert" on public.events
for insert to authenticated
with check (public.is_admin());

create policy "events_admin_update" on public.events
for update to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "events_admin_delete" on public.events
for delete to authenticated using (public.is_admin());

-- Bookings: users see and create their own. Capacity and payment confirmation
-- must be enforced by a trusted server-side booking endpoint in production.
create policy "bookings_read_own_or_admin" on public.bookings
for select to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

create policy "bookings_insert_own_pending" on public.bookings
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and booking_status = 'pending'
);

create policy "bookings_update_own_cancel_or_admin" on public.bookings
for update to authenticated
using (user_id = (select auth.uid()) or public.is_admin())
with check (
  public.is_admin()
  or (user_id = (select auth.uid()) and booking_status = 'cancelled')
);

-- Payments are private; client cannot create or alter payment state.
create policy "payments_read_booking_owner_or_admin" on public.payments
for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.bookings b
    where b.id = payments.booking_id and b.user_id = (select auth.uid())
  )
);

-- Experts: public can see verified experts; admin manages.
create policy "experts_read_verified" on public.experts
for select to anon, authenticated
using (verification_status = 'verified' or public.is_admin());

create policy "experts_admin_manage" on public.experts
for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Wellness sessions: public can read published sessions; admin manages.
create policy "sessions_read_published" on public.wellness_sessions
for select to anon, authenticated
using (status = 'published' or public.is_admin());

create policy "sessions_admin_manage" on public.wellness_sessions
for all to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "session_bookings_read_own_or_admin" on public.session_bookings
for select to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

create policy "session_bookings_insert_own" on public.session_bookings
for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "session_bookings_admin_update" on public.session_bookings
for update to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Public only sees published articles.
create policy "articles_read_published" on public.articles
for select to anon, authenticated
using (published = true or public.is_admin());

create policy "articles_admin_manage" on public.articles
for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Stories: author can submit/read own; public sees approved and consented stories.
create policy "stories_read_own_or_admin" on public.stories
for select to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

-- Public-safe projection deliberately omits user_id and other private fields.
create or replace view public.published_stories
with (security_invoker = true) as
select id, title, story_content, anonymous, created_at
from public.stories
where moderation_status = 'approved' and consent_to_publish = true;

grant select on public.published_stories to anon, authenticated;

create policy "stories_insert_own" on public.stories
for insert to authenticated
with check (user_id = (select auth.uid()) and moderation_status = 'pending');

create policy "stories_update_admin_or_own_pending" on public.stories
for update to authenticated
using ((user_id = (select auth.uid()) and moderation_status = 'pending') or public.is_admin())
with check (public.is_admin() or (user_id = (select auth.uid()) and moderation_status = 'pending'));

-- Newsletter: public can subscribe; admin can view/manage.
create policy "newsletter_public_subscribe" on public.newsletter_subscribers
for insert to anon, authenticated
with check (subscription_status = 'active');

create policy "newsletter_admin_manage" on public.newsletter_subscribers
for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Contact form: public can submit; admin can read/manage.
create policy "contact_public_submit" on public.contact_messages
for insert to anon, authenticated
with check (status = 'new');

create policy "contact_admin_manage" on public.contact_messages
for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Grants: RLS remains the authorization boundary.
grant usage on schema public to anon, authenticated;
grant select on public.events, public.experts, public.wellness_sessions, public.articles to anon, authenticated;
grant select on public.published_stories to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.bookings to authenticated;
grant select on public.payments to authenticated;
grant select, insert, update on public.session_bookings to authenticated;
grant insert on public.newsletter_subscribers, public.contact_messages to anon, authenticated;
