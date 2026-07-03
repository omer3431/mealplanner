# Harvest — Meal Planner & Calorie Tracker

A simple SaaS app where users sign up, log foods they eat, and track
calories against a daily goal. Built with Next.js and Supabase.

## Features

- Email/password signup and login
- Add custom foods with calories, protein, carbs, and fat
- Log foods to specific meals (breakfast/lunch/dinner/snack) by date
- Dashboard with a "plate ring" showing calories consumed vs. daily goal
- Editable daily calorie goal
- 7-day calorie history chart
- All data scoped per-user with Supabase Row Level Security

## Tech stack

- **Next.js 14** (App Router) — frontend + backend in one project
- **Supabase** — Postgres database + authentication
- **Tailwind CSS** — styling

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free account.
2. Create a new project (pick any name/region, choose a database password).
3. Once it's ready, go to **Project Settings -> API**. Copy the
   **Project URL** and the **anon public key**.

### 3. Set up environment variables

Copy the example file:

```bash
cp .env.local.example .env.local
```

Open `.env.local` and paste in your Supabase URL and anon key.

### 4. Create the database tables

1. In your Supabase project, go to **SQL Editor -> New query**.
2. Open `supabase/schema.sql` from this project, copy all of it, paste it
   into the SQL editor, and click **Run**.

This creates three tables (`foods`, `logs`, `goals`) and sets up Row Level
Security so each user can only see their own data.

### 5. Run the app

```bash
npm run dev
```

Visit `http://localhost:3000`. Sign up for an account, and you're in.

## Deploying (optional, for your demo)

1. Push this project to a GitHub repo.
2. Go to [vercel.com](https://vercel.com), import the repo.
3. Add the same two environment variables (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in the Vercel project settings.
4. Deploy. Vercel gives you a live URL you can put in your slides/demo.

## Project structure

```
app/
  page.js            Landing page
  login/page.js       Login form
  signup/page.js      Signup form
  dashboard/page.js   Main dashboard (calorie ring, meals, weekly chart)
  log/page.js         Add foods + log them to today
components/
  Navbar.js            Shared nav bar
  PlateRing.js         The circular calorie progress visualization
lib/
  supabaseClient.js    Supabase connection setup
supabase/
  schema.sql           Database schema to run in Supabase
```

## Ideas for extending it (if you have extra time)

- Weekly/monthly reports with averages
- Weight tracking over time, graphed alongside calories
- Meal templates (save a set of foods as a "meal" to log all at once)
- Pull real nutrition data from a free API like Open Food Facts instead of
  manual entry
