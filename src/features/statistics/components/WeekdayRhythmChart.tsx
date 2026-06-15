import { Card } from "@/components/ui/card"
import type { WeekdayRhythm } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type WeekdayRhythmChartProps = {
  items: WeekdayRhythm[]
}

export function WeekdayRhythmChart({ items }: WeekdayRhythmChartProps) {
  return (
    <Card className="p-3">
      <div>
        <h2 className="text-sm font-semibold tracking-tight">Weekday rhythm</h2>
        <p className="text-xs text-muted-foreground">
          See which days carry your routine.
        </p>
      </div>

      <div
        className="mt-2.5 flex h-24 items-end gap-1.5"
        role="img"
        aria-label="Completion percentage grouped by weekday"
      >
        {items.map((item) => (
          <div key={item.weekday} className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-16 items-end rounded-md bg-muted/60 px-1 pb-1">
              <div
                className={cn(
                  "w-full rounded bg-primary/30 transition-all duration-500",
                  item.percentage >= 75 && "bg-primary",
                  item.percentage > 0 &&
                    item.percentage < 75 &&
                    "bg-primary/60",
                )}
                style={{ height: `${Math.max(4, item.percentage)}%` }}
                title={`${item.weekday}: ${item.percentage}%`}
              />
            </div>
            <div className="mt-1 text-center">
              <p className="text-xs font-semibold">{item.weekday}</p>
              <p className="text-[9px] text-muted-foreground">
                {item.percentage}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
