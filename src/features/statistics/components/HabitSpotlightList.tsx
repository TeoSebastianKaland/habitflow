import { Flame, Sparkles, Trophy } from "lucide-react"
import { Card } from "@/components/ui/card"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
import type { HabitInsight } from "@/features/statistics/calculations"
import { cn } from "@/lib/utils"

type HabitSpotlightListProps = {
  items: HabitInsight[]
}

/**
 * A streak length: bold number with a spelled-out, pluralized unit.
 * Reads as "3 days" / "1 day" — the unit stays quiet so the count leads.
 */
function StreakDays({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("font-bold tabular-nums tracking-[-0.2px]", className)}>
      {value}
      <span className="ml-1 text-[11px] font-semibold opacity-50">
        {value === 1 ? "day" : "days"}
      </span>
    </span>
  )
}

export function HabitSpotlightList({ items }: HabitSpotlightListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-stat bg-surface p-6 text-center shadow-stat">
        <p className="text-[15px] font-semibold">No habit signals yet.</p>
        <p className="mt-1 text-[13px] text-foreground/50">
          Complete habits for a few days to unlock spotlights.
        </p>
      </div>
    )
  }

  return (
    <Card className="rounded-stat border-0 p-3 shadow-stat">
      <div className="grid gap-2.5 lg:grid-cols-2">
        {items.map((item, index) => {
          const Icon = getHabitIcon(item.habit.icon)
          const color = getHabitColor(item.habit.color)
          const perfect = item.completionRate >= 100
          const isLeader = index === 0

          // Streak health, read straight from the data:
          //  - peak:   current run matches/beats the all-time best → a record.
          //  - active: a live run, but short of the record.
          //  - cold:   the streak is broken (current 0) → only the record matters.
          const atPeak =
            item.currentStreak > 0 && item.currentStreak >= item.longestStreak
          const isActive = item.currentStreak > 0 && !atPeak

          return (
            <div key={item.habit.id} className="rounded-stat bg-quiet/60 p-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: `${color.hex}1f`, color: color.hex }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "text-[11px] font-semibold tabular-nums",
                        isLeader ? "text-working-deep" : "text-foreground/[0.34]",
                      )}
                    >
                      #{index + 1}
                    </span>
                    <p className="truncate text-[13px] font-semibold">
                      {item.habit.title}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] tabular-nums text-foreground/50">
                    {item.completed}/{item.expected} periods
                  </p>
                </div>
                <p
                  className={cn(
                    "text-[18px] font-bold tabular-nums tracking-[-0.4px]",
                    perfect ? "text-working-text" : "text-foreground",
                  )}
                >
                  {item.completionRate}%
                </p>
              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                {/* Static data-driven width — no layout transition. */}
                <div
                  className="h-full rounded-full bg-working"
                  style={{ width: `${item.completionRate}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 border-t border-foreground/[0.06] pt-2.5 text-[12px] leading-none">
                {atPeak ? (
                  // Record run — say it once, no duplicate "best".
                  <>
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-working-text" />
                    <span className="font-medium text-foreground/55">
                      New best
                    </span>
                    <StreakDays
                      value={item.currentStreak}
                      className="ml-auto text-working-text"
                    />
                  </>
                ) : isActive ? (
                  // Live run below the record — show both, record stays quiet.
                  <>
                    <Flame className="h-3.5 w-3.5 shrink-0 text-working-deep" />
                    <span className="font-medium text-foreground/55">Streak</span>
                    <StreakDays
                      value={item.currentStreak}
                      className="text-foreground"
                    />
                    <span className="ml-auto tabular-nums text-foreground/40">
                      Best{" "}
                      <span className="font-semibold text-foreground/60">
                        {item.longestStreak}{" "}
                        {item.longestStreak === 1 ? "day" : "days"}
                      </span>
                    </span>
                  </>
                ) : item.longestStreak === 0 ? (
                  // Brand-new habit — never completed, no streak history yet.
                  <>
                    <Flame className="h-3.5 w-3.5 shrink-0 text-foreground/25" />
                    <span className="font-medium text-foreground/40">
                      No streak yet
                    </span>
                  </>
                ) : (
                  // Broken streak — only the record is worth showing.
                  <>
                    <Trophy className="h-3.5 w-3.5 shrink-0 text-foreground/30" />
                    <span className="font-medium text-foreground/55">
                      Best streak
                    </span>
                    <StreakDays
                      value={item.longestStreak}
                      className="ml-auto text-foreground/70"
                    />
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
