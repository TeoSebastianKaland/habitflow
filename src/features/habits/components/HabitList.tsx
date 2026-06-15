import { HabitCard } from "@/features/habits/components/HabitCard"
import {
  emptyProtectedStreak,
  type ProtectedStreakMap,
} from "@/features/habits/progression"
import type { Habit } from "@/types/habit"

type HabitListProps = {
  habits: Habit[]
  routineItemsByHabitId?: Record<string, Habit[]>
  completedHabitIds: Set<string>
  streaks: ProtectedStreakMap
  isBusy: boolean
  onCompletionToggle: (
    habit: Habit,
    isCompleted: boolean,
    habitIds?: string[],
  ) => void
}

export function HabitList({
  habits,
  routineItemsByHabitId = {},
  completedHabitIds,
  streaks,
  isBusy,
  onCompletionToggle,
}: HabitListProps) {
  if (habits.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center">
        <p className="text-sm font-medium">No habits here yet.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a calm, repeatable routine and keep it visible.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-3">
      {habits.map((habit) => (
        <HabitCard
          key={habit.id}
          habit={habit}
          routineItems={routineItemsByHabitId[habit.id] ?? []}
          completedHabitIds={completedHabitIds}
          isCompleted={completedHabitIds.has(habit.id)}
          streak={streaks[habit.id] ?? emptyProtectedStreak}
          isBusy={isBusy}
          onCompletionToggle={onCompletionToggle}
        />
      ))}
    </div>
  )
}
