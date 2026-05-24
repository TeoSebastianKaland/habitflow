create type public.routine_type as enum ('morning', 'night');

alter table public.habits
add column if not exists parent_habit_id uuid null references public.habits(id) on delete cascade,
add column if not exists routine_type public.routine_type null,
add column if not exists position integer not null default 0;

create index if not exists habits_parent_habit_id_position_idx
  on public.habits (parent_habit_id, position);

alter table public.habits
add constraint habits_routine_parent_valid
check (
  (parent_habit_id is null)
  or (routine_type is null)
);

alter table public.habits
add constraint habits_parent_not_self
check (parent_habit_id is null or parent_habit_id <> id);

alter table public.habits
add constraint habits_position_non_negative
check (position >= 0);

create unique index if not exists habits_parent_habit_id_position_unique
  on public.habits (parent_habit_id, position)
  where parent_habit_id is not null;
