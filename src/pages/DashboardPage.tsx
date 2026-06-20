import { Flame, Star } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { useCelebration } from "@/components/ui/celebration-context"
import { ErrorBanner } from "@/components/ui/error-banner"
import { ProgressDial } from "@/components/ui/progress-dial"
import { LevelUpToast } from "@/features/progress/components/LevelUpToast"
import { LevelWidget } from "@/features/progress/components/LevelWidget"
import { useLevelUpWatcher } from "@/features/progress/useLevelUpWatcher"
import { StreakStat } from "@/features/dashboard/components/StreakStat"
import { HabitsPanel } from "@/features/habits/components/HabitsPanel"
import { useTimeGreeting } from "@/hooks/useTimeGreeting"
import { useTodayKey } from "@/hooks/useTodayKey"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useHabitCompletionHistory,
  useHabitCompletions,
  useHabits,
} from "@/features/habits/hooks/useHabits"
import {
  calculateProtectedStreaks,
  countXpEligibleCompletions,
  getLevelProgress,
  getStreakMilestone,
  xpFromCompletionCount,
  type ProtectedStreak,
} from "@/features/habits/progression"
import { getTopLevelHabits } from "@/features/habits/routines"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import type { Habit } from "@/types/habit"

function getStatus(completed: number, active: number) {
  if (active === 0) {
    return { title: "Nothing today", pill: "Nothing scheduled" }
  }
  const remaining = active - completed
  if (remaining === 0) {
    return { title: "Day complete", pill: "All done" }
  }
  const ratio = completed / active
  const title =
    ratio >= 0.6 ? "Almost there" : ratio >= 0.3 ? "Keep going" : "Let's begin"
  return {
    title,
    pill: `${remaining} habit${remaining === 1 ? "" : "s"} to go`,
  }
}

type LeadRun = { habit: Habit; streak: ProtectedStreak }

export function DashboardPage() {
  const todayKey = useTodayKey()
  // Greeting tracks the time of day and stays live across iOS suspend/resume
  // (see useTimeGreeting). The date label only turns over at midnight — exactly
  // when todayKey changes — so it recomputes on that key alone.
  const greeting = useTimeGreeting()
  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        month: "short",
        day: "numeric",
      }).format(new Date()),
    // new Date() isn't reactive; todayKey is the intentional midnight-rollover trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todayKey],
  )
  const { celebrate } = useCelebration()

  const habitsQuery = useHabits()
  const completionsQuery = useHabitCompletions(todayKey)
  const completionHistoryQuery = useHabitCompletionHistory()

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
  }, [
    habits,
    completionHistoryQuery.data,
    completionHistoryQuery.isError,
    todayKey,
  ])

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

  const currentBest = lead?.streak.current ?? 0

  // The habit that holds the all-time record, found the same top-level way as
  // `lead` so both cards name a real habit (and never read as a total).
  const record = useMemo<LeadRun | null>(() => {
    return getTopLevelHabits(habits)
      .filter((habit) => !habit.archived)
      .reduce<LeadRun | null>((best, habit) => {
        const streak = streaks[habit.id]
        if (!streak || streak.best === 0) return best
        if (!best || streak.best > best.streak.best) return { habit, streak }
        return best
      }, null)
  }, [habits, streaks])
  const recordBest = record?.streak.best ?? 0

  const goalClosed = activeCount > 0 && completedCount === activeCount
  const ratio = activeCount > 0 ? completedCount / activeCount : 0
  const status = getStatus(completedCount, activeCount)
  const completionTotal = useMemo(() => {
    const history = completionHistoryQuery.isError
      ? []
      : (completionHistoryQuery.data ?? [])
    return countXpEligibleCompletions(habits, history)
  }, [habits, completionHistoryQuery.data, completionHistoryQuery.isError])
  const levelProgress = getLevelProgress(xpFromCompletionCount(completionTotal))

  const [levelPanelOpen, setLevelPanelOpen] = useState(false)
  const { levelUpEvent } = useLevelUpWatcher({
    currentLevel: levelProgress.level,
    ready: !habitsQuery.isLoading && completionHistoryQuery.isSuccess,
    onViewReward: () => setLevelPanelOpen(true),
  })

  // Celebrations on transitions only.
  const leadCurrent = lead?.streak.current ?? 0
  const leadTitle = lead?.habit.title
  const prev = useRef({ goalClosed: false, leadCurrent: 0, ready: false })
  useEffect(() => {
    if (habitsQuery.isLoading) return
    const snapshot = prev.current
    if (snapshot.ready) {
      if (goalClosed && !snapshot.goalClosed) {
        celebrate({
          tier: "medium",
          title: "Day complete",
          detail: `All ${activeCount} habits done.`,
        })
      }
      if (leadCurrent > snapshot.leadCurrent) {
        const milestone = getStreakMilestone(leadCurrent)
        if (milestone) {
          celebrate({
            tier: "large",
            title: `${milestone}-day streak`,
            detail: leadTitle,
          })
        }
      }
    }
    prev.current = { goalClosed, leadCurrent, ready: true }
  }, [
    habitsQuery.isLoading,
    goalClosed,
    leadCurrent,
    leadTitle,
    activeCount,
    celebrate,
  ])

  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-32 pt-screen-safe">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[14px] text-foreground/50">{dateLabel}</p>
          <h1 className="mt-0.5 text-[27px] font-bold tracking-[-0.8px]">
            {greeting}
          </h1>
        </div>
        <LevelWidget
          progress={levelProgress}
          completionCount={completionTotal}
          open={levelPanelOpen}
          onOpenChange={setLevelPanelOpen}
        />
      </div>

      <LevelUpToast event={levelUpEvent} />

      <section className="mt-5 flex items-center gap-5 rounded-hero bg-surface p-[22px] shadow-hero">
        <ProgressDial
          ratio={ratio}
          isComplete={goalClosed}
          ariaLabel={`${completedCount} of ${activeCount} habits done today`}
          className="h-[132px] w-[132px] shrink-0"
        >
          <span className="text-[30px] font-bold tracking-[-1.5px] tabular-nums">
            {completedCount}
            <span className="text-[21px] text-foreground/[0.34]">
              /{activeCount}
            </span>
          </span>
        </ProgressDial>

        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-foreground/50">
            Today&apos;s progress
          </p>
          <p className="mt-1 text-[23px] font-bold tracking-[-0.6px]">
            {status.title}
          </p>
          <span className="mt-2.5 inline-flex rounded-full bg-quiet px-3.5 py-[7px] text-[13.5px] font-semibold text-foreground/50">
            {status.pill}
          </span>
        </div>
      </section>

      <section className="mt-3 grid grid-cols-2 gap-3">
        <StreakStat
          icon={Flame}
          tone="working"
          label="Current streak"
          value={currentBest}
          caption={lead ? lead.habit.title : "No streak active yet"}
        />
        <StreakStat
          icon={Star}
          tone="reward"
          label="Best streak"
          value={recordBest}
          caption={record ? record.habit.title : "No streak yet"}
        />
      </section>

      {completionsQuery.isError || completionHistoryQuery.isError ? (
        <ErrorBanner className="mt-4">
          {getHabitErrorMessage(
            completionsQuery.error ?? completionHistoryQuery.error,
          )}
        </ErrorBanner>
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
