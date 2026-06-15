import { useMemo } from "react"
import { Card } from "@/components/ui/card"
import { getTodayKey } from "@/lib/date"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useHabitCompletionHistory,
  useHabits,
} from "@/features/habits/hooks/useHabits"
import { getTopLevelHabits } from "@/features/habits/routines"
import { calculateProtectedStreaks } from "@/features/habits/progression"
import { CompletionHeatmap } from "@/features/statistics/components/CompletionHeatmap"
import { HabitSpotlightList } from "@/features/statistics/components/HabitSpotlightList"
import { StatsHeroPanel } from "@/features/statistics/components/StatsHeroPanel"
import { SummaryCard } from "@/features/statistics/components/SummaryCard"
import { WeekdayRhythmChart } from "@/features/statistics/components/WeekdayRhythmChart"
import {
  buildCompletionHeatmap,
  buildCompletionSummary,
  buildDailyTrend,
  buildHabitInsights,
  buildStreakOverview,
  buildWeekdayRhythm,
} from "@/features/statistics"

export function StatisticsPage() {
  const todayKey = useMemo(() => getTodayKey(), [])
  const habitsQuery = useHabits()
  const completionHistoryQuery = useHabitCompletionHistory()

  const isLoading = habitsQuery.isLoading || completionHistoryQuery.isLoading
  const error = habitsQuery.error ?? completionHistoryQuery.error

  const habits = useMemo(
    () => (habitsQuery.isError ? [] : (habitsQuery.data ?? [])),
    [habitsQuery.data, habitsQuery.isError],
  )

  const activeHabits = useMemo(() => {
    const topLevelHabits = getTopLevelHabits(habits)
    return topLevelHabits.filter((habit) => !habit.archived)
  }, [habits])

  const completions = useMemo(
    () => (completionHistoryQuery.isError ? [] : (completionHistoryQuery.data ?? [])),
    [completionHistoryQuery.data, completionHistoryQuery.isError],
  )

  const streaks = useMemo(
    () => calculateProtectedStreaks(activeHabits, completions, todayKey),
    [activeHabits, completions, todayKey],
  )

  const streakOverview = useMemo(() => buildStreakOverview(streaks), [streaks])

  const weeklySummary = useMemo(
    () => buildCompletionSummary("Weekly completion", activeHabits, completions, 7, todayKey),
    [activeHabits, completions, todayKey],
  )

  const monthlySummary = useMemo(
    () => buildCompletionSummary("Monthly completion", activeHabits, completions, 30, todayKey),
    [activeHabits, completions, todayKey],
  )

  const trend = useMemo(
    () => buildDailyTrend(activeHabits, completions, 30, todayKey),
    [activeHabits, completions, todayKey],
  )

  const heatmap = useMemo(
    () => buildCompletionHeatmap(activeHabits, completions, 30, todayKey),
    [activeHabits, completions, todayKey],
  )

  const weekdayRhythm = useMemo(
    () => buildWeekdayRhythm(activeHabits, completions, 30, todayKey),
    [activeHabits, completions, todayKey],
  )

  const habitInsights = useMemo(
    () => buildHabitInsights(activeHabits, completions, streaks, 30, todayKey),
    [activeHabits, completions, streaks, todayKey],
  )

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-12 pt-4 sm:py-5">
      <div className="border-b border-border pb-3">
        <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
          Progress
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Statistics
        </h1>
      </div>

      {isLoading ? (
        <div className="mt-4 space-y-3" aria-label="Loading statistics">
          <Card className="h-56 animate-pulse bg-muted" />
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <Card className="h-52 animate-pulse bg-muted" />
            <Card className="h-52 animate-pulse bg-muted" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <Card key={item} className="h-24 animate-pulse bg-muted" />
            ))}
          </div>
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
        <div className="mt-3 space-y-3">
          <StatsHeroPanel
            monthlySummary={monthlySummary}
            streakOverview={streakOverview}
            trend={trend}
            weeklySummary={weeklySummary}
          />

          <section className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <CompletionHeatmap days={heatmap} />
            <WeekdayRhythmChart items={weekdayRhythm} />
          </section>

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

          <section className="space-y-2">
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <h2 className="font-mono text-xs uppercase tracking-label text-muted-foreground">
                Habit spotlights
              </h2>
              <p className="font-mono text-[11px] text-muted-foreground">
                Last 30 days
              </p>
            </div>
            <HabitSpotlightList items={habitInsights} />
          </section>
        </div>
      ) : null}
    </main>
  )
}
