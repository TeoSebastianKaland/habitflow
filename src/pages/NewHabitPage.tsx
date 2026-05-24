import {
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react"
import { useMemo } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/features/auth"
import { HabitDialog } from "@/features/habits/components/HabitDialog"
import type { HabitInput } from "@/features/habits/api"
import { addDays, getTodayKey, parseDateKey } from "@/features/habits/date"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useCreateHabit,
  useDeleteHabit,
  useHabitCompletionHistory,
  useHabits,
  useUpdateHabit,
} from "@/features/habits/hooks/useHabits"
import {
  getHabitScheduleLabel,
  isHabitScheduledOn,
  weekDays,
} from "@/features/habits/schedule"
import {
  getRoutineItems,
  getRoutineLabel,
  getTopLevelHabits,
} from "@/features/habits/routines"
import { AIHabitBuilder } from "@/features/recommendations"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"
import type { Habit, HabitCompletion } from "@/types/habit"

const habitAccentClasses = {
  amber: {
    solid: "bg-amber-400 text-amber-950",
    text: "text-amber-500",
    ring: "ring-amber-400",
  },
  blue: {
    solid: "bg-blue-500 text-white",
    text: "text-blue-500",
    ring: "ring-blue-500",
  },
  rose: {
    solid: "bg-rose-500 text-white",
    text: "text-rose-500",
    ring: "ring-rose-500",
  },
  teal: {
    solid: "bg-teal-500 text-white",
    text: "text-teal-500",
    ring: "ring-teal-500",
  },
  violet: {
    solid: "bg-violet-500 text-white",
    text: "text-violet-500",
    ring: "ring-violet-500",
  },
} as const

function getHabitAccent(color: Habit["color"]) {
  if (color && color in habitAccentClasses) {
    return habitAccentClasses[color as keyof typeof habitAccentClasses]
  }

  return habitAccentClasses.teal
}

function getWeekDays(todayKey: string) {
  const today = parseDateKey(todayKey)
  const day = today.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day
  const monday = addDays(today, mondayOffset)

  return weekDays.map((weekDay, index) => {
    const date = addDays(monday, index)

    return {
      ...weekDay,
      date,
      dateKey: getTodayKey(date),
      dayOfMonth: date.getDate(),
    }
  })
}

function getHabitCompletionsForWeek(
  habit: Habit,
  completions: HabitCompletion[],
  week: ReturnType<typeof getWeekDays>,
) {
  const completionKeys = new Set(
    completions
      .filter((completion) => completion.habitId === habit.id)
      .map((completion) => completion.completedOn),
  )
  const scheduledDays = week.filter((day) =>
    isHabitScheduledOn(habit, day.dateKey),
  )
  const completedDays = scheduledDays.filter((day) =>
    completionKeys.has(day.dateKey),
  )

  return {
    completionKeys,
    completed: completedDays.length,
    expected: scheduledDays.length,
    percentage:
      scheduledDays.length > 0
        ? Math.round((completedDays.length / scheduledDays.length) * 100)
        : 0,
  }
}

type HabitOverviewCardProps = {
  habit: Habit
  routineItems: Habit[]
  completions: HabitCompletion[]
  isBusy: boolean
  todayKey: string
  week: ReturnType<typeof getWeekDays>
  onDelete: (habit: Habit) => void
  onUpdate: (habit: Habit, input: HabitInput) => Promise<void>
}

function HabitOverviewCard({
  completions,
  habit,
  routineItems,
  isBusy,
  todayKey,
  week,
  onDelete,
  onUpdate,
}: HabitOverviewCardProps) {
  const accent = getHabitAccent(habit.color)
  const weeklyStats = getHabitCompletionsForWeek(habit, completions, week)
  const routineLabel = getRoutineLabel(habit)

  return (
    <Card className="overflow-hidden border-0 bg-card/95 p-4 shadow-sm transition-colors hover:bg-accent/40">
      <div className="flex items-start justify-between gap-3">
        <Link
          to={routes.habitDetails(habit.id)}
          className="min-w-0 flex-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Open stats for ${habit.title}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-2xl font-semibold tracking-normal">
                {habit.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {routineLabel ?? getHabitScheduleLabel(habit.scheduleDays)}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className={cn("text-lg font-semibold", accent.text)}>
                {weeklyStats.percentage}%
              </p>
              <p className="text-xs text-muted-foreground">this week</p>
            </div>
          </div>
        </Link>

        <ChevronRight className="mt-2 h-5 w-5 shrink-0 text-muted-foreground" />
      </div>

      <div className="mt-5 grid grid-cols-7 gap-2">
        {week.map((day) => {
          const isScheduled = isHabitScheduledOn(habit, day.dateKey)
          const isCompleted = weeklyStats.completionKeys.has(day.dateKey)
          const isToday = day.dateKey === todayKey

          return (
            <div key={day.dateKey} className="min-w-0 text-center">
              <p className="text-xs font-medium text-muted-foreground">
                {day.shortLabel}
              </p>
              <div
                className={cn(
                  "mx-auto mt-2 flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-sm font-semibold",
                  isCompleted
                    ? accent.solid
                    : isScheduled
                      ? "bg-muted text-muted-foreground"
                      : "bg-muted/50 text-muted-foreground/50",
                  isToday && "ring-2 ring-offset-2 ring-offset-background",
                  isToday && accent.ring,
                )}
                aria-label={`${day.shortLabel} ${day.dayOfMonth}: ${
                  isCompleted
                    ? "completed"
                    : isScheduled
                      ? "not completed"
                      : "not scheduled"
                }`}
              >
                {day.dayOfMonth}
              </div>
            </div>
          )
        })}
      </div>

      {routineItems.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {routineItems.slice(0, 4).map((item) => (
            <span
              key={item.id}
              className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground"
            >
              {item.title}
            </span>
          ))}
          {routineItems.length > 4 ? (
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              +{routineItems.length - 4} more
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {routineItems.length > 0
            ? `${routineItems.length} routine habits`
            : `${weeklyStats.completed}/${weeklyStats.expected} completions`}
        </p>
        <div className="flex gap-2">
          <HabitDialog
            habit={habit}
            routineItems={routineItems}
            title="Edit habit"
            description="Update this habit's name, color, icon, and schedule."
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
  const todayKey = getTodayKey()
  const week = getWeekDays(todayKey)
  const habitsQuery = useHabits()
  const completionHistoryQuery = useHabitCompletionHistory()
  const createHabit = useCreateHabit(user?.id)
  const updateHabit = useUpdateHabit()
  const deleteHabit = useDeleteHabit()
  const habits = useMemo(() => habitsQuery.data ?? [], [habitsQuery.data])
  const topLevelHabits = getTopLevelHabits(habits)
  const activeHabits = topLevelHabits.filter((habit) => !habit.archived)
  const existingTitles = useMemo(() => {
    return new Set(
      habits
        .filter((habit) => !habit.archived)
        .map((habit) => habit.title.trim().toLowerCase()),
    )
  }, [habits])
  const completions = completionHistoryQuery.data ?? []
  const actionError =
    createHabit.error ??
    updateHabit.error ??
    deleteHabit.error ??
    completionHistoryQuery.error ??
    null
  const isLoading = habitsQuery.isLoading || completionHistoryQuery.isLoading
  const isError = habitsQuery.isError || completionHistoryQuery.isError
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {activeHabits.length} of {topLevelHabits.length} habits active
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-normal">
            Habits
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild type="button" variant="secondary">
            <Link to={`${routes.chooseHabits}?mode=ai`}>
              <Sparkles className="h-4 w-4" />
              AI builder
            </Link>
          </Button>

          <HabitDialog
            title="Create habit"
            description="Start with a clear habit you can complete quickly."
            submitLabel="Create habit"
            isSubmitting={createHabit.isPending}
            onSubmit={handleCreate}
            trigger={
              <Button type="button" size="icon" aria-label="Create habit">
                <Plus className="h-5 w-5" />
              </Button>
            }
          />
        </div>
      </div>

      {actionError && !isError ? (
        <div className="mt-5 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {getHabitErrorMessage(actionError)}
        </div>
      ) : null}

      {!isLoading && !isError ? (
        <section className="mt-6" aria-label="AI habit builder">
          <AIHabitBuilder
            existingTitles={existingTitles}
            isSaving={createHabit.isPending}
            onCreateHabit={handleCreate}
          />
        </section>
      ) : null}

      {isLoading ? (
        <div className="mt-6 grid gap-4">
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} className="h-48 animate-pulse bg-muted" />
          ))}
        </div>
      ) : null}

      {isError ? (
        <div className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 p-6">
          <p className="text-sm font-medium text-destructive">
            Could not load habits
          </p>
          <p className="mt-1 text-sm text-destructive/90">
            {getHabitErrorMessage(
              habitsQuery.error ?? completionHistoryQuery.error,
            )}
          </p>
          <Button
            className="mt-4"
            type="button"
            variant="secondary"
            onClick={() => {
              void habitsQuery.refetch()
              void completionHistoryQuery.refetch()
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </Button>
        </div>
      ) : null}

      {!isLoading && !isError ? (
        activeHabits.length > 0 ? (
          <section className="mt-6 grid gap-4" aria-label="Current habits">
            {activeHabits.map((habit) => (
              <HabitOverviewCard
                key={habit.id}
                habit={habit}
                routineItems={getRoutineItems(habits, habit.id)}
                completions={completions}
                isBusy={isMutating}
                todayKey={todayKey}
                week={week}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}
          </section>
        ) : (
          <Card className="mt-6 p-6">
            <p className="text-base font-semibold">No habits yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Create your first habit and it will appear here with weekly
              progress.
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
