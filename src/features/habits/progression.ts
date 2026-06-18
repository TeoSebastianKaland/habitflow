import {
  addDays,
  addWeeks,
  getStartOfWeek,
  getTodayKey,
  getWeekKey,
  parseDateKey,
} from "@/lib/date"
import {
  getCompletedPeriods,
  getCreatedDateKey,
} from "@/features/habits/engine"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import { isRoutine } from "@/features/habits/routines"
import type { Habit, HabitCompletion } from "@/types/habit"

/*
  SPLIT TIME progression layer — the gamification model, derived entirely
  from the existing habits + habit_completions data. No schema, no new
  server writes. Stance: reward showing up, never punish absence.

  Core reframe: your all-time BEST is the permanent score; the current
  streak is the live challenger chasing it. A single missed day is
  absorbed by an earned freeze token, so an off-day never nukes the run.
*/

export const XP_PER_COMPLETION = 10
export const DAYS_PER_FREEZE = 7
export const STREAK_FREEZE_CAP = 2
export const STREAK_MILESTONES = [7, 30, 100, 365] as const

export type ProtectedStreak = {
  /** Live streak length (the challenger). */
  current: number
  /** All-time best, including the active run — this is the Record Line. */
  best: number
  /** Prior record to beat (best of completed runs, excludes active run). */
  recordToBeat: number
  /** True while the active run is setting a new all-time best. */
  isRecord: boolean
  /** current − best: 0 at/above the line, negative = days short of record. */
  deltaToRecord: number
  /** Scheduled today, not yet logged, run alive — chase signal (not a threat). */
  isAtRisk: boolean
  /** Freeze tokens banked (earned 1 per DAYS_PER_FREEZE, capped). */
  freezeTokens: number
}

export const emptyProtectedStreak: ProtectedStreak = {
  current: 0,
  best: 0,
  recordToBeat: 0,
  isRecord: false,
  deltaToRecord: 0,
  isAtRisk: false,
  freezeTokens: 0,
}

/** Ordered scheduled day-keys from creation through today (inclusive). */
function dailyPeriods(habit: Habit, createdKey: string, todayKey: string) {
  const periods: string[] = []
  for (
    let day = parseDateKey(createdKey);
    getTodayKey(day) <= todayKey;
    day = addDays(day, 1)
  ) {
    const key = getTodayKey(day)
    if (isHabitScheduledOn(habit, key)) periods.push(key)
  }
  return periods
}

/** Ordered week-keys (Monday start) from creation through the current week. */
function weeklyPeriods(createdKey: string, currentWeekKey: string) {
  const periods: string[] = []
  for (
    let week = getStartOfWeek(parseDateKey(createdKey));
    getWeekKey(week) <= currentWeekKey;
    week = addWeeks(week, 1)
  ) {
    periods.push(getWeekKey(week))
  }
  return periods
}

/**
 * Walk every scheduled *period* from habit creation to today — a day for daily
 * habits, an ISO week (Monday start) for weekly habits. Completed periods
 * extend the run and bank freeze tokens; an uncovered past miss either spends a
 * token (run survives) or ends the run. The current period, not yet done, is
 * "pending" — never a break.
 *
 * Daily and weekly habits share this single walk, so "current", "best", and the
 * freeze semantics mean exactly the same thing for both. There is no longer a
 * separate plain-streak engine, so "longest streak" can't diverge by frequency.
 * (DAYS_PER_FREEZE counts completed *periods*; for weekly habits that is weeks.)
 */
export function calculateProtectedStreak(
  habit: Habit,
  completions: HabitCompletion[],
  todayKey = getTodayKey(),
): ProtectedStreak {
  const createdKey = getCreatedDateKey(habit)
  if (createdKey > todayKey) return emptyProtectedStreak

  const isWeekly = habit.frequency === "weekly"
  const completedSet = getCompletedPeriods(habit, completions)
  const currentPeriod = isWeekly ? getWeekKey(parseDateKey(todayKey)) : todayKey
  const periods = isWeekly
    ? weeklyPeriods(createdKey, currentPeriod)
    : dailyPeriods(habit, createdKey, todayKey)

  let tokens = 0
  let consecutive = 0 // consecutive completed periods (token earning)
  let currentRun = 0
  let bestPastRun = 0 // best of completed (broken) runs, excludes the active one

  for (const key of periods) {
    if (completedSet.has(key)) {
      currentRun += 1
      consecutive += 1
      if (consecutive % DAYS_PER_FREEZE === 0) {
        tokens = Math.min(STREAK_FREEZE_CAP, tokens + 1)
      }
      continue
    }

    if (key === currentPeriod) continue // pending, not a break

    if (tokens > 0) {
      tokens -= 1 // freeze absorbs the miss; run survives, count holds
      consecutive = 0
    } else {
      bestPastRun = Math.max(bestPastRun, currentRun)
      currentRun = 0
      consecutive = 0
    }
  }

  const best = Math.max(bestPastRun, currentRun)
  // Weekly habits are "due" the whole current week; daily habits only on a
  // scheduled day.
  const dueNow = isWeekly || isHabitScheduledOn(habit, todayKey)
  return {
    current: currentRun,
    best,
    recordToBeat: bestPastRun,
    isRecord: currentRun > 0 && currentRun > bestPastRun,
    deltaToRecord: currentRun - best,
    isAtRisk: currentRun > 0 && dueNow && !completedSet.has(currentPeriod),
    freezeTokens: tokens,
  }
}

export type ProtectedStreakMap = Record<string, ProtectedStreak>

export function calculateProtectedStreaks(
  habits: Habit[],
  completions: HabitCompletion[],
  todayKey = getTodayKey(),
): ProtectedStreakMap {
  const byHabit = completions.reduce<Record<string, HabitCompletion[]>>(
    (groups, completion) => {
      ;(groups[completion.habitId] ??= []).push(completion)
      return groups
    },
    {},
  )

  return habits.reduce<ProtectedStreakMap>((map, habit) => {
    map[habit.id] = calculateProtectedStreak(
      habit,
      byHabit[habit.id] ?? [],
      todayKey,
    )
    return map
  }, {})
}

/** The largest milestone a streak has just reached exactly, else null. */
export function getStreakMilestone(streak: number): number | null {
  return STREAK_MILESTONES.includes(
    streak as (typeof STREAK_MILESTONES)[number],
  )
    ? streak
    : null
}

// ── XP & levels ────────────────────────────────────────────────────────────
// Level curve: level = floor(sqrt(xp / 50)), so reaching level L costs 50·L²
// cumulative XP. No demotion, no loss — XP only ever grows.

export type LevelProgress = {
  level: number
  xp: number
  intoLevel: number // xp earned inside the current level
  levelSpan: number // xp width of the current level
  ratio: number // 0..1 progress to next level
  xpToNext: number
}

/**
 * All-time completion count that should drive XP.
 *
 * Completing a routine writes an aggregate completion row for the parent *and*
 * one for every child item, so counting raw rows inflates a routine user's XP
 * several-fold. We exclude routine-parent rows and count only the habits a user
 * actually performs: standalone habits and individual routine items.
 */
export function countXpEligibleCompletions(
  habits: Habit[],
  completions: HabitCompletion[],
) {
  const routineParentIds = new Set(
    habits.filter(isRoutine).map((habit) => habit.id),
  )
  return completions.filter(
    (completion) => !routineParentIds.has(completion.habitId),
  ).length
}

export function xpFromCompletionCount(count: number) {
  return Math.max(0, count) * XP_PER_COMPLETION
}

export function levelFromXp(xp: number) {
  return Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 50)))
}

// Cumulative XP at which a level begins. Level 1 starts at 0; thereafter the
// curve is 50·L². The single source of truth for both the current level's
// floor and the next level's floor (the current level's ceiling).
function levelStartXp(level: number) {
  return level <= 1 ? 0 : 50 * level * level
}

export function getLevelProgress(xp: number): LevelProgress {
  const safeXp = Math.max(0, xp)
  const level = levelFromXp(safeXp)
  const start = levelStartXp(level)
  const end = levelStartXp(level + 1)
  const levelSpan = end - start
  const intoLevel = safeXp - start
  return {
    level,
    xp: safeXp,
    intoLevel,
    levelSpan,
    ratio: levelSpan > 0 ? Math.min(1, intoLevel / levelSpan) : 0,
    xpToNext: Math.max(0, end - safeXp),
  }
}

/**
 * Completions still owed to reach the next level — the unit users actually
 * feel ("3 more check-offs"), since each completion is worth XP_PER_COMPLETION.
 */
export function completionsToNextLevel(progress: LevelProgress) {
  return Math.ceil(progress.xpToNext / XP_PER_COMPLETION)
}
