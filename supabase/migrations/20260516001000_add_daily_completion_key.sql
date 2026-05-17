alter table public.habit_completions
add column if not exists completed_on date;

update public.habit_completions
set completed_on = (completed_at at time zone 'utc')::date
where completed_on is null;

alter table public.habit_completions
alter column completed_on set not null;

create unique index if not exists habit_completions_habit_id_completed_on_key
on public.habit_completions (habit_id, completed_on);

create index if not exists habit_completions_completed_on_idx
on public.habit_completions (completed_on);
