import { Card } from "@/components/ui/card"
import type { WeekdayRhythm } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type WeekdayRhythmChartProps = {
  items: WeekdayRhythm[]
}

export function WeekdayRhythmChart({ items }: WeekdayRhythmChartProps) {
  return (
    <Card className="p-3.5">
      <div>
        <h2 className="font-mono text-xs uppercase tracking-label text-muted-foreground">
          Weekday rhythm
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Which days carry the routine.
        </p>
      </div>

      <div
        className="mt-3 flex h-24 items-end gap-1.5"
        role="img"
        aria-label="Completion percentage grouped by weekday"
      >
        {items.map((item) => (
          <div key={item.weekday} className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-16 items-end rounded-md bg-muted px-1 pb-1">
              {/* Static height from data — no layout-animating transition. */}
              <div
                className={cn(
                  "w-full rounded-sm",
                  item.percentage >= 75
                    ? "bg-pace"
                    : item.percentage > 0
                      ? "bg-pace/55"
                      : "bg-structure/30",
                )}
                style={{ height: `${Math.max(4, item.percentage)}%` }}
                title={`${item.weekday}: ${item.percentage}%`}
              />
            </div>
            <div className="mt-1 text-center">
              <p className="font-mono text-[10px] uppercase tracking-label text-muted-foreground">
                {item.weekday}
              </p>
              <p className="font-mono text-[10px] tabular-nums text-muted-foreground">
                {item.percentage}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
