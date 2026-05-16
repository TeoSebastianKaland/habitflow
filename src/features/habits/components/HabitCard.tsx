import { Archive, ArchiveRestore, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { HabitDialog } from "@/features/habits/components/HabitDialog"
import type { HabitInput } from "@/features/habits/api"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import { cn } from "@/lib/utils"
import type { Habit } from "@/types/habit"

type HabitCardProps = {
  habit: Habit
  isBusy: boolean
  onArchive: (habit: Habit) => void
  onDelete: (habit: Habit) => void
  onUpdate: (habit: Habit, input: HabitInput) => Promise<void>
}

export function HabitCard({
  habit,
  isBusy,
  onArchive,
  onDelete,
  onUpdate,
}: HabitCardProps) {
  const Icon = getHabitIcon(habit.icon)
  const color = getHabitColor(habit.color)

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-md border",
            color.classes,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words text-base font-semibold leading-6">
              {habit.title}
            </h3>
            <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium capitalize text-secondary-foreground">
              {habit.frequency}
            </span>
            {habit.archived ? (
              <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                Archived
              </span>
            ) : null}
          </div>
          {habit.description ? (
            <p className="break-words text-sm text-muted-foreground">
              {habit.description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <HabitDialog
          habit={habit}
          title="Edit habit"
          description="Tune the details without losing your history."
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
            >
              <Pencil className="h-4 w-4" />
            </Button>
          }
        />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={isBusy}
          aria-label={
            habit.archived ? `Restore ${habit.title}` : `Archive ${habit.title}`
          }
          onClick={() => onArchive(habit)}
        >
          {habit.archived ? (
            <ArchiveRestore className="h-4 w-4" />
          ) : (
            <Archive className="h-4 w-4" />
          )}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={isBusy}
          aria-label={`Delete ${habit.title}`}
          onClick={() => onDelete(habit)}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    </Card>
  )
}
