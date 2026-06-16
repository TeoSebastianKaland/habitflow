import { Card } from "@/components/ui/card"
import type { HeatmapDay } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type CompletionHeatmapProps = {
  days: HeatmapDay[]
}

// Burnt-orange density ramp — one accent, five steps.
const intensityClasses: Record<HeatmapDay["intensity"], string> = {
  0: "bg-quiet",
  1: "bg-working/20",
  2: "bg-working/45",
  3: "bg-working/70",
  4: "bg-working",
}

export function CompletionHeatmap({ days }: CompletionHeatmapProps) {
  return (
    <Card className="rounded-stat border-0 p-4 shadow-stat">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-bold tracking-[-0.3px]">
            30-day pulse
          </h2>
          <p className="mt-0.5 text-[13px] text-foreground/50">
            Strong days, light days, and gaps.
          </p>
        </div>
        <div className="hidden items-center gap-1 text-[11px] text-foreground/50 sm:flex">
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
        className="mt-3 grid grid-cols-10 gap-1"
        role="grid"
        aria-label="Completion heatmap for the last 30 days"
      >
        {days.map((day) => (
          <div
            key={day.dateKey}
            className={cn(
              "flex aspect-square items-center justify-center rounded-md text-[10px] font-semibold tabular-nums text-foreground/50 transition-transform hover:scale-105",
              intensityClasses[day.intensity],
              day.intensity >= 4 && "text-working-foreground",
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
