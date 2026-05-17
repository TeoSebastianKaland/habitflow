import { Card } from "@/components/ui/card"
import { useAuth } from "@/features/auth"
import { MotivationalQuote, TodayCalendar } from "@/features/dashboard"
import { HabitsPanel } from "@/features/habits/components/HabitsPanel"
import { getTodayKey } from "@/features/habits/date"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useHabitCompletionHistory,
  useHabitCompletions,
  useHabits,
} from "@/features/habits/hooks/useHabits"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import {
  calculateHabitStreaks,
  getBestCurrentStreak,
} from "@/features/habits/streaks"

function DashboardMetricSkeleton() {
  return <Card className="h-28 animate-pulse bg-muted" />
}

export function DashboardPage() {
  const { user } = useAuth()
  const todayKey = getTodayKey()
  const habitsQuery = useHabits()
  const completionsQuery = useHabitCompletions(todayKey)
  const completionHistoryQuery = useHabitCompletionHistory()
  const isLoading =
    habitsQuery.isLoading ||
    completionsQuery.isLoading ||
    completionHistoryQuery.isLoading
  const habits = habitsQuery.isError ? [] : (habitsQuery.data ?? [])
  const activeHabits = habits.filter((habit) => !habit.archived)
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
  const progress =
    activeCount > 0 ? Math.round((completedCount / activeCount) * 100) : 0
  const completionHistory = completionHistoryQuery.isError
    ? []
    : (completionHistoryQuery.data ?? [])
  const streaks = calculateHabitStreaks(habits, completionHistory, todayKey)
  const bestCurrentStreak = getBestCurrentStreak(streaks)

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-primary">Today</p>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          {user?.email ? (
            <p className="text-sm text-muted-foreground">{user.email}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_18rem] lg:items-start">
        <TodayCalendar todayKey={todayKey} />
        <MotivationalQuote />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {isLoading ? (
          <>
            <DashboardMetricSkeleton />
            <DashboardMetricSkeleton />
            <DashboardMetricSkeleton />
            <Card className="h-32 animate-pulse bg-muted sm:col-span-3" />
          </>
        ) : (
          <>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Completed today</p>
              <p className="mt-2 text-3xl font-semibold">
                {completedCount}/{activeCount}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Progress</p>
              <p className="mt-2 text-3xl font-semibold">{progress}%</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">Best streak</p>
              <p className="mt-2 text-3xl font-semibold">
                {bestCurrentStreak}
              </p>
            </Card>
            <Card className="p-4 sm:col-span-3">
              <p className="text-sm text-muted-foreground">Today&apos;s focus</p>
              <p className="mt-2 text-3xl font-semibold">
                {activeCount === 0
                  ? "Start"
                  : completedCount === activeCount
                    ? "Complete"
                    : "Ready"}
              </p>
              <progress
                className="mt-4 h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
                value={progress}
                max={100}
                aria-label="Today's completion progress"
              />
            </Card>
          </>
        )}
      </div>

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
