
-- Create profiles table that mirrors auth.users
create table if not exists public.profiles (
  id uuid not null references auth.users on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz default now(),
  primary key (id)
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- Policies for profiles
drop policy if exists "Public profiles are viewable by everyone." on public.profiles;
create policy "Public profiles are viewable by everyone." on public.profiles for select using ( true );

drop policy if exists "Users can insert their own profile." on public.profiles;
create policy "Users can insert their own profile." on public.profiles for insert with check ( auth.uid() = id );

drop policy if exists "Users can update own profile." on public.profiles;
create policy "Users can update own profile." on public.profiles for update using ( auth.uid() = id );

-- Transaction Table Migration
create table if not exists public.transactions (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  emoji text,
  person text,
  category text not null,
  amount numeric not null,
  date date not null,
  type text check (type in ('expense', 'income', 'loan')) not null,
  created_at timestamptz default now()
);

-- Add user_id if it doesn't exist
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name = 'transactions' and column_name = 'user_id') then
    alter table public.transactions add column user_id uuid references public.profiles(id);
  end if;
end $$;

-- Enable RLS for transactions
alter table public.transactions enable row level security;

-- Policies for transactions
drop policy if exists "Users can view own transactions" on public.transactions;
create policy "Users can view own transactions" on public.transactions for select using ( auth.uid() = user_id );

drop policy if exists "Users can insert own transactions" on public.transactions;
create policy "Users can insert own transactions" on public.transactions for insert with check ( auth.uid() = user_id );

drop policy if exists "Users can update own transactions" on public.transactions;
create policy "Users can update own transactions" on public.transactions for update using ( auth.uid() = user_id );

drop policy if exists "Users can delete own transactions" on public.transactions;
create policy "Users can delete own transactions" on public.transactions for delete using ( auth.uid() = user_id );

-- Create goals table
create table if not exists public.goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  name text not null,
  emoji text,
  target_amount numeric not null,
  current_amount numeric default 0,
  color text,
  created_at timestamptz default now()
);

-- Enable RLS for goals
alter table public.goals enable row level security;

-- Policies for goals
drop policy if exists "Users can view own goals" on public.goals;
create policy "Users can view own goals" on public.goals for select using ( auth.uid() = user_id );

drop policy if exists "Users can insert own goals" on public.goals;
create policy "Users can insert own goals" on public.goals for insert with check ( auth.uid() = user_id );

drop policy if exists "Users can update own goals" on public.goals;
create policy "Users can update own goals" on public.goals for update using ( auth.uid() = user_id );

drop policy if exists "Users can delete own goals" on public.goals;
create policy "Users can delete own goals" on public.goals for delete using ( auth.uid() = user_id );

-- Create budgets table
create table if not exists public.budgets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  category text not null,
  "limit" numeric not null,
  period text not null,
  created_at timestamptz default now()
);

-- Enable RLS for budgets
alter table public.budgets enable row level security;

-- Policies for budgets
drop policy if exists "Users can view own budgets" on public.budgets;
create policy "Users can view own budgets" on public.budgets for select using ( auth.uid() = user_id );

drop policy if exists "Users can insert own budgets" on public.budgets;
create policy "Users can insert own budgets" on public.budgets for insert with check ( auth.uid() = user_id );

drop policy if exists "Users can update own budgets" on public.budgets;
create policy "Users can update own budgets" on public.budgets for update using ( auth.uid() = user_id );

drop policy if exists "Users can delete own budgets" on public.budgets;
create policy "Users can delete own budgets" on public.budgets for delete using ( auth.uid() = user_id );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $func$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$func$;

-- Trigger for new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create custom categories table
create table if not exists public.categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  name text not null,
  emoji text not null,
  color text not null,
  is_default boolean default false,
  created_at timestamptz default now()
);

-- Enable RLS for categories
alter table public.categories enable row level security;

-- Policies for categories
drop policy if exists "Users can view own categories" on public.categories;
create policy "Users can view own categories" on public.categories 
  for select using (auth.uid() = user_id or is_default = true);

drop policy if exists "Users can insert own categories" on public.categories;
create policy "Users can insert own categories" on public.categories 
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own categories" on public.categories;
create policy "Users can update own categories" on public.categories 
  for update using (auth.uid() = user_id);

drop policy if exists "Users can delete own categories" on public.categories;
create policy "Users can delete own categories" on public.categories 
  for delete using (auth.uid() = user_id and is_default = false);

-- Create persons table for loan transactions
create table if not exists public.persons (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  user_id uuid references public.profiles(id) not null,
  created_at timestamptz default now()
);

-- Enable RLS for persons
alter table public.persons enable row level security;

-- Policies for persons
drop policy if exists "Users can view own persons" on public.persons;
create policy "Users can view own persons" on public.persons 
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own persons" on public.persons;
create policy "Users can insert own persons" on public.persons 
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own persons" on public.persons;
create policy "Users can update own persons" on public.persons 
  for update using (auth.uid() = user_id);

drop policy if exists "Users can delete own persons" on public.persons;
create policy "Users can delete own persons" on public.persons 
  for delete using (auth.uid() = user_id);

-- =============================================================================
-- Phase 1: Network + Chat + Shared Loan tables
-- See: supabase/migrations/001_network_chat_loan_tables.sql
-- Tables: person_connections, connection_invites, loan_requests,
--         loan_repayment_requests, loan_events, notifications,
--         chat_threads, chat_messages, chat_thread_reads
-- =============================================================================
