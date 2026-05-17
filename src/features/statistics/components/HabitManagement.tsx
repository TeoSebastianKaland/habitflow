import { Archive, ArchiveRestore, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { Habit } from "@/types/habit"

type HabitManagementProps = {
  habit: Habit
  isMutating: boolean
  onArchive: (habit: Habit) => void
  onDelete: (habit: Habit) => void
}

export function HabitManagement({
  habit,
  isMutating,
  onArchive,
  onDelete,
}: HabitManagementProps) {
  return (
    <section className="mt-8 space-y-3">
      <h2 className="text-xl font-semibold">Management</h2>
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">
            {habit.archived ? "Restore this habit" : "Archive this habit"}
          </p>
          <p className="text-sm text-muted-foreground">
            Archiving hides it from today&apos;s active routine while keeping
            history intact.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          disabled={isMutating}
          onClick={() => onArchive(habit)}
        >
          {habit.archived ? (
            <ArchiveRestore className="h-4 w-4" />
          ) : (
            <Archive className="h-4 w-4" />
          )}
          {habit.archived ? "Restore" : "Archive"}
        </Button>
      </Card>
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">Delete habit</p>
          <p className="text-sm text-muted-foreground">
            This permanently removes the habit and its completion history.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          disabled={isMutating}
          onClick={() => onDelete(habit)}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
          Delete
        </Button>
      </Card>
    </section>
  )
}
