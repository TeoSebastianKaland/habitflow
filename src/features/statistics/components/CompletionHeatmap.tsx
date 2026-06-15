import { Card } from "@/components/ui/card"
import type { HeatmapDay } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type CompletionHeatmapProps = {
  days: HeatmapDay[]
}

const intensityClasses: Record<HeatmapDay["intensity"], string> = {
  0: "bg-muted",
  1: "bg-teal-200 dark:bg-teal-950",
  2: "bg-teal-300 dark:bg-teal-900",
  3: "bg-teal-500 dark:bg-teal-700",
  4: "bg-primary",
}

export function CompletionHeatmap({ days }: CompletionHeatmapProps) {
  return (
    <Card className="p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">30-day pulse</h2>
          <p className="text-xs text-muted-foreground">
            A quick read on strong days, light days, and gaps.
          </p>
        </div>
        <div className="hidden items-center gap-1 text-[10px] text-muted-foreground sm:flex">
          <span>Low</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={cn(
                "h-2.5 w-2.5 rounded-sm",
                intensityClasses[level as HeatmapDay["intensity"]],
              )}
            />
          ))}
          <span>High</span>
        </div>
      </div>

      <div
        className="mt-2.5 grid grid-cols-10 gap-1"
        role="grid"
        aria-label="Completion heatmap for the last 30 days"
      >
        {days.map((day) => (
          <div
            key={day.dateKey}
            className={cn(
              "flex aspect-square items-center justify-center rounded-md text-[0.625rem] font-semibold text-foreground/70 ring-1 ring-border/70 transition-transform hover:scale-105",
              intensityClasses[day.intensity],
            )}
            role="gridcell"
            aria-label={`${day.dateKey}: ${day.completed} of ${day.expected} habits completed, ${day.percentage}% completion rate`}
            title={`${day.dateKey}: ${day.completed}/${day.expected} complete`}
          >
            {day.dayOfMonth}
          </div>
        ))}
      </div>
    </Card>
  )
}
