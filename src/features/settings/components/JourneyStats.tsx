import { Flame, ListChecks, Sparkles } from "lucide-react"
import { SettingsStat } from "@/features/settings/components/SettingsStat"

type JourneyStatsProps = {
  habits: number
  completions: number
  level: number
  isLoading: boolean
}

/**
 * The three at-a-glance counts (habits / completions / level), contained in a
 * surface card so they read as a grouped panel rather than floating chips. A
 * skeleton holds the layout while the counts load, so values settle in place
 * instead of popping from zero.
 */
export function JourneyStats({
  habits,
  completions,
  level,
  isLoading,
}: JourneyStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2 rounded-stat bg-surface p-3 shadow-stat">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[72px] animate-pulse rounded-stat bg-quiet/70"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-2 rounded-stat bg-surface p-3 shadow-stat">
      <SettingsStat icon={ListChecks} label="Habits" value={`${habits}`} />
      <SettingsStat icon={Flame} label="Completions" value={`${completions}`} />
      <SettingsStat icon={Sparkles} label="Level" value={`${level}`} />
    </div>
  )
}
