import { useEffect, useMemo, useRef } from "react"
import { Card } from "@/components/ui/card"
import { useCelebration } from "@/components/ui/celebration"
import { ProgressDial } from "@/components/ui/progress-dial"
import { RecordBar } from "@/components/ui/record-bar"
import { StatTile } from "@/components/ui/stat-tile"
import { MotivationalQuote, TodayCalendar } from "@/features/dashboard"
import { HabitsPanel } from "@/features/habits/components/HabitsPanel"
import { getTodayKey } from "@/lib/date"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useHabitCompletionHistory,
  useHabitCompletions,
  useHabits,
} from "@/features/habits/hooks/useHabits"
import {
  calculateProtectedStreaks,
  emptyProtectedStreak,
  getStreakMilestone,
  type ProtectedStreak,
} from "@/features/habits/progression"
import { getTopLevelHabits } from "@/features/habits/routines"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { Habit } from "@/types/habit"

function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 5) return "Good night"
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

type LeadRun = { habit: Habit; streak: ProtectedStreak }

export function DashboardPage() {
  const todayKey = useMemo(() => getTodayKey(), [])
  const timeGreeting = useMemo(() => getTimeGreeting(), [])
  const { celebrate } = useCelebration()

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

  const habitsDueToday = useMemo(
    () =>
      getTopLevelHabits(habits)
        .filter((habit) => !habit.archived)
        .filter((habit) => isHabitScheduledOn(habit, todayKey)),
    [habits, todayKey],
  )
  const activeCount = habitsDueToday.length

  const completedHabitIds = useMemo(
    () =>
      new Set(
        completionsQuery.isError
          ? []
          : (completionsQuery.data ?? []).map((c) => c.habitId),
      ),
    [completionsQuery.data, completionsQuery.isError],
  )

  const completedCount = useMemo(
    () => habitsDueToday.filter((h) => completedHabitIds.has(h.id)).length,
    [habitsDueToday, completedHabitIds],
  )

  const streaks = useMemo(() => {
    const history = completionHistoryQuery.isError
      ? []
      : (completionHistoryQuery.data ?? [])
    return calculateProtectedStreaks(habits, history, todayKey)
  }, [habits, completionHistoryQuery.data, completionHistoryQuery.isError, todayKey])

  // The strongest active run drives the hero Record Line.
  const lead = useMemo<LeadRun | null>(() => {
    return getTopLevelHabits(habits)
      .filter((habit) => !habit.archived)
      .reduce<LeadRun | null>((best, habit) => {
        const streak = streaks[habit.id]
        if (!streak || streak.current === 0) return best
        if (
          !best ||
          streak.current > best.streak.current ||
          (streak.current === best.streak.current &&
            streak.best > best.streak.best)
        ) {
          return { habit, streak }
        }
        return best
      }, null)
  }, [habits, streaks])

  const leadStreak = lead?.streak ?? emptyProtectedStreak
  const goalClosed = activeCount > 0 && completedCount === activeCount
  const ratio = activeCount > 0 ? completedCount / activeCount : 0

  // Fire celebrations on transitions only — never on mount or on every render.
  const prev = useRef({ goalClosed: false, leadCurrent: 0, ready: false })
  useEffect(() => {
    if (isLoading) return
    const leadCurrent = leadStreak.current
    const snapshot = prev.current

    if (snapshot.ready) {
      if (goalClosed && !snapshot.goalClosed) {
        celebrate({
          tier: "medium",
          title: "Done for today",
          detail: `All ${activeCount} habits complete — rest up.`,
        })
      }
      if (leadCurrent > snapshot.leadCurrent) {
        const milestone = getStreakMilestone(leadCurrent)
        if (milestone) {
          celebrate({
            tier: "large",
            title: `${milestone}-day streak`,
            detail: lead?.habit.title,
          })
        }
      }
    }

    prev.current = { goalClosed, leadCurrent, ready: true }
  }, [
    isLoading,
    goalClosed,
    leadStreak.current,
    activeCount,
    celebrate,
    lead?.habit.title,
  ])

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-5 sm:py-6">
      <h1 className="sr-only">Dashboard</h1>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <Card className="flex flex-col justify-between gap-4 p-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
              Today
            </p>
            <p className="mt-1 font-display text-3xl font-semibold tracking-tight">
              {timeGreeting}
            </p>
            <div className="mt-2">
              <MotivationalQuote />
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
              {lead ? `Strongest run · ${lead.habit.title}` : "Strongest run"}
            </p>
            {lead ? (
              <RecordBar streak={leadStreak} className="mt-2" />
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                No active run yet — log a habit to start the clock.
              </p>
            )}
          </div>
        </Card>

        <Card className="flex items-center justify-center p-4">
          {isLoading ? (
            <div className="h-32 w-32 animate-pulse rounded-full bg-muted" />
          ) : (
            <ProgressDial
              ratio={ratio}
              isComplete={goalClosed}
              ariaLabel={`${completedCount} of ${activeCount} habits done today`}
              className="h-32 w-32"
            >
              <p className="font-display text-3xl font-semibold leading-none tabular-nums">
                {completedCount}
                <span className="text-muted-foreground">/{activeCount}</span>
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-label text-muted-foreground">
                {goalClosed ? "Done" : "Today"}
              </p>
            </ProgressDial>
          )}
        </Card>
      </section>

      <section className="mt-3 grid grid-cols-3 gap-3">
        <StatTile
          label="Current"
          value={leadStreak.current}
          unit="d"
          tone={leadStreak.isRecord ? "pace" : "default"}
        />
        <StatTile label="Record" value={leadStreak.best} unit="d" />
        <StatTile
          label="Freezes"
          value={leadStreak.freezeTokens}
          hint="cover a missed day"
        />
      </section>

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
