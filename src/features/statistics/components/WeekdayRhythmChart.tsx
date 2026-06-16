import { Card } from "@/components/ui/card"
import type { WeekdayRhythm } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type WeekdayRhythmChartProps = {
  items: WeekdayRhythm[]
}

export function WeekdayRhythmChart({ items }: WeekdayRhythmChartProps) {
  return (
    <Card className="rounded-stat border-0 p-4 shadow-stat">
      <div>
        <h2 className="text-[15px] font-bold tracking-[-0.3px]">
          Weekday rhythm
        </h2>
        <p className="mt-0.5 text-[13px] text-foreground/50">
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
            <div className="flex h-16 items-end rounded-md bg-quiet px-1 pb-1">
              {/* Static height from data — no layout-animating transition. */}
              <div
                className={cn(
                  "w-full rounded-sm",
                  item.percentage >= 75
                    ? "bg-working"
                    : item.percentage > 0
                      ? "bg-working/55"
                      : "bg-foreground/10",
                )}
                style={{ height: `${Math.max(4, item.percentage)}%` }}
                title={`${item.weekday}: ${item.percentage}%`}
              />
            </div>
            <div className="mt-1 text-center">
              <p className="text-[11px] font-semibold text-foreground/50">
                {item.weekday}
              </p>
              <p className="text-[11px] tabular-nums text-foreground/[0.34]">
                {item.percentage}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
