create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists community_posts_created_idx
  on public.community_posts(created_at desc);

alter table public.community_posts enable row level security;

create policy "community_posts_read_members" on public.community_posts
for select to authenticated
using (true);

create policy "community_posts_insert_own" on public.community_posts
for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "community_posts_delete_own_or_admin" on public.community_posts
for delete to authenticated
using (user_id = (select auth.uid()) or public.is_admin());

revoke all on public.community_posts from anon;
grant select, insert, delete on public.community_posts to authenticated;
