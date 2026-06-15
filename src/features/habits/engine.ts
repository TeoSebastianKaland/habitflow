import {
  addDays,
  addWeeks,
  getStartOfWeek,
  getTodayKey,
  getWeekKey,
  parseDateKey,
} from "@/lib/date"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { Habit, HabitCompletion } from "@/types/habit"

export function getCreatedDateKey(habit: Habit) {
  return getTodayKey(new Date(habit.createdAt))
}

export function isHabitAvailable(habit: Habit, dateKey: string) {
  return getCreatedDateKey(habit) <= dateKey
}

export function getExpectedPeriods(habit: Habit, startKey: string, endKey: string) {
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

export function getCompletedPeriods(
  habit: Habit,
  completions: HabitCompletion[],
  startKey = "0000-01-01",
  endKey = "9999-12-31",
) {
  const periods = new Set<string>()

  for (const completion of completions) {
    if (completion.habitId !== habit.id) continue
    if (completion.completedOn < startKey || completion.completedOn > endKey) {
      continue
    }

    // For daily habits, only count completions on scheduled days
    if (
      habit.frequency === "daily" &&
      !isHabitScheduledOn(habit, completion.completedOn)
    ) {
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
