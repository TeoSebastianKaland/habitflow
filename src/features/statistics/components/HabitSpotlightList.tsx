import { Card } from "@/components/ui/card"
import { getHabitIcon } from "@/features/habits/options"
import type { HabitInsight } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type HabitSpotlightListProps = {
  items: HabitInsight[]
}

export function HabitSpotlightList({ items }: HabitSpotlightListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-stat bg-surface p-6 text-center shadow-stat">
        <p className="text-[15px] font-semibold">No habit signals yet.</p>
        <p className="mt-1 text-[13px] text-foreground/50">
          Complete habits for a few days to unlock spotlights.
        </p>
      </div>
    )
  }

  return (
    <Card className="rounded-stat border-0 p-3 shadow-stat">
      <div className="grid gap-2.5 lg:grid-cols-2">
        {items.map((item, index) => {
          const Icon = getHabitIcon(item.habit.icon)
          const perfect = item.completionRate >= 100

          return (
            <div key={item.habit.id} className="rounded-stat bg-quiet/60 p-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-working-soft text-working-deep">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] tabular-nums text-foreground/[0.34]">
                      #{index + 1}
                    </span>
                    <p className="truncate text-[13px] font-semibold">
                      {item.habit.title}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] tabular-nums text-foreground/50">
                    {item.completed}/{item.expected} periods
                  </p>
                </div>
                <p
                  className={cn(
                    "text-[18px] font-bold tabular-nums tracking-[-0.4px]",
                    perfect ? "text-working-text" : "text-foreground",
                  )}
                >
                  {item.completionRate}%
                </p>
              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                {/* Static data-driven width — no layout transition. */}
                <div
                  className="h-full rounded-full bg-working"
                  style={{ width: `${item.completionRate}%` }}
                />
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 rounded-md bg-surface px-2 py-1">
                  <span className="text-foreground/50">Current</span>
                  <span className="ml-auto font-semibold tabular-nums text-foreground">
                    {item.currentStreak}d
                  </span>
                </div>
                <div className="flex items-center gap-1.5 rounded-md bg-surface px-2 py-1">
                  <span className="text-foreground/50">Best</span>
                  <span className="ml-auto font-semibold tabular-nums text-foreground">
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
