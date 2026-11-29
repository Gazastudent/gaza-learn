-- غزة تتعلم — Phase 3 schema (run in the Supabase SQL editor)
-- Real accounts use Supabase Auth (auth.users). These tables extend it.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  level text not null check (level in ('توجيهي', 'جامعة')),
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  completed boolean not null default false,
  score integer,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.subscription_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null,
  method text not null,
  reference text,
  receipt_path text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.subscription_requests enable row level security;

-- Users read/write only their own rows.
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own progress" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "insert own request" on public.subscription_requests
  for insert with check (auth.uid() = user_id);

create policy "read own request" on public.subscription_requests
  for select using (auth.uid() = user_id);

-- Admin (project owner) can read and update every subscription request.
-- Set the owner email in Supabase: Authentication -> the owner's user.
create policy "admin read requests" on public.subscription_requests
  for select using ((auth.jwt() ->> 'email') = 'Sondosawesam@gmail.com');

create policy "admin update requests" on public.subscription_requests
  for update using ((auth.jwt() ->> 'email') = 'Sondosawesam@gmail.com');

-- Receipt images bucket: run in SQL editor too.
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
on conflict (id) do nothing;

create policy "upload own receipt" on storage.objects
  for insert with check (bucket_id = 'receipts' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "read own receipt" on storage.objects
  for select using (bucket_id = 'receipts' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "admin read receipts" on storage.objects
  for select using (bucket_id = 'receipts' and (auth.jwt() ->> 'email') = 'Sondosawesam@gmail.com');
