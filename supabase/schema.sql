-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query)

-- Table: foods
-- Each row is a food item a user has created, with its nutrition per serving.
create table foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  calories numeric not null,
  protein numeric default 0,
  carbs numeric default 0,
  fat numeric default 0,
  created_at timestamp with time zone default now()
);

-- Table: logs
-- Each row is one instance of a food being logged on a specific date.
create table logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  food_id uuid references foods not null,
  log_date date not null default current_date,
  servings numeric not null default 1,
  meal_type text default 'meal', -- breakfast / lunch / dinner / snack
  created_at timestamp with time zone default now()
);

-- Table: goals
-- One row per user: their daily calorie target.
create table goals (
  user_id uuid references auth.users primary key,
  daily_calories numeric not null default 2000,
  updated_at timestamp with time zone default now()
);

-- Row Level Security: users can only see and edit their own data.
alter table foods enable row level security;
alter table logs enable row level security;
alter table goals enable row level security;

create policy "Users manage their own foods"
  on foods for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own logs"
  on logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own goals"
  on goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
