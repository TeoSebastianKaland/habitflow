import { Card } from "@/components/ui/card"
import { ProgressDial } from "@/components/ui/progress-dial"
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

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-stat bg-quiet/70 px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.4px] text-foreground/50">
        {label}
      </p>
      <p className="mt-1 text-[22px] font-bold leading-none tabular-nums tracking-[-0.6px]">
        {value}
      </p>
    </div>
  )
}

export function StatsHeroPanel({
  monthlySummary,
  streakOverview,
  trend,
  weeklySummary,
}: StatsHeroPanelProps) {
  const recentTrend = trend.slice(-14)

  return (
    <Card className="rounded-hero border-0 p-4 shadow-hero">
      <div className="grid gap-4 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="flex items-center gap-4 lg:flex-col lg:items-start">
          <ProgressDial
            ratio={monthlySummary.percentage / 100}
            isComplete={monthlySummary.percentage >= 100}
            ariaLabel={`${monthlySummary.percentage}% monthly completion`}
            className="h-24 w-24 shrink-0"
          >
            <span className="text-[24px] font-bold leading-none tabular-nums tracking-[-1px]">
              {monthlySummary.percentage}
              <span className="text-[15px] text-foreground/[0.34]">%</span>
            </span>
          </ProgressDial>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.5px] text-foreground/50">
              Monthly rhythm
            </p>
            <p className="mt-1 text-[22px] font-bold tabular-nums tracking-[-0.6px]">
              {monthlySummary.completed} wins
            </p>
            <p className="mt-0.5 text-[13px] text-foreground/50">
              {monthlySummary.completed} of {monthlySummary.expected} planned
            </p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <MiniStat label="This week" value={`${weeklySummary.percentage}%`} />
          <MiniStat label="Active" value={`${streakOverview.activeStreaks}`} />
          <MiniStat label="Best run" value={`${streakOverview.bestLongest}d`} />

          <div className="sm:col-span-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.4px] text-foreground/50">
              Last 14 days
            </p>
            <div
              className="flex h-14 items-end gap-1 rounded-stat bg-quiet/70 px-2 pb-1.5 pt-2"
              role="img"
              aria-label="Completion trend for the last 14 days"
            >
              {recentTrend.map((point) => (
                <div
                  key={point.dateKey}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1"
                >
                  {/* Static data-driven height — no layout transition. Zero
                      days get a faint baseline pip so a sparse window reads as
                      "low days", not an empty box. */}
                  <div
                    className={cn(
                      "w-full rounded-sm",
                      point.percentage >= 75
                        ? "bg-working"
                        : point.percentage > 0
                          ? "bg-working/55"
                          : "bg-foreground/20",
                    )}
                    style={{
                      height:
                        point.percentage > 0
                          ? `${Math.max(10, point.percentage)}%`
                          : "3px",
                    }}
                    title={`${point.dateKey}: ${point.percentage}%`}
                  />
                  <span className="text-[9px] text-foreground/[0.34]">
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
