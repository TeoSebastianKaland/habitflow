import { Activity, CalendarCheck2, Flame, Trophy } from "lucide-react"
import { Card } from "@/components/ui/card"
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
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const strokeOffset =
    circumference - (monthlySummary.percentage / 100) * circumference
  const recentTrend = trend.slice(-14)

  return (
    <Card className="overflow-hidden p-3.5 sm:p-4">
      <div className="grid gap-3 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <div className="flex items-center gap-3 lg:block">
          <div
            className="relative h-20 w-20 shrink-0 lg:h-24 lg:w-24"
            role="img"
            aria-label={`${monthlySummary.percentage}% monthly completion`}
          >
            <svg
              className="h-20 w-20 -rotate-90 lg:h-24 lg:w-24"
              viewBox="0 0 96 96"
            >
              <circle
                className="stroke-muted"
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                strokeWidth="8"
              />
              <circle
                className="stroke-primary transition-all duration-700 ease-out"
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                strokeLinecap="round"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-lg font-bold leading-none">
                {monthlySummary.percentage}%
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                30 days
              </p>
            </div>
          </div>

          <div className="min-w-0 lg:mt-2">
            <p className="text-xs font-semibold text-primary">Monthly rhythm</p>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight">
              {monthlySummary.completed} wins logged
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground leading-normal">
              {monthlySummary.completed} of {monthlySummary.expected} planned.
            </p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border bg-secondary/40 p-2.5">
            <CalendarCheck2 className="h-4 w-4 text-primary" />
            <p className="mt-1.5 text-xl font-semibold">
              {weeklySummary.percentage}%
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
              This week
            </p>
          </div>
          <div className="rounded-lg border bg-secondary/40 p-2.5">
            <Flame className="h-4 w-4 text-rose-500" />
            <p className="mt-1.5 text-xl font-semibold">
              {streakOverview.activeStreaks}
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
              Active streaks
            </p>
          </div>
          <div className="rounded-lg border bg-secondary/40 p-2.5">
            <Trophy className="h-4 w-4 text-amber-500" />
            <p className="mt-1.5 text-xl font-semibold">
              {streakOverview.bestLongest}
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
              Best run
            </p>
          </div>

          <div className="sm:col-span-3">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-semibold">Last 14 days</h3>
                <p className="text-[10px] text-muted-foreground">
                  Daily completion energy
                </p>
              </div>
              <Activity className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div
              className="flex h-14 items-end gap-1 rounded-lg border bg-muted/40 px-2 pb-1.5 pt-2"
              role="img"
              aria-label="Completion trend for the last 14 days"
            >
              {recentTrend.map((point) => (
                <div
                  key={point.dateKey}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1"
                >
                  <div
                    className={cn(
                      "w-full rounded-t bg-primary/25 transition-all duration-500",
                      point.percentage >= 75 && "bg-primary",
                      point.percentage > 0 &&
                        point.percentage < 75 &&
                        "bg-primary/60",
                    )}
                    style={{ height: `${Math.max(4, point.percentage)}%` }}
                    title={`${point.dateKey}: ${point.percentage}%`}
                  />
                  <span className="text-[9px] font-medium text-muted-foreground">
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
