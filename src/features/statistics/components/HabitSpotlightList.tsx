import { Flame, Trophy } from "lucide-react"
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
      <div className="rounded-lg border border-dashed p-6 text-center">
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

          return (
            <div
              key={item.habit.id}
              className="rounded-lg border bg-secondary/30 p-2.5"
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
                    <span className="text-[10px] font-semibold text-primary">
                      #{index + 1}
                    </span>
                    <p className="truncate text-xs font-semibold">
                      {item.habit.title}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {item.completed}/{item.expected} periods complete
                  </p>
                </div>
                <p className="text-base font-semibold">{item.completionRate}%</p>
              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${item.completionRate}%` }}
                />
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
                <div className="flex items-center gap-1.5 rounded bg-background/70 px-2 py-1">
                  <Flame className="h-3 w-3 text-rose-500" />
                  <span className="text-muted-foreground">Current</span>
                  <span className="ml-auto font-semibold">
                    {item.currentStreak}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 rounded bg-background/70 px-2 py-1">
                  <Trophy className="h-3 w-3 text-amber-500" />
                  <span className="text-muted-foreground">Best</span>
                  <span className="ml-auto font-semibold">
                    {item.longestStreak}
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
