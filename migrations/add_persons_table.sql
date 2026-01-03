-- Add persons table for loan transactions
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

drop policy if exists "Users can delete own persons" on public.persons;
create policy "Users can delete own persons" on public.persons 
  for delete using (auth.uid() = user_id);
