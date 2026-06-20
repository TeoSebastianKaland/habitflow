import {
  ChevronRight,
  Flame,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react"
import { Reorder, useDragControls } from "framer-motion"
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ErrorBanner } from "@/components/ui/error-banner"
import { ProgressDial } from "@/components/ui/progress-dial"
import { calculateProtectedStreak } from "@/features/habits/progression"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useAuth } from "@/features/auth"
import { HabitDialog } from "@/features/habits/components/HabitDialog"
import type { HabitInput } from "@/features/habits/api"
import { addDays, getStartOfWeek, getTodayKey, parseDateKey } from "@/lib/date"
import { useTodayKey } from "@/hooks/useTodayKey"
import { getCompletionKeySet } from "@/lib/calendar"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  useCreateHabit,
  useDeleteHabit,
  useHabitCompletionHistory,
  useHabits,
  useReorderHabits,
  useUpdateHabit,
} from "@/features/habits/hooks/useHabits"
import { gentle } from "@/lib/motion"
import {
  getHabitScheduleLabel,
  isHabitScheduledOn,
  weekDays,
} from "@/features/habits/schedule"
import {
  getRoutineItems,
  getRoutineLabel,
  getTopLevelHabits,
} from "@/features/habits/routines"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"
import type { Habit, HabitCompletion } from "@/types/habit"

function getWeekDays(todayKey: string) {
  const monday = getStartOfWeek(parseDateKey(todayKey))

  return weekDays.map((weekDay, index) => {
    const date = addDays(monday, index)
    return {
      ...weekDay,
      date,
      dateKey: getTodayKey(date),
      dayOfMonth: date.getDate(),
    }
  })
}

function getHabitCompletionsForWeek(
  habit: Habit,
  completions: HabitCompletion[],
  week: ReturnType<typeof getWeekDays>,
) {
  const completionKeys = getCompletionKeySet(habit, completions)
  const scheduledDays = week.filter((day) =>
    isHabitScheduledOn(habit, day.dateKey),
  )
  const completedDays = scheduledDays.filter((day) =>
    completionKeys.has(day.dateKey),
  )

  return {
    completionKeys,
    completed: completedDays.length,
    expected: scheduledDays.length,
    percentage:
      scheduledDays.length > 0
        ? Math.round((completedDays.length / scheduledDays.length) * 100)
        : 0,
  }
}

type HabitOverviewCardProps = {
  habit: Habit
  routineItems: Habit[]
  completions: HabitCompletion[]
  isBusy: boolean
  todayKey: string
  week: ReturnType<typeof getWeekDays>
  /** Optional grip rendered at the row's leading edge to start a drag. */
  dragHandle?: ReactNode
  onDelete: (habit: Habit) => void
  onUpdate: (habit: Habit, input: HabitInput) => Promise<void>
}

// Stable reference for habits with no routine items, so it never invalidates
// the memoized card.
const EMPTY_HABITS: Habit[] = []

const HabitOverviewCard = memo(function HabitOverviewCard({
  completions,
  habit,
  routineItems,
  isBusy,
  todayKey,
  week,
  dragHandle,
  onDelete,
  onUpdate,
}: HabitOverviewCardProps) {
  // Derived per-card stats are non-trivial (a streak walk from creation date),
  // so memoize them on the inputs that actually affect the result rather than
  // recomputing on every parent re-render (e.g. while a mutation is pending).
  const { weeklyStats, streak } = useMemo(() => {
    const habitCompletions = completions.filter(
      (completion) => completion.habitId === habit.id,
    )
    return {
      weeklyStats: getHabitCompletionsForWeek(habit, completions, week),
      streak: calculateProtectedStreak(habit, habitCompletions, todayKey),
    }
  }, [habit, completions, week, todayKey])
  const routineLabel = getRoutineLabel(habit)
  const perfect = weeklyStats.percentage === 100
  const Icon = getHabitIcon(habit.icon)
  const color = getHabitColor(habit.color)

  return (
    <Card className="relative min-w-0 rounded-stat border-0 p-3.5 shadow-stat transition-colors">
      {/* Quiet affordance floating just outside the card's right edge,
          vertically centred, that the row opens the habit's stats. Neutral
          grey so completion (working orange) stays the only strong accent.
          The title is the primary link, so this mouse shortcut stays out of
          the tab order and the a11y tree. */}
      <Link
        to={routes.habitDetails(habit.id)}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute left-full top-1/2 ml-4 -translate-y-1/2 text-foreground/30 transition-colors hover:text-foreground/55"
      >
        <ChevronRight className="h-4 w-4" />
      </Link>

      <div className="flex items-center gap-3">
        {dragHandle}
        <Link
          to={routes.habitDetails(habit.id)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Open stats for ${habit.title}`}
        >
          {/* The habit's chosen colour + icon — its identity, tinted softly so
              completion (working orange) stays the only strong accent. */}
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${color.hex}1f`, color: color.hex }}
            aria-hidden="true"
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[15.5px] font-bold leading-tight tracking-[-0.3px]">
              {habit.title}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.4px] text-foreground/45">
              <span className="truncate">
                {routineLabel ?? getHabitScheduleLabel(habit.scheduleDays)}
                {routineItems.length > 0
                  ? ` · ${routineItems.length} habits`
                  : ""}
              </span>
              {streak.current > 0 ? (
                <span
                  className={cn(
                    "flex shrink-0 items-center gap-0.5 tabular-nums",
                    streak.isRecord ? "text-reward" : "text-working-deep",
                  )}
                  title={`${streak.current}-day streak`}
                >
                  <Flame className="h-3 w-3" />
                  {streak.current}
                </span>
              ) : null}
            </div>
          </div>
        </Link>

        <ProgressDial
          ratio={weeklyStats.percentage / 100}
          isComplete={perfect}
          ariaLabel={`${weeklyStats.percentage}% completed this week`}
          className="h-11 w-11 shrink-0"
        >
          <span
            className={cn(
              "text-[13px] font-bold leading-none tabular-nums tracking-[-0.4px]",
              perfect ? "text-working-text" : "text-foreground",
            )}
          >
            {weeklyStats.percentage}
            <span className="text-[9px] text-foreground/40">%</span>
          </span>
        </ProgressDial>

        <div className="flex shrink-0 flex-col gap-0.5">
          <HabitDialog
            habit={habit}
            routineItems={routineItems}
            title="Edit habit"
            description="Update this habit's name, colour, icon, and schedule."
            submitLabel="Save changes"
            isSubmitting={isBusy}
            onSubmit={(input) => onUpdate(habit, input)}
            trigger={
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={isBusy}
                aria-label={`Edit ${habit.title}`}
                className="size-7 text-foreground/40 hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            disabled={isBusy}
            aria-label={`Delete ${habit.title}`}
            onClick={() => onDelete(habit)}
            className="size-7 text-foreground/40 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Full-width week strip — one tactile cell per day fills the card and
          gives each row rhythm. Completed days carry a check, today is ringed. */}
      <div className="mt-3.5 flex gap-1.5" role="group" aria-label="This week">
        {week.map((day) => {
          const isScheduled = isHabitScheduledOn(habit, day.dateKey)
          const isCompleted = weeklyStats.completionKeys.has(day.dateKey)
          const isToday = day.dateKey === todayKey

          return (
            <div
              key={day.dateKey}
              className="flex min-w-0 flex-1 flex-col items-center gap-1"
            >
              <span
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-[0.3px]",
                  isToday ? "text-working-deep" : "text-foreground/30",
                )}
              >
                {day.shortLabel.slice(0, 1)}
              </span>
              <div
                className={cn(
                  "flex h-8 w-full items-center justify-center rounded-lg transition-colors",
                  isCompleted
                    ? "bg-working text-working-foreground"
                    : isToday
                      ? "bg-working-soft ring-1 ring-inset ring-working/40"
                      : isScheduled
                        ? "bg-quiet"
                        : "bg-quiet/40",
                )}
                role="img"
                aria-label={`${day.shortLabel} ${day.dayOfMonth}: ${
                  isCompleted
                    ? "completed"
                    : isScheduled
                      ? "not completed"
                      : "not scheduled"
                }`}
              />
            </div>
          )
        })}
      </div>

      {routineItems.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {routineItems.map((item) => (
            <span
              key={item.id}
              className="min-w-0 max-w-full truncate rounded-full bg-quiet px-2.5 py-0.5 text-[11px] font-medium text-foreground/55"
            >
              {item.title}
            </span>
          ))}
        </div>
      ) : null}
    </Card>
  )
})

type ReorderableHabitCardProps = Omit<HabitOverviewCardProps, "dragHandle"> & {
  /** Fired once per drag gesture, when the pointer is released. */
  onDragEnd: () => void
}

// One drag-controlled card. `dragListener={false}` means the row only moves
// when the grip is pressed — taps on the title/edit/delete and vertical
// page scrolling elsewhere on the card keep working untouched (critical on
// touch/iOS, where a whole-card listener would hijack the scroll gesture).
const ReorderableHabitCard = memo(function ReorderableHabitCard({
  habit,
  onDragEnd,
  ...cardProps
}: ReorderableHabitCardProps) {
  const controls = useDragControls()

  const dragHandle = useMemo(
    () => (
      <button
        type="button"
        aria-label={`Reorder ${habit.title}`}
        // `touch-none` stops the browser from claiming the press as a scroll,
        // so the drag starts cleanly on the first move on touch devices.
        className="-ml-1 flex h-9 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-foreground/30 transition-colors hover:text-foreground/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        onPointerDown={(event: ReactPointerEvent) => controls.start(event)}
      >
        <GripVertical className="h-4 w-4" />
      </button>
    ),
    [controls, habit.title],
  )

  return (
    <Reorder.Item
      value={habit}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      transition={gentle}
      className="list-none"
    >
      <HabitOverviewCard habit={habit} dragHandle={dragHandle} {...cardProps} />
    </Reorder.Item>
  )
})

type HabitReorderListProps = {
  habits: Habit[]
  routineItemsByHabitId: Map<string, Habit[]>
  completions: HabitCompletion[]
  isBusy: boolean
  todayKey: string
  week: ReturnType<typeof getWeekDays>
  onDelete: (habit: Habit) => void
  onUpdate: (habit: Habit, input: HabitInput) => Promise<void>
  onPersistOrder: (orderedHabitIds: string[]) => void
}

function HabitReorderList({
  habits,
  routineItemsByHabitId,
  completions,
  isBusy,
  todayKey,
  week,
  onDelete,
  onUpdate,
  onPersistOrder,
}: HabitReorderListProps) {
  // Local order drives the drag for instant feedback; the query cache stays the
  // source of truth. We persist only on drop, so the cache never changes
  // mid-drag — which keeps the resync effect below from interrupting a gesture.
  const [order, setOrder] = useState(habits)
  const orderRef = useRef(habits)
  const habitsById = useMemo(
    () => new Map(habits.map((habit) => [habit.id, habit] as const)),
    [habits],
  )

  // Reconcile local order with the cache when it changes. When the membership
  // is unchanged (a reorder landing, or an inline edit), keep the on-screen
  // sequence and just refresh each row's data — replacing it wholesale would
  // snap a freshly dropped item back. Only when habits are added or removed do
  // we adopt the cache's canonical order.
  useEffect(() => {
    setOrder((prev) => {
      const sameMembership =
        prev.length === habits.length &&
        prev.every((habit) => habitsById.has(habit.id))
      const next = sameMembership
        ? prev.map((habit) => habitsById.get(habit.id) ?? habit)
        : habits
      orderRef.current = next
      return next
    })
  }, [habits, habitsById])

  const handleReorder = useCallback((next: Habit[]) => {
    setOrder(next)
    orderRef.current = next
  }, [])

  const handleDragEnd = useCallback(() => {
    onPersistOrder(orderRef.current.map((habit) => habit.id))
  }, [onPersistOrder])

  return (
    <Reorder.Group
      axis="y"
      values={order}
      onReorder={handleReorder}
      // Flex column, not grid: framer-motion's reorder measurements assume
      // items in normal flow, and a CSS grid container makes a dropped item
      // animate back to its origin instead of committing the new position.
      className="mt-6 flex flex-col gap-3 pr-7"
      aria-label="Current habits"
    >
      {order.map((habit) => (
        <ReorderableHabitCard
          key={habit.id}
          habit={habit}
          routineItems={routineItemsByHabitId.get(habit.id) ?? EMPTY_HABITS}
          completions={completions}
          isBusy={isBusy}
          todayKey={todayKey}
          week={week}
          onDelete={onDelete}
          onUpdate={onUpdate}
          onDragEnd={handleDragEnd}
        />
      ))}
    </Reorder.Group>
  )
}

export function NewHabitPage() {
  const { user } = useAuth()
  const todayKey = useTodayKey()
  const week = useMemo(() => getWeekDays(todayKey), [todayKey])
  const habitsQuery = useHabits()
  const completionHistoryQuery = useHabitCompletionHistory()
  const createHabit = useCreateHabit(user?.id)
  const updateHabit = useUpdateHabit()
  const deleteHabit = useDeleteHabit()
  const reorderHabits = useReorderHabits()
  const habits = useMemo(() => habitsQuery.data ?? [], [habitsQuery.data])
  const topLevelHabits = useMemo(() => getTopLevelHabits(habits), [habits])
  // Memoized so its reference only changes on real data changes — the reorder
  // list's drag state keys off this identity to avoid resyncing every render.
  const activeHabits = useMemo(
    () => topLevelHabits.filter((habit) => !habit.archived),
    [topLevelHabits],
  )
  const completions = completionHistoryQuery.data ?? []
  // Precompute each routine's items once so the per-card prop keeps a stable
  // reference across renders (otherwise React.memo on the card never holds).
  const routineItemsByHabitId = useMemo(() => {
    const map = new Map<string, Habit[]>()
    for (const habit of habits) {
      if (habit.parentHabitId === null) {
        map.set(habit.id, getRoutineItems(habits, habit.id))
      }
    }
    return map
  }, [habits])
  const actionError =
    createHabit.error ??
    updateHabit.error ??
    deleteHabit.error ??
    completionHistoryQuery.error ??
    null
  const isLoading = habitsQuery.isLoading || completionHistoryQuery.isLoading
  const isError = habitsQuery.isError || completionHistoryQuery.isError
  const isMutating =
    createHabit.isPending || updateHabit.isPending || deleteHabit.isPending

  async function handleCreate(input: HabitInput) {
    await createHabit.mutateAsync(input)
  }

  // mutateAsync is stable across renders (unlike the mutation object), so the
  // callback stays referentially stable for the memoized cards.
  const updateHabitAsync = updateHabit.mutateAsync
  const handleUpdate = useCallback(
    async (habit: Habit, input: HabitInput) => {
      await updateHabitAsync({ habitId: habit.id, input })
    },
    [updateHabitAsync],
  )

  // mutate is stable across renders, so the persist callback stays referentially
  // stable for the memoized reorder list / cards.
  const reorderHabitsMutate = reorderHabits.mutate
  const handlePersistOrder = useCallback(
    (orderedHabitIds: string[]) => {
      reorderHabitsMutate(orderedHabitIds)
    },
    [reorderHabitsMutate],
  )

  // The trash button only opens the confirm dialog; the delete fires on confirm.
  const [habitPendingDelete, setHabitPendingDelete] = useState<Habit | null>(
    null,
  )

  const handleDelete = useCallback((habit: Habit) => {
    setHabitPendingDelete(habit)
  }, [])

  function confirmDelete() {
    if (!habitPendingDelete) return
    deleteHabit.mutate(habitPendingDelete.id)
    setHabitPendingDelete(null)
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-32 pt-screen-safe">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.5px] tabular-nums text-foreground/50">
            {activeHabits.length} of {topLevelHabits.length} active
          </p>
          <h1 className="mt-1 text-[27px] font-bold tracking-[-0.8px]">
            Habits
          </h1>
        </div>

        <HabitDialog
          title="Create habit"
          description="Start with a clear habit you can complete quickly."
          submitLabel="Create habit"
          isSubmitting={createHabit.isPending}
          onSubmit={handleCreate}
          trigger={
            <Button type="button" aria-label="Create habit">
              <Plus className="h-4 w-4" />
              New
            </Button>
          }
        />
      </div>

      {actionError && !isError ? (
        <ErrorBanner className="mt-5">
          {getHabitErrorMessage(actionError)}
        </ErrorBanner>
      ) : null}

      {isLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-3">
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} className="h-28 animate-pulse bg-quiet" />
          ))}
        </div>
      ) : null}

      {isError ? (
        <div className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 p-6">
          <p className="text-sm font-medium text-destructive">
            Could not load habits
          </p>
          <p className="mt-1 text-sm text-destructive/90">
            {getHabitErrorMessage(
              habitsQuery.error ?? completionHistoryQuery.error,
            )}
          </p>
          <Button
            className="mt-4"
            type="button"
            variant="secondary"
            onClick={() => {
              void habitsQuery.refetch()
              void completionHistoryQuery.refetch()
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </Button>
        </div>
      ) : null}

      {!isLoading && !isError ? (
        activeHabits.length > 0 ? (
          <HabitReorderList
            habits={activeHabits}
            routineItemsByHabitId={routineItemsByHabitId}
            completions={completions}
            isBusy={isMutating}
            todayKey={todayKey}
            week={week}
            onDelete={handleDelete}
            onUpdate={handleUpdate}
            onPersistOrder={handlePersistOrder}
          />
        ) : (
          <Card className="mt-6 p-6">
            <p className="font-display text-xl font-semibold">No habits yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Create your first habit and it will appear here with weekly
              progress.
            </p>
          </Card>
        )
      ) : null}

      {isMutating ? (
        <div className="mt-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.4px] text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving
        </div>
      ) : null}

      <ConfirmDialog
        open={habitPendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setHabitPendingDelete(null)
        }}
        tone="destructive"
        icon={<Trash2 className="h-5 w-5" />}
        title={
          habitPendingDelete
            ? `Delete “${habitPendingDelete.title}”?`
            : "Delete habit?"
        }
        description="This permanently removes the habit and its completion history. This can't be undone."
        confirmLabel="Delete habit"
        cancelLabel="Cancel"
        isPending={deleteHabit.isPending}
        onConfirm={confirmDelete}
      />
    </main>
  )
}
