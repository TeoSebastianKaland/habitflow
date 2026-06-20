import type { LucideIcon } from "lucide-react"
import { Activity, Flame, TrendingUp } from "lucide-react"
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

// One calm tile for all three stats. Color is reserved for the dial and the
// trend strip; these stay neutral so they read as a quiet baseline, not three
// competing badges. The icon is a small monochrome cue beside the label.
function MiniStat({
  icon: Icon,
  label,
  value,
  unit,
}: {
  icon: LucideIcon
  label: string
  value: string
  unit?: string
}) {
  return (
    <div className="rounded-stat bg-quiet/70 px-3.5 py-3">
      <div className="flex items-start gap-1.5 text-foreground/40">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {/* Reserve two lines so single-line labels (e.g. "Active") don't pull
            their number up above the wrapping ones ("This week", "Best run"). */}
        <p className="flex min-h-[26px] items-start text-[10px] font-semibold uppercase leading-[13px] tracking-[0.4px]">
          {label}
        </p>
      </div>
      <p className="mt-2.5 flex items-baseline gap-0.5 text-[22px] font-bold leading-none tabular-nums tracking-[-0.6px] text-foreground">
        {value}
        {unit ? (
          <span className="text-[12px] font-semibold text-foreground/40">
            {unit}
          </span>
        ) : null}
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
  const trendAverage = recentTrend.length
    ? Math.round(
        recentTrend.reduce((sum, point) => sum + point.percentage, 0) /
          recentTrend.length,
      )
    : 0
  const bestRun = streakOverview.bestLongest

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

        <div className="grid grid-cols-3 gap-2">
          <MiniStat
            icon={TrendingUp}
            label="This week"
            value={`${weeklySummary.percentage}`}
            unit="%"
          />
          <MiniStat
            icon={Activity}
            label="Active"
            value={`${streakOverview.activeStreaks}`}
          />
          <MiniStat
            icon={Flame}
            label="Best run"
            value={`${bestRun}`}
            unit={bestRun === 1 ? "day" : "days"}
          />

          <div className="col-span-3">
            <div className="mb-1.5 flex items-baseline justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.4px] text-foreground/50">
                Last 14 days
              </p>
              <p className="text-[10px] font-semibold tabular-nums text-foreground/40">
                {trendAverage}% avg
              </p>
            </div>
            {/* Equalizer strip: every day is a visible capsule track filled
                from the bottom by completion. Empty days still show a track,
                so a sparse window reads as "low days", never an empty box. */}
            <div
              className="flex h-[72px] items-stretch gap-1 rounded-stat bg-quiet/70 px-2.5 pb-2 pt-2.5"
              role="img"
              aria-label={`Completion trend for the last 14 days, ${trendAverage}% daily average`}
            >
              {recentTrend.map((point, index) => {
                const isToday = index === recentTrend.length - 1
                // Floor non-zero days to a visible sliver inside the track.
                const fill =
                  point.percentage > 0 ? Math.max(8, point.percentage) : 0

                return (
                  <div
                    key={point.dateKey}
                    className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
                  >
                    <div
                      className={cn(
                        "relative flex w-full flex-1 items-end overflow-hidden rounded-full bg-foreground/[0.07]",
                        isToday && "ring-2 ring-working/30",
                      )}
                      title={`${point.dateKey}: ${point.percentage}%`}
                    >
                      <div
                        className={cn(
                          "w-full rounded-full",
                          point.percentage >= 75 || isToday
                            ? "bg-working"
                            : "bg-working/55",
                        )}
                        style={{ height: `${fill}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-[9px]",
                        isToday
                          ? "font-bold text-working-deep"
                          : "text-foreground/[0.34]",
                      )}
                    >
                      {point.label.slice(0, 1)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
