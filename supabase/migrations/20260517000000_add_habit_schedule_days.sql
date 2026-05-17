alter table public.habits
add column if not exists schedule_days integer[] null;

alter table public.habits
add constraint habits_schedule_days_valid
check (
  schedule_days is null
  or (
    array_length(schedule_days, 1) between 1 and 7
    and schedule_days <@ array[0, 1, 2, 3, 4, 5, 6]
  )
);
