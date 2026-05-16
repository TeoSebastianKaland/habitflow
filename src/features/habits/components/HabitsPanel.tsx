import { Plus } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { HabitDialog } from "@/features/habits/components/HabitDialog"
import { HabitList } from "@/features/habits/components/HabitList"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useArchiveHabit,
  useCreateHabit,
  useDeleteHabit,
  useHabits,
  useUpdateHabit,
} from "@/features/habits/hooks/useHabits"
import type { HabitInput } from "@/features/habits/api"
import type { Habit } from "@/types/habit"

type HabitsPanelProps = {
  userId: string | undefined
}

export function HabitsPanel({ userId }: HabitsPanelProps) {
  const [actionError, setActionError] = useState<string | null>(null)
  const habitsQuery = useHabits()
  const createHabit = useCreateHabit(userId)
  const updateHabit = useUpdateHabit()
  const archiveHabit = useArchiveHabit()
  const deleteHabit = useDeleteHabit()

  const habits = habitsQuery.data ?? []
  const activeHabits = habits.filter((habit) => !habit.archived)
  const archivedHabits = habits.filter((habit) => habit.archived)
  const isMutating =
    createHabit.isPending ||
    updateHabit.isPending ||
    archiveHabit.isPending ||
    deleteHabit.isPending

  async function handleCreate(input: HabitInput) {
    setActionError(null)
    try {
      await createHabit.mutateAsync(input)
    } catch (error) {
      setActionError(getHabitErrorMessage(error))
      throw error
    }
  }

  async function handleUpdate(habit: Habit, input: HabitInput) {
    setActionError(null)
    try {
      await updateHabit.mutateAsync({ habitId: habit.id, input })
    } catch (error) {
      setActionError(getHabitErrorMessage(error))
      throw error
    }
  }

  function handleArchive(habit: Habit) {
    setActionError(null)
    archiveHabit.mutate(
      { habitId: habit.id, archived: !habit.archived },
      {
        onError: (error) => setActionError(getHabitErrorMessage(error)),
      },
    )
  }

  function handleDelete(habit: Habit) {
    const confirmed = window.confirm(
      `Delete "${habit.title}"? This also removes its completion history.`,
    )

    if (!confirmed) return

    setActionError(null)
    deleteHabit.mutate(habit.id, {
      onError: (error) => setActionError(getHabitErrorMessage(error)),
    })
  }

  return (
    <section className="mt-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Habits</h2>
          <p className="text-sm text-muted-foreground">
            Create and manage the routines you want to keep close.
          </p>
        </div>
        <HabitDialog
          title="Create habit"
          description="Start with a clear habit you can complete quickly."
          submitLabel="Create habit"
          isSubmitting={createHabit.isPending}
          onSubmit={handleCreate}
          trigger={
            <Button className="w-full sm:w-auto" type="button">
              <Plus className="h-4 w-4" />
              New habit
            </Button>
          }
        />
      </div>

      {actionError && !habitsQuery.isError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {actionError}
        </div>
      ) : null}

      {habitsQuery.isLoading ? (
        <div className="grid gap-3">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="h-28 animate-pulse bg-muted" />
          ))}
        </div>
      ) : null}

      {habitsQuery.isError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
          {getHabitErrorMessage(habitsQuery.error)}
        </div>
      ) : null}

      {!habitsQuery.isLoading && !habitsQuery.isError ? (
        <div className="space-y-8">
          <HabitList
            habits={activeHabits}
            isBusy={isMutating}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onUpdate={handleUpdate}
          />

          {archivedHabits.length > 0 ? (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Archived
              </h3>
              <HabitList
                habits={archivedHabits}
                isBusy={isMutating}
                onArchive={handleArchive}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
