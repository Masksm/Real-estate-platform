create table if not exists public.customer_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_preferences_object check (jsonb_typeof(preferences) = 'object')
);
alter table public.customer_preferences enable row level security;
drop policy if exists "Customers can read own preferences" on public.customer_preferences;
create policy "Customers can read own preferences" on public.customer_preferences for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Customers can insert own preferences" on public.customer_preferences;
create policy "Customers can insert own preferences" on public.customer_preferences for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Customers can update own preferences" on public.customer_preferences;
create policy "Customers can update own preferences" on public.customer_preferences for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists customer_preferences_updated_at_idx on public.customer_preferences(updated_at desc);
