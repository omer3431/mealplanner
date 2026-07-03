-- Run this in the Supabase SQL editor AFTER schema.sql.
-- Adds: weight tracking + meal templates (save a set of foods, log them together).

-- Table: weight_logs
create table weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  weight numeric not null,
  log_date date not null default current_date,
  created_at timestamp with time zone default now()
);

alter table weight_logs enable row level security;

create policy "Users manage their own weight logs"
  on weight_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Table: meal_templates
-- A named group of foods a user wants to log together (e.g. "My usual breakfast").
create table meal_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  created_at timestamp with time zone default now()
);

alter table meal_templates enable row level security;

create policy "Users manage their own meal templates"
  on meal_templates for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Table: meal_template_items
-- Each row links a template to one food, with a serving size.
create table meal_template_items (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references meal_templates(id) on delete cascade not null,
  food_id uuid references foods(id) not null,
  servings numeric not null default 1
);

alter table meal_template_items enable row level security;

-- Access to template items is governed through the parent template's owner.
create policy "Users manage items of their own templates"
  on meal_template_items for all
  using (
    exists (
      select 1 from meal_templates
      where meal_templates.id = meal_template_items.template_id
      and meal_templates.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from meal_templates
      where meal_templates.id = meal_template_items.template_id
      and meal_templates.user_id = auth.uid()
    )
  );
