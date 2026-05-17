import { CheckCircle2, Flame, Target, TrendingUp } from "lucide-react"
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
import { isHabitScheduledOn } from "@/features/habits/schedule"
import {
  calculateHabitStreaks,
  getBestCurrentStreak,
} from "@/features/habits/streaks"

function DashboardMetricSkeleton() {
  return <Card className="h-28 animate-pulse bg-muted" />
}

type DashboardMetricCardProps = {
  label: string
  value: string | number
  icon: typeof CheckCircle2
  tone: string
}

function DashboardMetricCard({
  label,
  value,
  icon: Icon,
  tone,
}: DashboardMetricCardProps) {
  return (
    <Card className="overflow-hidden p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 text-3xl font-semibold leading-none">{value}</p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${tone}`}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  )
}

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

function getFocusLabel(activeCount: number, completedCount: number) {
  if (activeCount === 0) {
    return "Start"
  }

  if (completedCount === activeCount) {
    return "Complete"
  }

  return "Ready"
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
  const focusLabel = getFocusLabel(activeCount, completedCount)
  const completionHistory = completionHistoryQuery.isError
    ? []
    : (completionHistoryQuery.data ?? [])
  const streaks = calculateHabitStreaks(habits, completionHistory, todayKey)
  const bestCurrentStreak = getBestCurrentStreak(streaks)

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-5 sm:py-7">
      <h1 className="sr-only">Dashboard</h1>

      <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)] gap-3">
        <Card className="min-h-24 border-primary/20 bg-primary/5 p-4 sm:min-h-28 sm:p-5">
          <div className="flex h-full flex-col justify-between gap-4 sm:gap-6">
            <p className="text-base font-semibold text-primary sm:text-lg">
              {timeGreeting}
            </p>
            <p className="max-w-64 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
              Keep today simple. Finish what matters and let the streak follow.
            </p>
          </div>
        </Card>
        <MotivationalQuote />
      </div>

      <TodayCalendar todayKey={todayKey} />

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {isLoading ? (
          <>
            <DashboardMetricSkeleton />
            <DashboardMetricSkeleton />
            <DashboardMetricSkeleton />
            <Card className="h-32 animate-pulse bg-muted sm:col-span-3" />
          </>
        ) : (
          <>
            <DashboardMetricCard
              label="Completed today"
              value={`${completedCount}/${activeCount}`}
              icon={CheckCircle2}
              tone="bg-primary/10 text-primary"
            />
            <DashboardMetricCard
              label="Progress"
              value={`${progress}%`}
              icon={TrendingUp}
              tone="bg-sky-500/10 text-sky-600 dark:text-sky-400"
            />
            <DashboardMetricCard
              label="Best streak"
              value={bestCurrentStreak}
              icon={Flame}
              tone="bg-amber-500/10 text-amber-600 dark:text-amber-400"
            />
            <Card className="sm:col-span-3">
              <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-violet-500/10 text-violet-600 dark:text-violet-400"
                    aria-hidden="true"
                  >
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Today&apos;s focus
                    </p>
                    <p className="mt-2 text-3xl font-semibold leading-none">
                      {focusLabel}
                    </p>
                  </div>
                </div>
                <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                  {activeCount === 0
                    ? "Create a habit to start tracking your daily routine."
                    : completedCount === activeCount
                      ? "Every scheduled habit is complete for today."
                      : `${activeCount - completedCount} habit${
                          activeCount - completedCount === 1 ? "" : "s"
                        } left for today.`}
                </p>
              </div>
              <progress
                className="h-2 w-full overflow-hidden rounded-b-lg [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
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
