-- Hitungin database schema reference.
-- Keep this file in sync with the Supabase project schema.

create table profiles (
  id uuid references auth.users(id) on delete cascade primary key,

  full_name text,
  username text unique,
  avatar_url text,

  monthly_income integer default 0,
  saving_target integer default 0,

  onboarding_completed boolean default false,

  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

create table budgets (
  id uuid default gen_random_uuid() primary key,

  user_id uuid references auth.users(id) on delete cascade not null,

  title text default 'Budget Bulanan',

  total_money integer not null,
  saving_target integer default 0,

  start_date date not null,
  end_date date not null,

  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

create table budget_expenses (
  id uuid default gen_random_uuid() primary key,

  budget_id uuid references budgets(id) on delete cascade not null,

  name text not null,
  amount integer not null,

  created_at timestamp with time zone default timezone('utc'::text, now())
);

create table transactions (
  id uuid default gen_random_uuid() primary key,

  budget_id uuid references budgets(id) on delete cascade not null,

  title text not null,
  category text,

  amount integer not null,

  transaction_date date default now(),

  notes text,

  created_at timestamp with time zone default timezone('utc'::text, now())
);

create table categories (
  id uuid default gen_random_uuid() primary key,

  user_id uuid references auth.users(id) on delete cascade not null,

  name text not null,
  icon text,

  created_at timestamp with time zone default timezone('utc'::text, now())
);
