import { Check, Circle, Flame } from "lucide-react"
import { Card } from "@/components/ui/card"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import { getRoutineLabel, isRoutine } from "@/features/habits/routines"
import { getHabitScheduleLabel } from "@/features/habits/schedule"
import type { HabitStreak } from "@/features/habits/streaks"
import { cn } from "@/lib/utils"
import type { Habit } from "@/types/habit"

type HabitCardProps = {
  habit: Habit
  routineItems?: Habit[]
  completedHabitIds?: Set<string>
  isCompleted: boolean
  streak: HabitStreak
  isBusy: boolean
  onCompletionToggle: (
    habit: Habit,
    isCompleted: boolean,
    habitIds?: string[],
  ) => void
}

export function HabitCard({
  habit,
  routineItems = [],
  completedHabitIds = new Set<string>(),
  isCompleted,
  streak,
  isBusy,
  onCompletionToggle,
}: HabitCardProps) {
  const Icon = getHabitIcon(habit.icon)
  const color = getHabitColor(habit.color)
  const routineLabel = getRoutineLabel(habit)
  const routineItemIds = routineItems.map((item) => item.id)
  const completedRoutineItemCount = routineItems.filter((item) =>
    completedHabitIds.has(item.id),
  ).length
  const isRoutineCard = isRoutine(habit)
  const routineToggleIds = isRoutineCard
    ? [habit.id, ...routineItemIds]
    : [habit.id]

  return (
    <Card
      className={cn(
        "p-3 transition-colors",
        isCompleted && !habit.archived ? "border-primary/40 bg-primary/5" : "",
      )}
    >
      <div className="flex items-start gap-3">
        {habit.archived ? (
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md border",
              color.classes,
            )}
          >
            <Icon className="h-4.5 w-4.5" />
          </div>
        ) : (
          <button
            type="button"
            disabled={isBusy}
            aria-label={
              isCompleted
                ? `Undo completion for ${habit.title}`
                : `Mark ${habit.title} complete`
            }
            aria-pressed={isCompleted}
            onClick={() =>
              onCompletionToggle(habit, isCompleted, routineToggleIds)
            }
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60",
              isCompleted
                ? "border-primary bg-primary text-primary-foreground"
                : color.classes,
            )}
          >
            {isCompleted ? (
              <Check className="h-4 w-4" />
            ) : (
              <Circle className="h-4 w-4" />
            )}
          </button>
        )}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <h3
                className={cn(
                  "break-words text-sm sm:text-base font-semibold leading-5",
                  isCompleted && !habit.archived
                    ? "text-muted-foreground line-through decoration-primary/60"
                    : "",
                )}
              >
                {habit.title}
              </h3>
              <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground">
                {routineLabel ?? getHabitScheduleLabel(habit.scheduleDays)}
              </span>
              {routineLabel ? (
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {completedRoutineItemCount}/{routineItems.length}
                </span>
              ) : null}
              {habit.archived ? (
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  Archived
                </span>
              ) : null}
              {isCompleted && !habit.archived ? (
                <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                  Done
                </span>
              ) : null}
            </div>

            {!habit.archived ? (
              <div className="flex items-center gap-1 text-orange-500 font-medium text-xs sm:text-sm">
                <Flame className="h-4 w-4 fill-orange-500" aria-hidden="true" />
                <span>{streak.current}d</span>
                {streak.longest > 0 ? (
                  <span className="text-[10px] text-muted-foreground font-normal">
                    (max {streak.longest}d)
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          {habit.description ? (
            <p className="break-words text-xs text-muted-foreground">
              {habit.description}
            </p>
          ) : null}

          {routineItems.length > 0 ? (
            <div className="space-y-1.5 pt-1">
              {routineItems.map((item) => {
                const isItemCompleted = completedHabitIds.has(item.id)

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isBusy}
                    aria-pressed={isItemCompleted}
                    aria-label={
                      isItemCompleted
                        ? `Undo ${item.title}`
                        : `Mark ${item.title} complete`
                    }
                    onClick={() =>
                      onCompletionToggle(item, isItemCompleted, [item.id])
                    }
                    className="flex w-full items-center gap-2 rounded border px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                        isItemCompleted
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40 text-muted-foreground",
                      )}
                    >
                      {isItemCompleted ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Circle className="h-3 w-3" />
                      )}
                    </span>
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate",
                        isItemCompleted &&
                          "text-muted-foreground line-through decoration-primary/60",
                      )}
                    >
                      {item.title}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>
      </div>
    </Card>
  )
}
