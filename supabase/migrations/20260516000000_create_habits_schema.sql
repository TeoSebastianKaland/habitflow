create extension if not exists "pgcrypto";

create type public.habit_frequency as enum ('daily', 'weekly');

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 80),
  description text check (description is null or char_length(description) <= 240),
  color text,
  icon text,
  frequency public.habit_frequency not null default 'daily',
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index habits_user_id_created_at_idx on public.habits (user_id, created_at desc);
create index habits_user_id_archived_idx on public.habits (user_id, archived);
create index habit_completions_habit_id_completed_at_idx
  on public.habit_completions (habit_id, completed_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger habits_set_updated_at
before update on public.habits
for each row
execute function public.set_updated_at();

alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;

create policy "Users can view their habits"
on public.habits
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can create their habits"
on public.habits
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their habits"
on public.habits
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their habits"
on public.habits
for delete
to authenticated
using (auth.uid() = user_id);

create policy "Users can view completions for their habits"
on public.habit_completions
for select
to authenticated
using (
  exists (
    select 1
    from public.habits
    where habits.id = habit_completions.habit_id
      and habits.user_id = auth.uid()
  )
);

create policy "Users can create completions for their habits"
on public.habit_completions
for insert
to authenticated
with check (
  exists (
    select 1
    from public.habits
    where habits.id = habit_completions.habit_id
      and habits.user_id = auth.uid()
  )
);

create policy "Users can delete completions for their habits"
on public.habit_completions
for delete
to authenticated
using (
  exists (
    select 1
    from public.habits
    where habits.id = habit_completions.habit_id
      and habits.user_id = auth.uid()
  )
);
