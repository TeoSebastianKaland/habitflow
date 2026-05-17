import {
  addDays,
  addWeeks,
  getStartOfWeek,
  getTodayKey,
  getWeekKey,
  parseDateKey,
} from "@/features/habits/date"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { HabitStreakMap } from "@/features/habits/streaks"
import type { Habit, HabitCompletion } from "@/types/habit"

export type CompletionSummary = {
  label: string
  completed: number
  expected: number
  percentage: number
}

export type HabitConsistency = {
  habit: Habit
  completed: number
  expected: number
  percentage: number
}

export type StreakOverview = {
  activeStreaks: number
  bestCurrent: number
  bestLongest: number
  currentTotal: number
}

function clampPercentage(completed: number, expected: number) {
  if (expected === 0) return 0

  return Math.min(100, Math.round((completed / expected) * 100))
}

function getCreatedDateKey(habit: Habit) {
  return getTodayKey(new Date(habit.createdAt))
}

function isHabitAvailable(habit: Habit, dateKey: string) {
  return getCreatedDateKey(habit) <= dateKey
}

function getCompletionPeriods(
  habit: Habit,
  completions: HabitCompletion[],
  startKey: string,
  endKey: string,
) {
  const periods = new Set<string>()

  for (const completion of completions) {
    if (completion.habitId !== habit.id) continue
    if (completion.completedOn < startKey || completion.completedOn > endKey) {
      continue
    }

    periods.add(
      habit.frequency === "weekly"
        ? getWeekKey(parseDateKey(completion.completedOn))
        : completion.completedOn,
    )
  }

  return periods
}

function getExpectedPeriods(habit: Habit, startKey: string, endKey: string) {
  const periods = new Set<string>()
  const createdKey = getCreatedDateKey(habit)
  const effectiveStartKey = createdKey > startKey ? createdKey : startKey

  if (effectiveStartKey > endKey) return periods

  if (habit.frequency === "daily") {
    for (
      let day = parseDateKey(effectiveStartKey);
      getTodayKey(day) <= endKey;
      day = addDays(day, 1)
    ) {
      const dayKey = getTodayKey(day)

      if (isHabitScheduledOn(habit, dayKey)) {
        periods.add(dayKey)
      }
    }

    return periods
  }

  const rangeStart = getStartOfWeek(parseDateKey(effectiveStartKey))
  const rangeEnd = getStartOfWeek(parseDateKey(endKey))

  for (
    let week = rangeStart;
    getTodayKey(week) <= getTodayKey(rangeEnd);
    week = addWeeks(week, 1)
  ) {
    periods.add(getTodayKey(week))
  }

  return periods
}

export function getDateRange(dayCount: number, todayKey = getTodayKey()) {
  const today = parseDateKey(todayKey)
  const start = addDays(today, -(dayCount - 1))

  return {
    startKey: getTodayKey(start),
    endKey: todayKey,
  }
}

export function buildCompletionSummary(
  label: string,
  habits: Habit[],
  completions: HabitCompletion[],
  dayCount: number,
  todayKey = getTodayKey(),
): CompletionSummary {
  const { startKey, endKey } = getDateRange(dayCount, todayKey)
  const visibleHabits = habits.filter((habit) => !habit.archived)
  let completed = 0
  let expected = 0

  for (const habit of visibleHabits) {
    const expectedPeriods = getExpectedPeriods(habit, startKey, endKey)
    const completedPeriods = getCompletionPeriods(
      habit,
      completions,
      startKey,
      endKey,
    )

    expected += expectedPeriods.size
    completed += Array.from(completedPeriods).filter((period) =>
      expectedPeriods.has(period),
    ).length
  }

  return {
    label,
    completed,
    expected,
    percentage: clampPercentage(completed, expected),
  }
}

export function buildHabitConsistency(
  habits: Habit[],
  completions: HabitCompletion[],
  dayCount: number,
  todayKey = getTodayKey(),
) {
  const { startKey, endKey } = getDateRange(dayCount, todayKey)

  return habits
    .filter((habit) => !habit.archived && isHabitAvailable(habit, endKey))
    .map<HabitConsistency>((habit) => {
      const expectedPeriods = getExpectedPeriods(habit, startKey, endKey)
      const completedPeriods = getCompletionPeriods(
        habit,
        completions,
        startKey,
        endKey,
      )
      const completed = Array.from(completedPeriods).filter((period) =>
        expectedPeriods.has(period),
      ).length

      return {
        habit,
        completed,
        expected: expectedPeriods.size,
        percentage: clampPercentage(completed, expectedPeriods.size),
      }
    })
    .sort(
      (a, b) =>
        b.percentage - a.percentage ||
        a.habit.title.localeCompare(b.habit.title),
    )
}

export function buildStreakOverview(streaks: HabitStreakMap): StreakOverview {
  const values = Object.values(streaks)

  return {
    activeStreaks: values.filter((streak) => streak.current > 0).length,
    bestCurrent: Math.max(0, ...values.map((streak) => streak.current)),
    bestLongest: Math.max(0, ...values.map((streak) => streak.longest)),
    currentTotal: values.reduce((total, streak) => total + streak.current, 0),
  }
}

export function getHabitCompletionSet(
  habit: Habit,
  completions: HabitCompletion[],
) {
  return getCompletionPeriods(habit, completions, "0000-01-01", "9999-12-31")
}
