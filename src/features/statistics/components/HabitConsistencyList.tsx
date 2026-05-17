import { Card } from "@/components/ui/card"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import type { HabitConsistency } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type HabitConsistencyListProps = {
  items: HabitConsistency[]
}

export function HabitConsistencyList({ items }: HabitConsistencyListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center">
        <p className="text-sm font-medium">No consistency data yet.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Complete habits for a few days to see trends.
        </p>
      </div>
    )
  }

  return (
    <Card className="p-5">
      <div className="space-y-5">
        {items.map((item) => {
          const Icon = getHabitIcon(item.habit.icon)
          const color = getHabitColor(item.habit.color)

          return (
            <div key={item.habit.id} className="space-y-2">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-md border",
                    color.classes,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {item.habit.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.completed}/{item.expected} periods complete
                  </p>
                </div>
                <p className="text-sm font-semibold">{item.percentage}%</p>
              </div>
              <progress
                className="h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
                value={item.percentage}
                max={100}
                aria-label={`${item.habit.title} consistency`}
              />
            </div>
          )
        })}
      </div>
    </Card>
  )
}
