-- Optional daily reminder time for a habit. NULL means no reminder; a time
-- (e.g. 08:30) means a daily local notification is scheduled on-device at that
-- wall-clock time. Stored without a timezone because it is a local-time of day,
-- not an instant. Additive and non-destructive, matching the schedule_days add.
alter table public.habits
add column if not exists reminder_time time without time zone null;
