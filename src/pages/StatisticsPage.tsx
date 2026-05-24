import { Card } from "@/components/ui/card"
import { getTodayKey } from "@/features/habits/date"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useHabitCompletionHistory,
  useHabits,
} from "@/features/habits/hooks/useHabits"
import { getTopLevelHabits } from "@/features/habits/routines"
import { calculateHabitStreaks } from "@/features/habits/streaks"
import { CompletionSummaryList } from "@/features/statistics/components/CompletionSummaryList"
import { HabitConsistencyList } from "@/features/statistics/components/HabitConsistencyList"
import { SummaryCard } from "@/features/statistics/components/SummaryCard"
import {
  buildCompletionSummary,
  buildHabitConsistency,
  buildStreakOverview,
} from "@/features/statistics"

export function StatisticsPage() {
  const todayKey = getTodayKey()
  const habitsQuery = useHabits()
  const completionHistoryQuery = useHabitCompletionHistory()
  const habits = habitsQuery.isError ? [] : (habitsQuery.data ?? [])
  const topLevelHabits = getTopLevelHabits(habits)
  const activeHabits = topLevelHabits.filter((habit) => !habit.archived)
  const completions = completionHistoryQuery.isError
    ? []
    : (completionHistoryQuery.data ?? [])
  const isLoading = habitsQuery.isLoading || completionHistoryQuery.isLoading
  const error = habitsQuery.error ?? completionHistoryQuery.error
  const streaks = calculateHabitStreaks(activeHabits, completions, todayKey)
  const streakOverview = buildStreakOverview(streaks)
  const completionSummaries = [
    buildCompletionSummary(
      "Weekly completion",
      topLevelHabits,
      completions,
      7,
      todayKey,
    ),
    buildCompletionSummary(
      "Monthly completion",
      topLevelHabits,
      completions,
      30,
      todayKey,
    ),
  ]
  const consistency = buildHabitConsistency(
    topLevelHabits,
    completions,
    30,
    todayKey,
  )

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">Progress</p>
        <h1 className="text-3xl font-semibold">Statistics</h1>
        <p className="text-sm text-muted-foreground">
          Weekly and monthly rhythm across your active habits.
        </p>
      </div>

      {isLoading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} className="h-28 animate-pulse bg-muted" />
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
          {getHabitErrorMessage(error)}
        </div>
      ) : null}

      {!isLoading && !error && activeHabits.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm font-medium">No active habits yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Create habits from the dashboard to unlock statistics.
          </p>
        </div>
      ) : null}

      {!isLoading && !error && activeHabits.length > 0 ? (
        <div className="mt-6 space-y-8">
          <CompletionSummaryList summaries={completionSummaries} />

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard
              label="Active streaks"
              value={String(streakOverview.activeStreaks)}
              detail="Habits currently in motion"
            />
            <SummaryCard
              label="Best current"
              value={String(streakOverview.bestCurrent)}
              detail="Longest active run"
            />
            <SummaryCard
              label="Best all-time"
              value={String(streakOverview.bestLongest)}
              detail="Top streak recorded"
            />
            <SummaryCard
              label="Streak total"
              value={String(streakOverview.currentTotal)}
              detail="Current streaks combined"
            />
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="text-xl font-semibold">Habit consistency</h2>
              <p className="text-sm text-muted-foreground">
                Completion rate over the last 30 days.
              </p>
            </div>
            <HabitConsistencyList items={consistency} />
          </section>
        </div>
      ) : null}
    </main>
  )
}
