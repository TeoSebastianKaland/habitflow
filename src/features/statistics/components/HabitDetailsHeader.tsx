import { Check, Circle, Loader2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { HabitInput } from "@/features/habits/api"
import { HabitDialog } from "@/features/habits/components/HabitDialog"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import { getHabitScheduleLabel } from "@/features/habits/schedule"
import { cn } from "@/lib/utils"
import type { Habit } from "@/types/habit"

type HabitDetailsHeaderProps = {
  habit: Habit
  isCompletedToday: boolean
  isMutating: boolean
  isTogglePending: boolean
  onCompletionToggle: (habit: Habit) => void
  onUpdate: (habit: Habit, input: HabitInput) => Promise<void>
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value))
}

export function HabitDetailsHeader({
  habit,
  isCompletedToday,
  isMutating,
  isTogglePending,
  onCompletionToggle,
  onUpdate,
}: HabitDetailsHeaderProps) {
  const Icon = getHabitIcon(habit.icon)
  const color = getHabitColor(habit.color)

  return (
    <Card className="mt-4 p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-4">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-md border",
              color.classes,
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-3xl font-semibold">
                {habit.title}
              </h1>
              <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground">
                {getHabitScheduleLabel(habit.scheduleDays)}
              </span>
              {habit.archived ? (
                <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                  Archived
                </span>
              ) : null}
            </div>
            {habit.description ? (
              <p className="mt-2 break-words text-sm text-muted-foreground">
                {habit.description}
              </p>
            ) : null}
            <p className="mt-3 text-xs text-muted-foreground">
              Created {formatDate(habit.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!habit.archived ? (
            <Button
              type="button"
              variant={isCompletedToday ? "secondary" : "default"}
              disabled={isMutating}
              aria-pressed={isCompletedToday}
              onClick={() => onCompletionToggle(habit)}
            >
              {isTogglePending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isCompletedToday ? (
                <Check className="h-4 w-4" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
              {isCompletedToday ? "Done today" : "Mark done"}
            </Button>
          ) : null}
          <HabitDialog
            habit={habit}
            title="Edit habit"
            description="Tune the details without losing your history."
            submitLabel="Save changes"
            isSubmitting={isMutating}
            onSubmit={(input) => onUpdate(habit, input)}
            trigger={
              <Button type="button" variant="secondary" disabled={isMutating}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            }
          />
        </div>
      </div>
    </Card>
  )
}
