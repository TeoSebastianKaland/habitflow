import { ArrowLeft, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/features/auth"
import { HabitDialog } from "@/features/habits/components/HabitDialog"
import type { HabitInput } from "@/features/habits/api"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useCreateHabit,
  useDeleteHabit,
  useHabits,
  useUpdateHabit,
} from "@/features/habits/hooks/useHabits"
import { getHabitIcon } from "@/features/habits/options"
import { getHabitScheduleLabel } from "@/features/habits/schedule"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"
import type { Habit } from "@/types/habit"

function getHabitTileColor(color: string | null | undefined) {
  switch (color) {
    case "blue":
      return "bg-blue-500 text-white"
    case "rose":
      return "bg-rose-500 text-white"
    case "amber":
      return "bg-amber-500 text-white"
    case "violet":
      return "bg-violet-500 text-white"
    default:
      return "bg-primary text-primary-foreground"
  }
}

type HabitManagementTileProps = {
  habit: Habit
  isBusy: boolean
  onDelete: (habit: Habit) => void
  onUpdate: (habit: Habit, input: HabitInput) => Promise<void>
}

function HabitManagementTile({
  habit,
  isBusy,
  onDelete,
  onUpdate,
}: HabitManagementTileProps) {
  const Icon = getHabitIcon(habit.icon)

  return (
    <Card
      className={cn(
        "overflow-hidden border-0 p-4 shadow-sm",
        getHabitTileColor(habit.color),
      )}
    >
      <div className="flex h-full min-h-36 flex-col justify-between gap-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-white/95 text-slate-700 shadow-sm">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            {habit.archived ? (
              <span className="rounded-md bg-white/20 px-2 py-1 text-xs font-medium">
                Archived
              </span>
            ) : null}
          </div>
          <h2 className="mt-4 break-words text-lg font-semibold leading-tight">
            {habit.title}
          </h2>
          <p className="mt-1 text-sm font-medium text-white/80">
            {getHabitScheduleLabel(habit.scheduleDays)}
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <HabitDialog
            habit={habit}
            title="Edit habit"
            description="Update the habit details and schedule."
            submitLabel="Save changes"
            isSubmitting={isBusy}
            onSubmit={(input) => onUpdate(habit, input)}
            trigger={
              <Button
                type="button"
                size="icon"
                variant="secondary"
                disabled={isBusy}
                aria-label={`Edit ${habit.title}`}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            type="button"
            size="icon"
            variant="secondary"
            disabled={isBusy}
            aria-label={`Delete ${habit.title}`}
            onClick={() => onDelete(habit)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

export function NewHabitPage() {
  const { user } = useAuth()
  const habitsQuery = useHabits()
  const createHabit = useCreateHabit(user?.id)
  const updateHabit = useUpdateHabit()
  const deleteHabit = useDeleteHabit()
  const habits = habitsQuery.data ?? []
  const actionError =
    createHabit.error ?? updateHabit.error ?? deleteHabit.error ?? null
  const isMutating =
    createHabit.isPending || updateHabit.isPending || deleteHabit.isPending

  async function handleCreate(input: HabitInput) {
    await createHabit.mutateAsync(input)
  }

  async function handleUpdate(habit: Habit, input: HabitInput) {
    await updateHabit.mutateAsync({ habitId: habit.id, input })
  }

  function handleDelete(habit: Habit) {
    const confirmed = window.confirm(
      `Delete "${habit.title}"? This also removes its completion history.`,
    )

    if (!confirmed) return

    deleteHabit.mutate(habit.id)
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 sm:py-8">
      <Button asChild type="button" variant="ghost" className="-ml-3">
        <Link to={routes.dashboard}>
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>
      </Button>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-primary">Edit habits</p>
          <h1 className="text-3xl font-semibold">Manage your habits</h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Create new routines, edit existing habits, or delete habits you no
            longer want to track.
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
              Create new habit
            </Button>
          }
        />
      </div>

      {actionError ? (
        <div className="mt-5 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {getHabitErrorMessage(actionError)}
        </div>
      ) : null}

      {habitsQuery.isLoading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} className="h-44 animate-pulse bg-muted" />
          ))}
        </div>
      ) : null}

      {habitsQuery.isError ? (
        <div className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 p-6">
          <p className="text-sm font-medium text-destructive">
            Could not load habits
          </p>
          <p className="mt-1 text-sm text-destructive/90">
            {getHabitErrorMessage(habitsQuery.error)}
          </p>
          <Button
            className="mt-4"
            type="button"
            variant="secondary"
            onClick={() => void habitsQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : null}

      {!habitsQuery.isLoading && !habitsQuery.isError ? (
        habits.length > 0 ? (
          <section
            className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Existing habits"
          >
            {habits.map((habit) => (
              <HabitManagementTile
                key={habit.id}
                habit={habit}
                isBusy={isMutating}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}
          </section>
        ) : (
          <Card className="mt-6 p-6">
            <p className="text-base font-semibold">No habits yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Create your first habit and it will appear here for future edits.
            </p>
          </Card>
        )
      ) : null}

      {isMutating ? (
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving changes
        </div>
      ) : null}
    </main>
  )
}
