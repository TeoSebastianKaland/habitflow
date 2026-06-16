import { RotateCcw } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { HabitList } from "@/features/habits/components/HabitList"
import { HabitListSkeleton } from "@/features/habits/components/HabitSkeleton"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  getRoutineItems,
  getTopLevelHabits,
  isRoutine,
  isRoutineItem,
} from "@/features/habits/routines"
import {
  useHabits,
  useToggleHabitCompletion,
} from "@/features/habits/hooks/useHabits"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { ProtectedStreakMap } from "@/features/habits/progression"
import type { Habit } from "@/types/habit"

type HabitsPanelProps = {
  completedHabitIds: Set<string>
  completedOn: string
  scheduledOn?: string
  streaks: ProtectedStreakMap
}

export function HabitsPanel({
  completedHabitIds,
  completedOn,
  scheduledOn,
  streaks,
}: HabitsPanelProps) {
  const [actionError, setActionError] = useState<string | null>(null)
  const habitsQuery = useHabits()
  const toggleCompletion = useToggleHabitCompletion(completedOn)

  const habits = habitsQuery.data ?? []
  const activeHabits = getTopLevelHabits(habits).filter(
    (habit) =>
      !habit.archived &&
      (!scheduledOn || isHabitScheduledOn(habit, scheduledOn)),
  )
  const routineItemsByHabitId = activeHabits.reduce<Record<string, Habit[]>>(
    (groups, habit) => {
      groups[habit.id] = getRoutineItems(habits, habit.id).filter(
        (item) => !item.archived,
      )
      return groups
    },
    {},
  )
  const completedCount = activeHabits.filter((habit) =>
    completedHabitIds.has(habit.id),
  ).length
  const isMutating = toggleCompletion.isPending

  function getRoutineParentForItem(item: Habit) {
    if (!isRoutineItem(item) || !item.parentHabitId) return null

    return habits.find((habit) => habit.id === item.parentHabitId) ?? null
  }

  function handleCompletionToggle(
    habit: Habit,
    isCompleted: boolean,
    habitIds?: string[],
  ) {
    setActionError(null)
    let targetHabitIds = habitIds ?? [habit.id]

    if (isRoutine(habit)) {
      targetHabitIds = [
        habit.id,
        ...getRoutineItems(habits, habit.id)
          .filter((item) => !item.archived)
          .map((item) => item.id),
      ]
    } else if (isRoutineItem(habit)) {
      const routineParent = getRoutineParentForItem(habit)

      if (routineParent) {
        const siblingItems = getRoutineItems(habits, routineParent.id).filter(
          (item) => !item.archived,
        )
        const nextCompletedIds = new Set(completedHabitIds)

        if (isCompleted) {
          nextCompletedIds.delete(habit.id)
          targetHabitIds = [habit.id, routineParent.id]
        } else {
          nextCompletedIds.add(habit.id)

          if (siblingItems.every((item) => nextCompletedIds.has(item.id))) {
            targetHabitIds = [habit.id, routineParent.id]
          }
        }
      }
    }

    toggleCompletion.mutate(
      { habitId: habit.id, habitIds: targetHabitIds, isCompleted },
      {
        onError: (error) => setActionError(getHabitErrorMessage(error)),
      },
    )
  }

  return (
    <section className="mt-[26px]">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-[18px] font-bold tracking-[-0.4px]">
          Today&apos;s habits
        </h2>
        {activeHabits.length > 0 ? (
          <span className="text-[13.5px] tabular-nums text-foreground/[0.34]">
            {completedCount} of {activeHabits.length}
          </span>
        ) : null}
      </div>

      {actionError && !habitsQuery.isError ? (
        <div className="mb-3 rounded-list bg-destructive/10 px-4 py-3 text-[13.5px] text-destructive">
          {actionError}
        </div>
      ) : null}

      {habitsQuery.isLoading ? <HabitListSkeleton /> : null}

      {habitsQuery.isError ? (
        <div className="rounded-list bg-surface p-6 shadow-list">
          <p className="text-[15px] font-semibold text-destructive">
            Could not load habits
          </p>
          <p className="mt-1 text-[13.5px] text-foreground/50">
            {getHabitErrorMessage(habitsQuery.error)}
          </p>
          <Button
            className="mt-4"
            type="button"
            variant="secondary"
            onClick={() => void habitsQuery.refetch()}
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </Button>
        </div>
      ) : null}

      {!habitsQuery.isLoading && !habitsQuery.isError ? (
        activeHabits.length > 0 ? (
          <HabitList
            habits={activeHabits}
            routineItemsByHabitId={routineItemsByHabitId}
            completedHabitIds={completedHabitIds}
            streaks={streaks}
            isBusy={isMutating}
            onCompletionToggle={handleCompletionToggle}
          />
        ) : (
          <div className="rounded-list bg-surface p-6 shadow-list">
            <p className="text-[15px] font-semibold">No active habits yet</p>
            <p className="mt-1 text-[13.5px] text-foreground/50">
              Create a routine from the Habits page, or come back on a scheduled
              day.
            </p>
          </div>
        )
      ) : null}
    </section>
  )
}
