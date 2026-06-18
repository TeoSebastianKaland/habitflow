import { addDays, getTodayKey, parseDateKey } from "@/lib/date"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { Habit, HabitCompletion } from "@/types/habit"

/**
 * Shared calendar/completion helpers used by the habit calendar views. Kept in
 * one place so the week-start convention and rate maths can't drift between the
 * dashboard week strip and the habit-details month grid.
 */

/** The set of day-keys a habit was completed on (ignores scheduling). */
export function getCompletionKeySet(
  habit: Habit,
  completions: HabitCompletion[],
) {
  return new Set(
    completions
      .filter((completion) => completion.habitId === habit.id)
      .map((completion) => completion.completedOn),
  )
}

/**
 * Completion rate across an inclusive [startKey, endKey] day range, counting
 * only days the habit is scheduled on.
 */
export function buildScheduledRate(
  habit: Habit,
  completionKeys: Set<string>,
  startKey: string,
  endKey: string,
) {
  let expected = 0
  let completed = 0

  for (
    let date = parseDateKey(startKey);
    getTodayKey(date) <= endKey;
    date = addDays(date, 1)
  ) {
    const dateKey = getTodayKey(date)

    if (!isHabitScheduledOn(habit, dateKey)) continue

    expected += 1

    if (completionKeys.has(dateKey)) {
      completed += 1
    }
  }

  return {
    completed,
    expected,
    percentage: expected > 0 ? Math.round((completed / expected) * 100) : 0,
  }
}

/** Scheduled completion rate over the trailing `dayCount` days through today. */
export function getRollingRate(
  habit: Habit,
  completionKeys: Set<string>,
  dayCount: number,
  todayKey: string,
) {
  const startKey = getTodayKey(addDays(parseDateKey(todayKey), -(dayCount - 1)))

  return buildScheduledRate(habit, completionKeys, startKey, todayKey)
}
