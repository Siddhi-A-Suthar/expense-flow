-- Run this SQL in your Supabase Project -> SQL Editor

-- 1. Users table
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  avatar_color text default 'from-blue-600 to-purple-600',
  created_at timestamptz not null default now()
);

-- 2. Transactions table
create table if not exists public.transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.app_users(id) on delete cascade,
  title text not null,
  amount numeric not null check (amount > 0),
  type text not null check (type in ('income', 'expense')),
  category text not null,
  date text not null,
  description text default '',
  created_at timestamptz not null default now()
);

-- 3. Helpful index for fast per-user queries
create index if not exists idx_transactions_user_date
  on public.transactions (user_id, date desc);
