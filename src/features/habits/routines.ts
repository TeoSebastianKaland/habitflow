import type { Habit } from "@/types/habit"

export function isRoutine(habit: Habit) {
  return habit.parentHabitId === null && habit.routineType !== null
}

export function isRoutineItem(habit: Habit) {
  return habit.parentHabitId !== null
}

export function getTopLevelHabits(habits: Habit[]) {
  return habits.filter((habit) => habit.parentHabitId === null)
}

export function getRoutineItems(habits: Habit[], routineId: string) {
  return habits
    .filter((habit) => habit.parentHabitId === routineId)
    .sort(
      (a, b) =>
        a.position - b.position || a.createdAt.localeCompare(b.createdAt),
    )
}

export function getRoutineLabel(habit: Habit) {
  if (habit.routineType === "morning") return "Morning routine"
  if (habit.routineType === "night") return "Night routine"

  return null
}
