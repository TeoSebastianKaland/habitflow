import { Check, Circle, Flame } from "lucide-react"
import { Card } from "@/components/ui/card"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import { getHabitScheduleLabel } from "@/features/habits/schedule"
import type { HabitStreak } from "@/features/habits/streaks"
import { cn } from "@/lib/utils"
import type { Habit } from "@/types/habit"

type HabitCardProps = {
  habit: Habit
  isCompleted: boolean
  streak: HabitStreak
  isBusy: boolean
  onCompletionToggle: (habit: Habit, isCompleted: boolean) => void
}

export function HabitCard({
  habit,
  isCompleted,
  streak,
  isBusy,
  onCompletionToggle,
}: HabitCardProps) {
  const Icon = getHabitIcon(habit.icon)
  const color = getHabitColor(habit.color)

  return (
    <Card
      className={cn(
        "p-4 transition-colors",
        isCompleted && !habit.archived ? "border-primary/40 bg-primary/5" : "",
      )}
    >
      <div className="flex items-start gap-3">
        {habit.archived ? (
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-md border",
              color.classes,
            )}
          >
            <Icon className="h-5 w-5" />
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
            onClick={() => onCompletionToggle(habit, isCompleted)}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60",
              isCompleted
                ? "border-primary bg-primary text-primary-foreground"
                : color.classes,
            )}
          >
            {isCompleted ? (
              <Check className="h-5 w-5" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  className={cn(
                    "break-words text-base font-semibold leading-6",
                    isCompleted && !habit.archived
                      ? "text-muted-foreground line-through decoration-primary/60"
                      : "",
                  )}
                >
                  {habit.title}
                </h3>
                <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground">
                  {getHabitScheduleLabel(habit.scheduleDays)}
                </span>
                {habit.archived ? (
                  <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                    Archived
                  </span>
                ) : null}
                {isCompleted && !habit.archived ? (
                  <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                    Done today
                  </span>
                ) : null}
              </div>
              {habit.description ? (
                <p className="break-words text-sm text-muted-foreground">
                  {habit.description}
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-md border border-primary/20 bg-primary/10 px-3 py-2 text-primary">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <div className="leading-none">
                <p className="text-xs font-medium">Streak</p>
                <p className="mt-1 text-lg font-semibold">{streak.current}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2 text-xs text-muted-foreground">
            <span className="rounded-md bg-muted px-2 py-1">
              Longest: {streak.longest}
            </span>
          </div>
        </div>
      </div>

    </Card>
  )
}
