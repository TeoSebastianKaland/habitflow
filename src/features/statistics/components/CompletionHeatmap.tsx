import { Card } from "@/components/ui/card"
import type { HeatmapDay } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type CompletionHeatmapProps = {
  days: HeatmapDay[]
}

// Cobalt density ramp — one signal, five steps. No second hue.
const intensityClasses: Record<HeatmapDay["intensity"], string> = {
  0: "bg-muted",
  1: "bg-pace/20",
  2: "bg-pace/40",
  3: "bg-pace/70",
  4: "bg-pace",
}

export function CompletionHeatmap({ days }: CompletionHeatmapProps) {
  return (
    <Card className="p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-mono text-xs uppercase tracking-label text-muted-foreground">
            30-day pulse
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Strong days, light days, and gaps.
          </p>
        </div>
        <div className="hidden items-center gap-1 font-mono text-[10px] uppercase tracking-label text-muted-foreground sm:flex">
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
              "flex aspect-square items-center justify-center rounded-md font-mono text-[0.625rem] tabular-nums text-foreground/70 ring-1 ring-border/60 transition-transform hover:scale-105",
              intensityClasses[day.intensity],
              day.intensity >= 4 && "text-pace-foreground",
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
