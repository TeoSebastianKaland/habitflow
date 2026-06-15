import {
  addDays,
  addWeeks,
  getTodayKey,
  getWeekKey,
  parseDateKey,
} from "@/lib/date"
import {
  getCompletedPeriods,
} from "@/features/habits/engine"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { Habit, HabitCompletion } from "@/types/habit"

export type HabitStreak = {
  current: number
  longest: number
}

const emptyStreak: HabitStreak = {
  current: 0,
  longest: 0,
}

function getPreviousPeriod(habit: Habit, periodKey: string) {

  const periodDate = parseDateKey(periodKey)

  if (habit.frequency === "weekly") {
    return getTodayKey(addWeeks(periodDate, -1))
  }

  let previousDate = addDays(periodDate, -1)

  while (!isHabitScheduledOn(habit, getTodayKey(previousDate))) {
    previousDate = addDays(previousDate, -1)
  }

  return getTodayKey(previousDate)
}

function getCurrentStreak(
  habit: Habit,
  completedPeriods: Set<string>,
  todayKey: string,
) {
  const currentPeriod =
    habit.frequency === "weekly" ? getWeekKey(parseDateKey(todayKey)) : todayKey
  let period = completedPeriods.has(currentPeriod)
    ? currentPeriod
    : getPreviousPeriod(habit, currentPeriod)
  let streak = 0

  while (completedPeriods.has(period)) {
    streak += 1
    period = getPreviousPeriod(habit, period)
  }

  return streak
}

function getLongestStreak(habit: Habit, completedPeriods: Set<string>) {
  let longest = 0
  let current = 0
  let previousPeriod: string | null = null
  const sortedPeriods = Array.from(completedPeriods).sort()

  for (const period of sortedPeriods) {
    const expectedPrevious = getPreviousPeriod(habit, period)

    current = previousPeriod === expectedPrevious ? current + 1 : 1
    longest = Math.max(longest, current)
    previousPeriod = period
  }

  return longest
}

export function calculateHabitStreak(
  habit: Habit,
  completions: HabitCompletion[],
  todayKey = getTodayKey(),
): HabitStreak {
  const completedPeriods = getCompletedPeriods(habit, completions)

  if (completedPeriods.size === 0) return emptyStreak

  return {
    current: getCurrentStreak(habit, completedPeriods, todayKey),
    longest: getLongestStreak(habit, completedPeriods),
  }
}
