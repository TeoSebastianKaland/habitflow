import { useMemo } from "react"
import { Card } from "@/components/ui/card"
import { MotivationalQuote, TodayCalendar } from "@/features/dashboard"
import { HabitsPanel } from "@/features/habits/components/HabitsPanel"
import { getTodayKey } from "@/lib/date"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useHabitCompletionHistory,
  useHabitCompletions,
  useHabits,
} from "@/features/habits/hooks/useHabits"
import { getTopLevelHabits } from "@/features/habits/routines"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import { calculateHabitStreaks } from "@/features/habits/streaks"

function getTimeGreeting() {
  const hour = new Date().getHours()

  if (hour < 5) {
    return "Good night"
  }

  if (hour < 12) {
    return "Good morning"
  }

  if (hour < 18) {
    return "Good afternoon"
  }

  return "Good evening"
}

type CompletedTodayCircleProps = {
  activeCount: number
  completedCount: number
  isLoading: boolean
}

function CompletedTodayCircle({
  activeCount,
  completedCount,
  isLoading,
}: CompletedTodayCircleProps) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const progress =
    activeCount > 0 ? Math.round((completedCount / activeCount) * 100) : 0
  const strokeOffset = circumference - (progress / 100) * circumference

  return (
    <Card className="flex items-center justify-center p-3 sm:p-4">
      {isLoading ? (
        <div className="h-24 w-24 animate-pulse rounded-full bg-muted" />
      ) : (
        <div
          className="relative h-24 w-24"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${completedCount} of ${activeCount} habits completed today, ${progress}% total progress`}
        >
          <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
            <circle
              className="stroke-muted"
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              strokeWidth="7"
            />
            <circle
              className="stroke-primary transition-all duration-500 ease-out"
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              strokeLinecap="round"
              strokeWidth="7"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-xl font-semibold leading-none">
              {completedCount}/{activeCount}
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
              Done
            </p>
          </div>
        </div>
      )}
    </Card>
  )
}

export function DashboardPage() {
  const todayKey = useMemo(() => getTodayKey(), [])
  const timeGreeting = useMemo(() => getTimeGreeting(), [])
  const habitsQuery = useHabits()
  const completionsQuery = useHabitCompletions(todayKey)
  const completionHistoryQuery = useHabitCompletionHistory()

  const isLoading =
    habitsQuery.isLoading ||
    completionsQuery.isLoading ||
    completionHistoryQuery.isLoading

  const habits = useMemo(
    () => (habitsQuery.isError ? [] : (habitsQuery.data ?? [])),
    [habitsQuery.data, habitsQuery.isError],
  )

  const habitsDueToday = useMemo(() => {
    const activeHabits = getTopLevelHabits(habits).filter(
      (habit) => !habit.archived,
    )
    return activeHabits.filter((habit) => isHabitScheduledOn(habit, todayKey))
  }, [habits, todayKey])

  const activeCount = habitsDueToday.length

  const completedHabitIds = useMemo(
    () =>
      new Set(
        completionsQuery.isError
          ? []
          : (completionsQuery.data ?? []).map(
              (completion) => completion.habitId,
            ),
      ),
    [completionsQuery.data, completionsQuery.isError],
  )

  const completedCount = useMemo(
    () =>
      habitsDueToday.filter((habit) => completedHabitIds.has(habit.id)).length,
    [habitsDueToday, completedHabitIds],
  )

  const streaks = useMemo(() => {
    const history = completionHistoryQuery.isError
      ? []
      : (completionHistoryQuery.data ?? [])
    return calculateHabitStreaks(habits, history, todayKey)
  }, [habits, completionHistoryQuery.data, completionHistoryQuery.isError, todayKey])

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-12 pt-4 sm:py-5">
      <h1 className="sr-only">Dashboard</h1>

      <p className="text-xl font-semibold tracking-normal text-primary">
        {timeGreeting}
      </p>

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_9.5rem] gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
        <MotivationalQuote />
        <CompletedTodayCircle
          activeCount={activeCount}
          completedCount={completedCount}
          isLoading={isLoading}
        />
      </div>

      <TodayCalendar todayKey={todayKey} />

      {completionsQuery.isError || completionHistoryQuery.isError ? (
        <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {getHabitErrorMessage(
            completionsQuery.error ?? completionHistoryQuery.error,
          )}
        </div>
      ) : null}

      <HabitsPanel
        completedHabitIds={completedHabitIds}
        completedOn={todayKey}
        scheduledOn={todayKey}
        streaks={streaks}
      />
    </main>
  )
}
