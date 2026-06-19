import {
  ChevronRight,
  Flame,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react"
import { memo, useCallback, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ErrorBanner } from "@/components/ui/error-banner"
import { ProgressDial } from "@/components/ui/progress-dial"
import { calculateProtectedStreak } from "@/features/habits/progression"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useAuth } from "@/features/auth"
import { HabitDialog } from "@/features/habits/components/HabitDialog"
import type { HabitInput } from "@/features/habits/api"
import { addDays, getStartOfWeek, getTodayKey, parseDateKey } from "@/lib/date"
import { getCompletionKeySet } from "@/lib/calendar"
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
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"
import type { Habit, HabitCompletion } from "@/types/habit"

function getWeekDays(todayKey: string) {
  const monday = getStartOfWeek(parseDateKey(todayKey))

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
  const completionKeys = getCompletionKeySet(habit, completions)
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

// Stable reference for habits with no routine items, so it never invalidates
// the memoized card.
const EMPTY_HABITS: Habit[] = []

const HabitOverviewCard = memo(function HabitOverviewCard({
  completions,
  habit,
  routineItems,
  isBusy,
  todayKey,
  week,
  onDelete,
  onUpdate,
}: HabitOverviewCardProps) {
  // Derived per-card stats are non-trivial (a streak walk from creation date),
  // so memoize them on the inputs that actually affect the result rather than
  // recomputing on every parent re-render (e.g. while a mutation is pending).
  const { weeklyStats, streak } = useMemo(() => {
    const habitCompletions = completions.filter(
      (completion) => completion.habitId === habit.id,
    )
    return {
      weeklyStats: getHabitCompletionsForWeek(habit, completions, week),
      streak: calculateProtectedStreak(habit, habitCompletions, todayKey),
    }
  }, [habit, completions, week, todayKey])
  const routineLabel = getRoutineLabel(habit)
  const perfect = weeklyStats.percentage === 100
  const Icon = getHabitIcon(habit.icon)
  const color = getHabitColor(habit.color)

  return (
    <Card className="relative min-w-0 rounded-stat border-0 p-4 shadow-stat transition-colors">
      {/* Quiet affordance floating just outside the card's right edge,
          vertically centred, that the row opens the habit's stats. Neutral
          grey so completion (working orange) stays the only strong accent.
          The title is the primary link, so this mouse shortcut stays out of
          the tab order and the a11y tree. */}
      <Link
        to={routes.habitDetails(habit.id)}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute left-full top-1/2 ml-4 -translate-y-1/2 text-foreground/30 transition-colors hover:text-foreground/55"
      >
        <ChevronRight className="h-4 w-4" />
      </Link>

      <div className="flex items-center gap-3">
        <Link
          to={routes.habitDetails(habit.id)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Open stats for ${habit.title}`}
        >
          {/* The habit's chosen colour + icon — its identity, tinted softly so
              completion (working orange) stays the only strong accent. */}
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${color.hex}1f`, color: color.hex }}
            aria-hidden="true"
          >
            <Icon className="h-[19px] w-[19px]" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[16px] font-bold leading-tight tracking-[-0.3px]">
              {habit.title}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.4px] text-foreground/45">
              <span className="truncate">
                {routineLabel ?? getHabitScheduleLabel(habit.scheduleDays)}
                {routineItems.length > 0
                  ? ` · ${routineItems.length} habits`
                  : ""}
              </span>
              {streak.current > 0 ? (
                <span
                  className={cn(
                    "flex shrink-0 items-center gap-0.5 tabular-nums",
                    streak.isRecord ? "text-reward" : "text-working-deep",
                  )}
                  title={`${streak.current}-day streak`}
                >
                  <Flame className="h-3 w-3" />
                  {streak.current}
                </span>
              ) : null}
            </div>
          </div>
        </Link>

        <ProgressDial
          ratio={weeklyStats.percentage / 100}
          isComplete={perfect}
          ariaLabel={`${weeklyStats.percentage}% completed this week`}
          className="h-12 w-12 shrink-0"
        >
          <span
            className={cn(
              "text-[13px] font-bold leading-none tabular-nums tracking-[-0.4px]",
              perfect ? "text-working-text" : "text-foreground",
            )}
          >
            {weeklyStats.percentage}
            <span className="text-[9px] text-foreground/40">%</span>
          </span>
        </ProgressDial>

        <div className="flex shrink-0 flex-col gap-0.5">
          <HabitDialog
            habit={habit}
            routineItems={routineItems}
            title="Edit habit"
            description="Update this habit's name, colour, icon, and schedule."
            submitLabel="Save changes"
            isSubmitting={isBusy}
            onSubmit={(input) => onUpdate(habit, input)}
            trigger={
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={isBusy}
                aria-label={`Edit ${habit.title}`}
                className="size-7 text-foreground/40 hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            disabled={isBusy}
            aria-label={`Delete ${habit.title}`}
            onClick={() => onDelete(habit)}
            className="size-7 text-foreground/40 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Full-width week strip — one tactile cell per day fills the card and
          gives each row rhythm. Completed days carry a check, today is ringed. */}
      <div className="mt-4 flex gap-1.5" role="group" aria-label="This week">
        {week.map((day) => {
          const isScheduled = isHabitScheduledOn(habit, day.dateKey)
          const isCompleted = weeklyStats.completionKeys.has(day.dateKey)
          const isToday = day.dateKey === todayKey

          return (
            <div
              key={day.dateKey}
              className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-[0.3px]",
                  isToday ? "text-working-deep" : "text-foreground/30",
                )}
              >
                {day.shortLabel.slice(0, 1)}
              </span>
              <div
                className={cn(
                  "flex h-9 w-full items-center justify-center rounded-xl transition-colors",
                  isCompleted
                    ? "bg-working text-working-foreground"
                    : isToday
                      ? "bg-working-soft ring-1 ring-inset ring-working/40"
                      : isScheduled
                        ? "bg-quiet"
                        : "bg-quiet/40",
                )}
                role="img"
                aria-label={`${day.shortLabel} ${day.dayOfMonth}: ${
                  isCompleted
                    ? "completed"
                    : isScheduled
                      ? "not completed"
                      : "not scheduled"
                }`}
              />
            </div>
          )
        })}
      </div>

      {routineItems.length > 0 ? (
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {routineItems.slice(0, 4).map((item) => (
            <span
              key={item.id}
              className="min-w-0 max-w-full truncate rounded-full bg-quiet px-2.5 py-1 text-[11px] font-medium text-foreground/55"
            >
              {item.title}
            </span>
          ))}
          {routineItems.length > 4 ? (
            <span className="rounded-full bg-quiet px-2.5 py-1 text-[11px] font-medium text-foreground/55">
              +{routineItems.length - 4}
            </span>
          ) : null}
        </div>
      ) : null}
    </Card>
  )
})

export function NewHabitPage() {
  const { user } = useAuth()
  const todayKey = useMemo(() => getTodayKey(), [])
  const week = useMemo(() => getWeekDays(todayKey), [todayKey])
  const habitsQuery = useHabits()
  const completionHistoryQuery = useHabitCompletionHistory()
  const createHabit = useCreateHabit(user?.id)
  const updateHabit = useUpdateHabit()
  const deleteHabit = useDeleteHabit()
  const habits = useMemo(() => habitsQuery.data ?? [], [habitsQuery.data])
  const topLevelHabits = getTopLevelHabits(habits)
  const activeHabits = topLevelHabits.filter((habit) => !habit.archived)
  const completions = completionHistoryQuery.data ?? []
  // Precompute each routine's items once so the per-card prop keeps a stable
  // reference across renders (otherwise React.memo on the card never holds).
  const routineItemsByHabitId = useMemo(() => {
    const map = new Map<string, Habit[]>()
    for (const habit of habits) {
      if (habit.parentHabitId === null) {
        map.set(habit.id, getRoutineItems(habits, habit.id))
      }
    }
    return map
  }, [habits])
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

  // mutateAsync is stable across renders (unlike the mutation object), so the
  // callback stays referentially stable for the memoized cards.
  const updateHabitAsync = updateHabit.mutateAsync
  const handleUpdate = useCallback(
    async (habit: Habit, input: HabitInput) => {
      await updateHabitAsync({ habitId: habit.id, input })
    },
    [updateHabitAsync],
  )

  // The trash button only opens the confirm dialog; the delete fires on confirm.
  const [habitPendingDelete, setHabitPendingDelete] = useState<Habit | null>(
    null,
  )

  const handleDelete = useCallback((habit: Habit) => {
    setHabitPendingDelete(habit)
  }, [])

  function confirmDelete() {
    if (!habitPendingDelete) return
    deleteHabit.mutate(habitPendingDelete.id)
    setHabitPendingDelete(null)
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-24 pt-screen-safe">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.5px] tabular-nums text-foreground/50">
            {activeHabits.length} of {topLevelHabits.length} active
          </p>
          <h1 className="mt-1 text-[27px] font-bold tracking-[-0.8px]">
            Habits
          </h1>
        </div>

        <HabitDialog
          title="Create habit"
          description="Start with a clear habit you can complete quickly."
          submitLabel="Create habit"
          isSubmitting={createHabit.isPending}
          onSubmit={handleCreate}
          trigger={
            <Button type="button" aria-label="Create habit">
              <Plus className="h-4 w-4" />
              New
            </Button>
          }
        />
      </div>

      {actionError && !isError ? (
        <ErrorBanner className="mt-5">
          {getHabitErrorMessage(actionError)}
        </ErrorBanner>
      ) : null}

      {isLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-3">
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} className="h-28 animate-pulse bg-quiet" />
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
          <section
            className="mt-6 grid grid-cols-1 gap-3 pr-7"
            aria-label="Current habits"
          >
            {activeHabits.map((habit) => (
              <HabitOverviewCard
                key={habit.id}
                habit={habit}
                routineItems={
                  routineItemsByHabitId.get(habit.id) ?? EMPTY_HABITS
                }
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
            <p className="font-display text-xl font-semibold">No habits yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Create your first habit and it will appear here with weekly
              progress.
            </p>
          </Card>
        )
      ) : null}

      {isMutating ? (
        <div className="mt-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.4px] text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving
        </div>
      ) : null}

      <ConfirmDialog
        open={habitPendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setHabitPendingDelete(null)
        }}
        tone="destructive"
        icon={<Trash2 className="h-5 w-5" />}
        title={
          habitPendingDelete
            ? `Delete “${habitPendingDelete.title}”?`
            : "Delete habit?"
        }
        description="This permanently removes the habit and its completion history. This can't be undone."
        confirmLabel="Delete habit"
        cancelLabel="Cancel"
        isPending={deleteHabit.isPending}
        onConfirm={confirmDelete}
      />
    </main>
  )
}
