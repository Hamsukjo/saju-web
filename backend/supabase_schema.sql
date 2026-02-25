-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Users table (Extends Supabase Auth users)
create table public.users (
  id uuid references auth.users not null primary key,
  email text,
  display_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Members table (Saju targets)
create table public.members (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  gender text not null, -- 'male' or 'female'
  birth_date date not null,
  birth_time time, -- null if unknown
  calendar_type text not null, -- 'solar', 'lunar', 'lunar_leap'
  relation text, -- 'me', 'family', 'friend' etc.
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Reports table (Saju results)
create table public.reports (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  title text not null,
  report_type text not null, -- 'saju', 'goonghap', 'fortune', etc.
  content jsonb not null, -- The actual analysis result
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Wallet/Credits table
create table public.wallet (
  user_id uuid references public.users(id) primary key,
  credits integer default 0 not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Trigger for updated_at on members
create or replace function update_modified_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language 'plpgsql';

create trigger update_members_modtime
before update on public.members
for each row execute procedure update_modified_column();

create trigger update_wallet_modtime
before update on public.wallet
for each row execute procedure update_modified_column();

-- Function to automatically create a user profile after Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, display_name, avatar_url)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url'
  );
  -- Initialize empty wallet
  insert into public.wallet (user_id, credits) values (new.id, 0);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call handle_new_user()
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Row Level Security (RLS) Policies
alter table public.users enable row level security;
alter table public.members enable row level security;
alter table public.reports enable row level security;
alter table public.wallet enable row level security;

-- Policies
create policy "Users can view their own profile."
  on public.users for select
  using ( auth.uid() = id );

create policy "Users can update their own profile."
  on public.users for update
  using ( auth.uid() = id );

create policy "Users can manage their own members."
  on public.members for all
  using ( auth.uid() = user_id );

create policy "Users can manage their own reports."
  on public.reports for all
  using ( auth.uid() = user_id );

create policy "Users can view their own wallet."
  on public.wallet for select
  using ( auth.uid() = user_id );
