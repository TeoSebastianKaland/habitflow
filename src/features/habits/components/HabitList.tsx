import type { HabitInput } from "@/features/habits/api"
import { HabitCard } from "@/features/habits/components/HabitCard"
import type { Habit } from "@/types/habit"

type HabitListProps = {
  habits: Habit[]
  isBusy: boolean
  onArchive: (habit: Habit) => void
  onDelete: (habit: Habit) => void
  onUpdate: (habit: Habit, input: HabitInput) => Promise<void>
}

export function HabitList({
  habits,
  isBusy,
  onArchive,
  onDelete,
  onUpdate,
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
          isBusy={isBusy}
          onArchive={onArchive}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  )
}
