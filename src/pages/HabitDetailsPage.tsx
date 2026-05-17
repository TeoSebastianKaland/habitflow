import { ArrowLeft } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getTodayKey } from "@/features/habits/date"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useArchiveHabit,
  useDeleteHabit,
  useHabitCompletionHistory,
  useHabitCompletions,
  useHabits,
  useToggleHabitCompletion,
  useUpdateHabit,
} from "@/features/habits/hooks/useHabits"
import { calculateHabitStreak } from "@/features/habits/streaks"
import type { HabitInput } from "@/features/habits/api"
import { HabitDetailsHeader } from "@/features/statistics/components/HabitDetailsHeader"
import { HabitManagement } from "@/features/statistics/components/HabitManagement"
import { RecentHistory } from "@/features/statistics/components/RecentHistory"
import { getHabitCompletionSet } from "@/features/statistics"
import { routes } from "@/lib/constants/routes"
import type { Habit } from "@/types/habit"

export function HabitDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [actionError, setActionError] = useState<string | null>(null)
  const todayKey = getTodayKey()
  const habitsQuery = useHabits()
  const completionsQuery = useHabitCompletions(todayKey)
  const completionHistoryQuery = useHabitCompletionHistory()
  const updateHabit = useUpdateHabit()
  const archiveHabit = useArchiveHabit()
  const deleteHabit = useDeleteHabit()
  const toggleCompletion = useToggleHabitCompletion(todayKey)
  const habits = habitsQuery.isError ? [] : (habitsQuery.data ?? [])
  const habit = habits.find((item) => item.id === id)
  const completions = completionHistoryQuery.isError
    ? []
    : (completionHistoryQuery.data ?? [])
  const todayCompletions = completionsQuery.isError
    ? []
    : (completionsQuery.data ?? [])
  const isCompletedToday = Boolean(
    habit &&
    todayCompletions.some((completion) => completion.habitId === habit.id),
  )
  const isLoading =
    habitsQuery.isLoading ||
    completionsQuery.isLoading ||
    completionHistoryQuery.isLoading
  const queryError =
    habitsQuery.error ?? completionsQuery.error ?? completionHistoryQuery.error
  const isMutating =
    updateHabit.isPending ||
    archiveHabit.isPending ||
    deleteHabit.isPending ||
    toggleCompletion.isPending

  async function handleUpdate(selectedHabit: Habit, input: HabitInput) {
    setActionError(null)

    try {
      await updateHabit.mutateAsync({ habitId: selectedHabit.id, input })
    } catch (error) {
      setActionError(getHabitErrorMessage(error))
      throw error
    }
  }

  function handleArchive(selectedHabit: Habit) {
    setActionError(null)
    archiveHabit.mutate(
      {
        habitId: selectedHabit.id,
        archived: !selectedHabit.archived,
      },
      {
        onError: (error) => setActionError(getHabitErrorMessage(error)),
      },
    )
  }

  function handleCompletionToggle(selectedHabit: Habit) {
    setActionError(null)
    toggleCompletion.mutate(
      {
        habitId: selectedHabit.id,
        isCompleted: isCompletedToday,
      },
      {
        onError: (error) => setActionError(getHabitErrorMessage(error)),
      },
    )
  }

  function handleDelete(selectedHabit: Habit) {
    const confirmed = window.confirm(
      `Delete "${selectedHabit.title}"? This also removes its completion history.`,
    )

    if (!confirmed) return

    setActionError(null)
    deleteHabit.mutate(selectedHabit.id, {
      onSuccess: () => navigate(routes.dashboard, { replace: true }),
      onError: (error) => setActionError(getHabitErrorMessage(error)),
    })
  }

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8 sm:py-8">
        <Card className="h-48 animate-pulse bg-muted" />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Card className="h-28 animate-pulse bg-muted" />
          <Card className="h-28 animate-pulse bg-muted" />
          <Card className="h-28 animate-pulse bg-muted" />
        </div>
      </main>
    )
  }

  if (queryError) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8 sm:py-8">
        <Button asChild type="button" variant="ghost">
          <Link to={routes.dashboard}>
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
        </Button>
        <Card className="mt-4 border-destructive/30 bg-destructive/10 p-6">
          <p className="text-sm font-medium text-destructive">
            Could not load this habit
          </p>
          <p className="mt-1 text-sm text-destructive/90">
            {getHabitErrorMessage(queryError)}
          </p>
        </Card>
      </main>
    )
  }

  if (!habit) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8 sm:py-8">
        <Button asChild type="button" variant="ghost">
          <Link to={routes.dashboard}>
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
        </Button>
        <Card className="mt-4 p-6">
          <p className="text-base font-semibold">Habit not found</p>
          <p className="mt-2 text-sm text-muted-foreground">
            This habit may have been deleted or is no longer available.
          </p>
        </Card>
      </main>
    )
  }

  const habitCompletions = completions.filter(
    (completion) => completion.habitId === habit.id,
  )
  const streak = calculateHabitStreak(habit, habitCompletions, todayKey)
  const completedPeriods = getHabitCompletionSet(habit, habitCompletions)

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-24 pt-8 sm:py-8">
      <Button asChild type="button" variant="ghost">
        <Link to={routes.dashboard}>
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>
      </Button>

      <HabitDetailsHeader
        habit={habit}
        isCompletedToday={isCompletedToday}
        isMutating={isMutating}
        isTogglePending={toggleCompletion.isPending}
        onCompletionToggle={handleCompletionToggle}
        onUpdate={handleUpdate}
      />

      {actionError ? (
        <div className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {actionError}
        </div>
      ) : null}

      <section className="mt-4 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Current streak</p>
          <p className="mt-2 text-3xl font-semibold">{streak.current}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Longest streak</p>
          <p className="mt-2 text-3xl font-semibold">{streak.longest}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Completions</p>
          <p className="mt-2 text-3xl font-semibold">{completedPeriods.size}</p>
        </Card>
      </section>

      <section className="mt-8 space-y-3">
        <div>
          <h2 className="text-xl font-semibold">Recent history</h2>
          <p className="text-sm text-muted-foreground">
            {habit.frequency === "weekly"
              ? "The last 12 weekly periods for this habit."
              : "The last 14 scheduled days for this habit."}
          </p>
        </div>
        <RecentHistory
          habit={habit}
          completedPeriods={completedPeriods}
          todayKey={todayKey}
        />
      </section>

      <HabitManagement
        habit={habit}
        isMutating={isMutating}
        onArchive={handleArchive}
        onDelete={handleDelete}
      />
    </main>
  )
}
