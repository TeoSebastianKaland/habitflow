-- Progression / XP layer persistence.
--
-- XP and level remain *derived* from habit_completions (count × 10) on the
-- client. The only state worth persisting is what cannot be re-derived:
--   1. the highest level we have already celebrated (so a level-up animation
--      fires exactly once, and a later un-complete can never "un-level" the
--      user), and
--   2. which milestone rewards the user has explicitly collected.
--
-- Written idempotently so it is safe to paste into the SQL editor or re-run.

-- 1. Per-user progression state (one row per user).
create table if not exists public.progression_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  -- Monotonic high-water mark; only ever moves up. Drives once-only level-ups.
  last_seen_level integer not null default 1 check (last_seen_level >= 1),
  -- Currently equipped cosmetic reward (null = default look). Future-proofing.
  equipped_cosmetic text,
  updated_at timestamptz not null default now()
);

-- 2. Collected milestone rewards (one row per claimed milestone level).
create table if not exists public.reward_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  -- The milestone level whose reward was collected.
  level integer not null check (level >= 1),
  claimed_at timestamptz not null default now(),
  unique (user_id, level)
);

create index if not exists reward_claims_user_id_idx
  on public.reward_claims (user_id);

drop trigger if exists progression_state_set_updated_at
  on public.progression_state;
create trigger progression_state_set_updated_at
before update on public.progression_state
for each row
execute function public.set_updated_at();

alter table public.progression_state enable row level security;
alter table public.reward_claims enable row level security;

drop policy if exists "Users can view their progression state"
  on public.progression_state;
create policy "Users can view their progression state"
on public.progression_state
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can create their progression state"
  on public.progression_state;
create policy "Users can create their progression state"
on public.progression_state
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their progression state"
  on public.progression_state;
create policy "Users can update their progression state"
on public.progression_state
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can view their reward claims"
  on public.reward_claims;
create policy "Users can view their reward claims"
on public.reward_claims
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can create their reward claims"
  on public.reward_claims;
create policy "Users can create their reward claims"
on public.reward_claims
for insert
to authenticated
with check (auth.uid() = user_id);

-- Ensure PostgREST picks up the new tables immediately.
notify pgrst, 'reload schema';
