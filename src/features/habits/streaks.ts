import {
  addDays,
  addWeeks,
  getTodayKey,
  getWeekKey,
  parseDateKey,
} from "@/features/habits/date"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { Habit, HabitCompletion } from "@/types/habit"

export type HabitStreak = {
  current: number
  longest: number
}

export type HabitStreakMap = Record<string, HabitStreak>

const emptyStreak: HabitStreak = {
  current: 0,
  longest: 0,
}

function getCompletedPeriods(habit: Habit, completions: HabitCompletion[]) {
  const periods = new Set<string>()

  for (const completion of completions) {
    if (completion.habitId !== habit.id) continue
    if (
      habit.frequency !== "weekly" &&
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

export function calculateHabitStreaks(
  habits: Habit[],
  completions: HabitCompletion[],
  todayKey = getTodayKey(),
): HabitStreakMap {
  const completionsByHabit = completions.reduce<
    Record<string, HabitCompletion[]>
  >((groups, completion) => {
    groups[completion.habitId] = groups[completion.habitId] ?? []
    groups[completion.habitId].push(completion)
    return groups
  }, {})

  return habits.reduce<HabitStreakMap>((streaks, habit) => {
    streaks[habit.id] = calculateHabitStreak(
      habit,
      completionsByHabit[habit.id] ?? [],
      todayKey,
    )
    return streaks
  }, {})
}

export function getBestCurrentStreak(streaks: HabitStreakMap) {
  return Math.max(0, ...Object.values(streaks).map((streak) => streak.current))
}
