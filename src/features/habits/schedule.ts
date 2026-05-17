import { parseDateKey } from "@/features/habits/date"
import type { Habit, HabitScheduleDay } from "@/types/habit"

export const weekDays: Array<{
  value: HabitScheduleDay
  shortLabel: string
  label: string
}> = [
  { value: 1, shortLabel: "Mon", label: "Monday" },
  { value: 2, shortLabel: "Tue", label: "Tuesday" },
  { value: 3, shortLabel: "Wed", label: "Wednesday" },
  { value: 4, shortLabel: "Thu", label: "Thursday" },
  { value: 5, shortLabel: "Fri", label: "Friday" },
  { value: 6, shortLabel: "Sat", label: "Saturday" },
  { value: 0, shortLabel: "Sun", label: "Sunday" },
]

export function isHabitScheduledOn(habit: Habit, dateKey: string) {
  if (!habit.scheduleDays || habit.scheduleDays.length === 0) return true

  const day = parseDateKey(dateKey).getDay() as HabitScheduleDay

  return habit.scheduleDays.includes(day)
}

export function getHabitScheduleLabel(
  scheduleDays: Habit["scheduleDays"] | undefined,
) {
  if (!scheduleDays || scheduleDays.length === 0 || scheduleDays.length === 7) {
    return "Every day"
  }

  const labels = weekDays
    .filter((day) => scheduleDays.includes(day.value))
    .map((day) => day.shortLabel)

  return labels.join(", ")
}
