import { addDays, getTodayKey, parseDateKey } from "@/lib/date"
import {
  getCompletedPeriods,
  getExpectedPeriods,
  isHabitAvailable,
} from "@/features/habits/engine"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { ProtectedStreakMap } from "@/features/habits/progression"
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

export type DailyTrendPoint = {
  dateKey: string
  label: string
  completed: number
  expected: number
  percentage: number
}

export type HeatmapDay = {
  dateKey: string
  dayOfMonth: number
  completed: number
  expected: number
  percentage: number
  intensity: 0 | 1 | 2 | 3 | 4
}

export type WeekdayRhythm = {
  weekday: string
  completed: number
  expected: number
  percentage: number
}

export type HabitInsight = {
  habit: Habit
  currentStreak: number
  longestStreak: number
  completionRate: number
  completed: number
  expected: number
}

function clampPercentage(completed: number, expected: number) {
  if (expected === 0) return 0

  return Math.min(100, Math.round((completed / expected) * 100))
}

function hasCompletionOnDate(
  habit: Habit,
  completions: HabitCompletion[],
  dateKey: string,
) {
  return completions.some(
    (completion) =>
      completion.habitId === habit.id && completion.completedOn === dateKey,
  )
}

export function getDateRange(dayCount: number, todayKey = getTodayKey()) {
  const today = parseDateKey(todayKey)
  const start = addDays(today, -(dayCount - 1))

  return {
    startKey: getTodayKey(start),
    endKey: todayKey,
  }
}

function buildDailyPoint(
  habits: Habit[],
  completions: HabitCompletion[],
  dateKey: string,
): Omit<DailyTrendPoint, "label"> {
  let completed = 0
  let expected = 0

  for (const habit of habits.filter(
    (item) => !item.archived && isHabitAvailable(item, dateKey),
  )) {
    const completedOnDate = hasCompletionOnDate(habit, completions, dateKey)

    if (habit.frequency === "weekly") {
      if (completedOnDate) {
        completed += 1
        expected += 1
      }

      continue
    }

    if (!isHabitScheduledOn(habit, dateKey)) continue

    expected += 1

    if (completedOnDate) {
      completed += 1
    }
  }

  return {
    dateKey,
    completed,
    expected,
    percentage: clampPercentage(completed, expected),
  }
}

function getIntensity(percentage: number): HeatmapDay["intensity"] {
  if (percentage >= 90) return 4
  if (percentage >= 65) return 3
  if (percentage >= 35) return 2
  if (percentage > 0) return 1

  return 0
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
    const completedPeriods = getCompletedPeriods(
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

export function buildDailyTrend(
  habits: Habit[],
  completions: HabitCompletion[],
  dayCount: number,
  todayKey = getTodayKey(),
): DailyTrendPoint[] {
  const { startKey, endKey } = getDateRange(dayCount, todayKey)
  const points: DailyTrendPoint[] = []

  for (
    let day = parseDateKey(startKey);
    getTodayKey(day) <= endKey;
    day = addDays(day, 1)
  ) {
    const dateKey = getTodayKey(day)
    points.push({
      ...buildDailyPoint(habits, completions, dateKey),
      // Pin to en-US so weekday initials stay English regardless of the
      // viewer's system locale (e.g. "W" for Wednesday, not Norwegian "O").
      label: day.toLocaleDateString("en-US", { weekday: "short" }),
    })
  }

  return points
}

export function buildCompletionHeatmap(
  habits: Habit[],
  completions: HabitCompletion[],
  dayCount: number,
  todayKey = getTodayKey(),
): HeatmapDay[] {
  return buildDailyTrend(habits, completions, dayCount, todayKey).map(
    (point) => ({
      dateKey: point.dateKey,
      dayOfMonth: parseDateKey(point.dateKey).getDate(),
      completed: point.completed,
      expected: point.expected,
      percentage: point.percentage,
      intensity: getIntensity(point.percentage),
    }),
  )
}

export function buildWeekdayRhythm(
  habits: Habit[],
  completions: HabitCompletion[],
  dayCount: number,
  todayKey = getTodayKey(),
): WeekdayRhythm[] {
  const points = buildDailyTrend(habits, completions, dayCount, todayKey)
  const totals = Array.from({ length: 7 }, (_, weekdayIndex) => ({
    weekdayIndex,
    completed: 0,
    expected: 0,
  }))

  for (const point of points) {
    const weekdayIndex = parseDateKey(point.dateKey).getDay()
    const bucket = totals[weekdayIndex]
    if (!bucket) continue
    bucket.completed += point.completed
    bucket.expected += point.expected
  }

  const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const weekdayOrder = [1, 2, 3, 4, 5, 6, 0]

  return weekdayOrder.flatMap((weekdayIndex) => {
    const item = totals[weekdayIndex]
    if (!item) return []
    return [
      {
        weekday: weekdayLabels[item.weekdayIndex] ?? "",
        completed: item.completed,
        expected: item.expected,
        percentage: clampPercentage(item.completed, item.expected),
      },
    ]
  })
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
      const completedPeriods = getCompletedPeriods(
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

export function buildStreakOverview(
  streaks: ProtectedStreakMap,
): StreakOverview {
  const values = Object.values(streaks)

  return {
    activeStreaks: values.filter((streak) => streak.current > 0).length,
    bestCurrent: Math.max(0, ...values.map((streak) => streak.current)),
    bestLongest: Math.max(0, ...values.map((streak) => streak.best)),
    currentTotal: values.reduce((total, streak) => total + streak.current, 0),
  }
}

export function buildHabitInsights(
  habits: Habit[],
  completions: HabitCompletion[],
  streaks: ProtectedStreakMap,
  dayCount: number,
  todayKey = getTodayKey(),
): HabitInsight[] {
  const consistency = buildHabitConsistency(
    habits,
    completions,
    dayCount,
    todayKey,
  )

  return (
    consistency
      .map((item) => ({
        habit: item.habit,
        currentStreak: streaks[item.habit.id]?.current ?? 0,
        longestStreak: streaks[item.habit.id]?.best ?? 0,
        completionRate: item.percentage,
        completed: item.completed,
        expected: item.expected,
      }))
      // Show every active habit — including brand-new ones at 0% with no
      // streak. The sort just ranks them; nothing is dropped, so a freshly
      // created habit still appears (at the bottom) instead of vanishing.
      .sort(
        (a, b) =>
          b.currentStreak - a.currentStreak ||
          b.completionRate - a.completionRate ||
          a.habit.title.localeCompare(b.habit.title),
      )
  )
}

export function getHabitCompletionSet(
  habit: Habit,
  completions: HabitCompletion[],
) {
  return getCompletedPeriods(habit, completions)
}
