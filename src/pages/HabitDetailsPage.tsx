import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { HabitDialog } from "@/features/habits/components/HabitDialog"
import type { HabitInput } from "@/features/habits/api"
import { addDays, getTodayKey, parseDateKey } from "@/lib/date"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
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
import { getRoutineItems, getRoutineLabel } from "@/features/habits/routines"
import {
  calculateProtectedStreak,
  emptyProtectedStreak,
} from "@/features/habits/progression"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"
import type { Habit, HabitCompletion } from "@/types/habit"

const monthFormatter = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
})

// One accent: burnt-orange working. Completion always reads orange.
const accent = {
  solid: "bg-working text-working-foreground",
  border: "border-working text-working",
} as const

type MonthDay = {
  date: Date
  dateKey: string
  dayOfMonth: number
  isCurrentMonth: boolean
}

function getMonthGrid(monthDate: Date) {
  const firstDay = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
  const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0)
  const firstWeekday = firstDay.getDay()
  const startOffset = firstWeekday === 0 ? -6 : 1 - firstWeekday
  const startDate = addDays(firstDay, startOffset)
  const grid: MonthDay[] = []

  for (let index = 0; index < 42; index += 1) {
    const date = addDays(startDate, index)

    grid.push({
      date,
      dateKey: getTodayKey(date),
      dayOfMonth: date.getDate(),
      isCurrentMonth: date.getMonth() === monthDate.getMonth(),
    })
  }

  const lastVisibleDay = grid[grid.length - 1]

  if (
    lastVisibleDay.date > lastDay &&
    grid.slice(35).every((day) => !day.isCurrentMonth)
  ) {
    return grid.slice(0, 35)
  }

  return grid
}

function getCompletedKeys(habit: Habit, completions: HabitCompletion[]) {
  return new Set(
    completions
      .filter((completion) => completion.habitId === habit.id)
      .map((completion) => completion.completedOn),
  )
}

function buildHabitRate(
  habit: Habit,
  completionKeys: Set<string>,
  startKey: string,
  endKey: string,
) {
  let expected = 0
  let completed = 0

  for (
    let date = parseDateKey(startKey);
    getTodayKey(date) <= endKey;
    date = addDays(date, 1)
  ) {
    const dateKey = getTodayKey(date)

    if (!isHabitScheduledOn(habit, dateKey)) continue

    expected += 1

    if (completionKeys.has(dateKey)) {
      completed += 1
    }
  }

  return {
    completed,
    expected,
    percentage: expected > 0 ? Math.round((completed / expected) * 100) : 0,
  }
}

function getRollingRate(
  habit: Habit,
  completionKeys: Set<string>,
  dayCount: number,
  todayKey: string,
) {
  const startKey = getTodayKey(addDays(parseDateKey(todayKey), -(dayCount - 1)))

  return buildHabitRate(habit, completionKeys, startKey, todayKey)
}

type StatCardProps = {
  label: string
  value: string | number
  detail: string
  accentClassName?: string
}

function StatCard({ accentClassName, detail, label, value }: StatCardProps) {
  return (
    <Card className="rounded-stat border-0 p-3.5 shadow-stat">
      <p className="text-[11px] font-semibold uppercase tracking-[0.4px] text-foreground/50">
        {label}
      </p>
      <p
        className={cn(
          "mt-1.5 text-[25px] font-bold leading-none tabular-nums tracking-[-0.8px]",
          accentClassName,
        )}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[12px] text-foreground/50">{detail}</p>
    </Card>
  )
}

export function HabitDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [actionError, setActionError] = useState<string | null>(null)
  const todayKey = getTodayKey()
  const [visibleMonth, setVisibleMonth] = useState(() => parseDateKey(todayKey))
  const habitsQuery = useHabits()
  const completionHistoryQuery = useHabitCompletionHistory()
  const updateHabit = useUpdateHabit()
  const deleteHabit = useDeleteHabit()
  const habits = useMemo(
    () => (habitsQuery.isError ? [] : (habitsQuery.data ?? [])),
    [habitsQuery.isError, habitsQuery.data],
  )
  const completions = useMemo(
    () =>
      completionHistoryQuery.isError
        ? []
        : (completionHistoryQuery.data ?? []),
    [completionHistoryQuery.isError, completionHistoryQuery.data],
  )
  const habit = habits.find((item) => item.id === id)
  const habitId = habit?.id
  const isLoading = habitsQuery.isLoading || completionHistoryQuery.isLoading
  const queryError = habitsQuery.error ?? completionHistoryQuery.error
  const isMutating = updateHabit.isPending || deleteHabit.isPending

  const routineItems = useMemo(
    () => (habitId ? getRoutineItems(habits, habitId) : []),
    [habits, habitId],
  )
  const routineLabel = useMemo(
    () => (habit ? getRoutineLabel(habit) : null),
    [habit],
  )
  const habitCompletions = useMemo(
    () =>
      habitId
        ? completions.filter((completion) => completion.habitId === habitId)
        : [],
    [completions, habitId],
  )
  const completionKeys = useMemo(
    () => (habit ? getCompletedKeys(habit, completions) : new Set<string>()),
    [habit, completions],
  )
  const monthGrid = useMemo(() => getMonthGrid(visibleMonth), [visibleMonth])

  const { monthRate, streak, rollingRates } = useMemo(() => {
    const emptyRate = { completed: 0, expected: 0, percentage: 0 }

    if (!habit) {
      return {
        monthRate: emptyRate,
        streak: emptyProtectedStreak,
        rollingRates: [
          { label: "7 Days", rate: emptyRate },
          { label: "30 Days", rate: emptyRate },
          { label: "90 Days", rate: emptyRate },
        ],
      }
    }

    const firstMonthKey = getTodayKey(
      new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1),
    )
    const lastMonthKey = getTodayKey(
      new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0),
    )
    const mRate = buildHabitRate(
      habit,
      completionKeys,
      firstMonthKey,
      lastMonthKey > todayKey ? todayKey : lastMonthKey,
    )
    const s = calculateProtectedStreak(habit, habitCompletions, todayKey)
    const rRates = [
      {
        label: "7 Days",
        rate: getRollingRate(habit, completionKeys, 7, todayKey),
      },
      {
        label: "30 Days",
        rate: getRollingRate(habit, completionKeys, 30, todayKey),
      },
      {
        label: "90 Days",
        rate: getRollingRate(habit, completionKeys, 90, todayKey),
      },
    ]

    return { monthRate: mRate, streak: s, rollingRates: rRates }
  }, [habit, completionKeys, visibleMonth, todayKey, habitCompletions])

  async function handleUpdate(selectedHabit: Habit, input: HabitInput) {
    setActionError(null)

    try {
      await updateHabit.mutateAsync({ habitId: selectedHabit.id, input })
    } catch (error) {
      setActionError(getHabitErrorMessage(error))
      throw error
    }
  }

  function handleDelete(selectedHabit: Habit) {
    const confirmed = window.confirm(
      `Delete "${selectedHabit.title}"? This also removes its completion history.`,
    )

    if (!confirmed) return

    setActionError(null)
    deleteHabit.mutate(selectedHabit.id, {
      onSuccess: () => navigate(routes.newHabit, { replace: true }),
      onError: (error) => setActionError(getHabitErrorMessage(error)),
    })
  }

  function changeMonth(amount: number) {
    setVisibleMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + amount, 1),
    )
  }

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-2xl px-5 pb-28 pt-8 sm:pt-10">
        <Card className="h-96 animate-pulse bg-muted" />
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
      <main className="mx-auto w-full max-w-2xl px-5 pb-28 pt-8 sm:pt-10">
        <Button asChild type="button" variant="ghost" className="-ml-3">
          <Link to={routes.newHabit}>
            <ArrowLeft className="h-4 w-4" />
            Habits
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
      <main className="mx-auto w-full max-w-2xl px-5 pb-28 pt-8 sm:pt-10">
        <Button asChild type="button" variant="ghost" className="-ml-3">
          <Link to={routes.newHabit}>
            <ArrowLeft className="h-4 w-4" />
            Habits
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

  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-28 pt-8 sm:pt-10">
      <div className="flex items-center justify-between gap-3">
        <Button asChild type="button" variant="ghost" className="-ml-3">
          <Link to={routes.newHabit}>
            <ArrowLeft className="h-4 w-4" />
            Habits
          </Link>
        </Button>

        <div className="flex gap-2">
          <HabitDialog
            habit={habit}
            routineItems={routineItems}
            title="Edit habit"
            description="Update this habit's name, color, icon, and schedule."
            submitLabel="Save changes"
            isSubmitting={updateHabit.isPending}
            onSubmit={(input) => handleUpdate(habit, input)}
            trigger={
              <Button
                type="button"
                size="icon"
                variant="secondary"
                disabled={isMutating}
                aria-label={`Edit ${habit.title}`}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            type="button"
            size="icon"
            variant="secondary"
            disabled={isMutating}
            aria-label={`Delete ${habit.title}`}
            onClick={() => handleDelete(habit)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      <header className="mt-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-foreground/50">
          {routineLabel ?? getHabitScheduleLabel(habit.scheduleDays)}
        </p>
        <h1 className="mt-1 text-[30px] font-bold tracking-[-1px]">
          {habit.title}
        </h1>
        {habit.description ? (
          <p className="mt-2 max-w-2xl text-[14px] text-foreground/50">
            {habit.description}
          </p>
        ) : null}
        <div className="mt-4 max-w-md">
          <div className="h-2 w-full overflow-hidden rounded-full bg-quiet">
            <div
              className="h-full rounded-full bg-working"
              style={{
                width: `${streak.best > 0 ? Math.min(100, (streak.current / streak.best) * 100) : 0}%`,
              }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[12px] tabular-nums">
            <span
              className={cn(
                streak.isRecord ? "text-working-text" : "text-foreground/50",
              )}
            >
              {streak.current}d current
            </span>
            <span
              className={cn(
                streak.isRecord
                  ? "font-semibold uppercase tracking-[0.4px] text-working-text"
                  : "text-foreground/50",
              )}
            >
              {streak.isRecord
                ? "new best"
                : streak.recordToBeat > 0
                  ? `record ${streak.recordToBeat}d`
                  : "first run"}
            </span>
          </div>
        </div>
      </header>

      {actionError ? (
        <div className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {actionError}
        </div>
      ) : null}

      <Card className="mt-6 rounded-hero border-0 p-4 shadow-stat sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-center text-[18px] font-bold tracking-[-0.3px]">
            {monthFormatter.format(visibleMonth)}
          </h2>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-7 gap-2 text-center">
          {weekDays.map((day) => (
            <p
              key={day.value}
              className="text-[11px] font-semibold uppercase tracking-[0.4px] text-foreground/[0.34]"
            >
              {day.shortLabel.slice(0, 1)}
            </p>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-7 gap-2">
          {monthGrid.map((day) => {
            const isScheduled = isHabitScheduledOn(habit, day.dateKey)
            const isCompleted = completionKeys.has(day.dateKey)
            const isToday = day.dateKey === todayKey
            const isFuture = day.dateKey > todayKey

            return (
              <div
                key={day.dateKey}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-md border text-sm font-semibold tabular-nums sm:text-base",
                  isCompleted
                    ? cn("border-transparent", accent.solid)
                    : isToday
                      ? cn("border-2 bg-transparent", accent.border)
                      : "border-transparent bg-transparent text-foreground",
                  !day.isCurrentMonth && "text-muted-foreground/30",
                  day.isCurrentMonth &&
                    isScheduled &&
                    !isCompleted &&
                    !isToday &&
                    !isFuture &&
                    "text-foreground",
                  day.isCurrentMonth &&
                    isScheduled &&
                    !isCompleted &&
                    isFuture &&
                    "text-muted-foreground/40",
                  day.isCurrentMonth &&
                    !isScheduled &&
                    !isCompleted &&
                    "text-muted-foreground/40",
                )}
                aria-label={`${day.dayOfMonth}: ${
                  isCompleted
                    ? "completed"
                    : isScheduled
                      ? "not completed"
                      : "not scheduled"
                }`}
              >
                {day.dayOfMonth}
              </div>
            )
          })}
        </div>
      </Card>

      <section
        className="mt-4 grid gap-3 sm:grid-cols-3"
        aria-label="Monthly stats"
      >
        <StatCard
          label="This month"
          value={`${monthRate.completed}/${monthRate.expected}`}
          detail="days completed"
        />
        <StatCard
          label="Current streak"
          value={streak.current}
          detail="days"
          accentClassName={streak.isRecord ? "text-working-text" : undefined}
        />
        <StatCard label="Record" value={streak.best} detail="days" />
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-bold tracking-[-0.4px]">
          Success rate
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {rollingRates.map(({ label, rate }) => (
            <StatCard
              key={label}
              label={label}
              value={`${rate.percentage}%`}
              detail="success"
            />
          ))}
        </div>
      </section>

      {isMutating ? (
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving changes
        </div>
      ) : null}
    </main>
  )
}
