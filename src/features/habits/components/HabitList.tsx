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
      <div className="rounded-list bg-surface p-6 text-center shadow-list">
        <p className="text-[15px] font-semibold">No habits here yet.</p>
        <p className="mt-1 text-[13.5px] text-foreground/50">
          Create a repeatable routine and keep it visible.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-list bg-surface shadow-list">
      <div className="divide-y divide-foreground/[0.07]">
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
    </div>
  )
}
