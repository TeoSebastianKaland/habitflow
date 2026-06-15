import { Card } from "@/components/ui/card"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import type { HabitInsight } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type HabitSpotlightListProps = {
  items: HabitInsight[]
}

export function HabitSpotlightList({ items }: HabitSpotlightListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-6 text-center">
        <p className="text-sm font-medium">No habit signals yet.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Complete habits for a few days to unlock spotlights.
        </p>
      </div>
    )
  }

  return (
    <Card className="p-3">
      <div className="grid gap-2.5 lg:grid-cols-2">
        {items.map((item, index) => {
          const Icon = getHabitIcon(item.habit.icon)
          const color = getHabitColor(item.habit.color)
          const perfect = item.completionRate >= 100

          return (
            <div
              key={item.habit.id}
              className="rounded-lg border border-border bg-background/40 p-2.5"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border",
                    color.classes,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                      #{index + 1}
                    </span>
                    <p className="truncate text-xs font-semibold">
                      {item.habit.title}
                    </p>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
                    {item.completed}/{item.expected} periods
                  </p>
                </div>
                <p
                  className={cn(
                    "font-display text-lg font-semibold tabular-nums",
                    perfect ? "text-pace" : "text-foreground",
                  )}
                >
                  {item.completionRate}%
                </p>
              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                {/* Static data-driven width — no layout transition. */}
                <div
                  className={cn(
                    "h-full rounded-full",
                    perfect ? "bg-pace" : "bg-structure",
                  )}
                  style={{ width: `${item.completionRate}%` }}
                />
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[10px] uppercase tracking-label">
                <div className="flex items-center gap-1.5 rounded-sm bg-background/70 px-2 py-1">
                  <span className="text-muted-foreground">Current</span>
                  <span className="ml-auto tabular-nums text-foreground">
                    {item.currentStreak}d
                  </span>
                </div>
                <div className="flex items-center gap-1.5 rounded-sm bg-background/70 px-2 py-1">
                  <span className="text-muted-foreground">Best</span>
                  <span className="ml-auto tabular-nums text-foreground">
                    {item.longestStreak}d
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
