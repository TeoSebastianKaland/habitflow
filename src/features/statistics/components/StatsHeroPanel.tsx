import { Card } from "@/components/ui/card"
import { ProgressDial } from "@/components/ui/progress-dial"
import { StatTile } from "@/components/ui/stat-tile"
import type {
  CompletionSummary,
  DailyTrendPoint,
  StreakOverview,
} from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type StatsHeroPanelProps = {
  monthlySummary: CompletionSummary
  weeklySummary: CompletionSummary
  trend: DailyTrendPoint[]
  streakOverview: StreakOverview
}

export function StatsHeroPanel({
  monthlySummary,
  streakOverview,
  trend,
  weeklySummary,
}: StatsHeroPanelProps) {
  const recentTrend = trend.slice(-14)

  return (
    <Card className="p-4">
      <div className="grid gap-4 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="flex items-center gap-4 lg:flex-col lg:items-start">
          <ProgressDial
            ratio={monthlySummary.percentage / 100}
            isComplete={monthlySummary.percentage >= 100}
            ariaLabel={`${monthlySummary.percentage}% monthly completion`}
            className="h-24 w-24 shrink-0"
          >
            <p className="font-display text-2xl font-semibold leading-none tabular-nums">
              {monthlySummary.percentage}
              <span className="text-base text-muted-foreground">%</span>
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-label text-muted-foreground">
              30 days
            </p>
          </ProgressDial>

          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
              Monthly rhythm
            </p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">
              {monthlySummary.completed} wins
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {monthlySummary.completed} of {monthlySummary.expected} planned
            </p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <StatTile label="This week" value={weeklySummary.percentage} unit="%" />
          <StatTile label="Active runs" value={streakOverview.activeStreaks} />
          <StatTile label="Best run" value={streakOverview.bestLongest} unit="d" />

          <div className="sm:col-span-3">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
                Last 14 days
              </p>
            </div>
            <div
              className="flex h-14 items-end gap-1 rounded-md border border-border bg-muted/40 px-2 pb-1.5 pt-2"
              role="img"
              aria-label="Completion trend for the last 14 days"
            >
              {recentTrend.map((point) => (
                <div
                  key={point.dateKey}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1"
                >
                  {/* Static data-driven height — no layout transition. */}
                  <div
                    className={cn(
                      "w-full rounded-sm",
                      point.percentage >= 75
                        ? "bg-pace"
                        : point.percentage > 0
                          ? "bg-pace/55"
                          : "bg-structure/30",
                    )}
                    style={{ height: `${Math.max(4, point.percentage)}%` }}
                    title={`${point.dateKey}: ${point.percentage}%`}
                  />
                  <span className="font-mono text-[9px] text-muted-foreground">
                    {point.label.slice(0, 1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
