import { Card } from "@/components/ui/card"
import { MotivationalQuote, TodayCalendar } from "@/features/dashboard"
import { HabitsPanel } from "@/features/habits/components/HabitsPanel"
import { getTodayKey } from "@/features/habits/date"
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
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const progress =
    activeCount > 0 ? Math.round((completedCount / activeCount) * 100) : 0
  const strokeOffset = circumference - (progress / 100) * circumference

  return (
    <Card className="flex min-h-44 items-center justify-center p-5">
      {isLoading ? (
        <div className="h-32 w-32 animate-pulse rounded-full bg-muted" />
      ) : (
        <div
          className="relative h-32 w-32"
          role="img"
          aria-label={`${completedCount} of ${activeCount} habits completed today`}
        >
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
            <circle
              className="stroke-muted"
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              strokeWidth="10"
            />
            <circle
              className="stroke-primary transition-all duration-500 ease-out"
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              strokeLinecap="round"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-2xl font-semibold leading-none">
              {completedCount}/{activeCount}
            </p>
            <p className="mt-1 text-xs font-medium text-muted-foreground">
              Completed
            </p>
          </div>
        </div>
      )}
    </Card>
  )
}

export function DashboardPage() {
  const todayKey = getTodayKey()
  const timeGreeting = getTimeGreeting()
  const habitsQuery = useHabits()
  const completionsQuery = useHabitCompletions(todayKey)
  const completionHistoryQuery = useHabitCompletionHistory()
  const isLoading =
    habitsQuery.isLoading ||
    completionsQuery.isLoading ||
    completionHistoryQuery.isLoading
  const habits = habitsQuery.isError ? [] : (habitsQuery.data ?? [])
  const activeHabits = getTopLevelHabits(habits).filter(
    (habit) => !habit.archived,
  )
  const habitsDueToday = activeHabits.filter((habit) =>
    isHabitScheduledOn(habit, todayKey),
  )
  const activeCount = habitsDueToday.length
  const completedHabitIds = new Set(
    completionsQuery.isError
      ? []
      : (completionsQuery.data ?? []).map((completion) => completion.habitId),
  )
  const completedCount = habitsDueToday.filter((habit) =>
    completedHabitIds.has(habit.id),
  ).length
  const completionHistory = completionHistoryQuery.isError
    ? []
    : (completionHistoryQuery.data ?? [])
  const streaks = calculateHabitStreaks(habits, completionHistory, todayKey)

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-5 sm:py-7">
      <h1 className="sr-only">Dashboard</h1>

      <p className="text-2xl font-semibold tracking-normal text-primary">
        {timeGreeting}
      </p>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_9.5rem] gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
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
