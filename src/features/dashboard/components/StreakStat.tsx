import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type StreakStatProps = {
  icon: LucideIcon
  label: string
  value: number
  unit?: string
  /** working = burnt orange (everyday). reward = plum (the record / best). */
  tone: "working" | "reward"
}

const tones = {
  working: { chip: "bg-working-soft", glyph: "text-working-deep", value: "text-working-text" },
  reward: { chip: "bg-reward-soft", glyph: "text-reward-deep", value: "text-reward" },
} as const

export function StreakStat({ icon: Icon, label, value, unit = "days", tone }: StreakStatProps) {
  const t = tones[tone]

  return (
    <div className="flex items-center gap-3.5 rounded-stat bg-surface p-4 shadow-stat">
      <span
        className={cn(
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-full",
          t.chip,
        )}
        aria-hidden="true"
      >
        <Icon className={cn("h-[18px] w-[18px]", t.glyph)} fill="currentColor" />
      </span>
      <div className="min-w-0">
        <p className="text-[11.5px] font-semibold uppercase leading-tight tracking-[0.5px] text-foreground/50">
          {label}
        </p>
        <p className="mt-1 flex items-baseline gap-1">
          <span
            className={cn(
              "text-[25px] font-bold leading-none tabular-nums tracking-[-0.8px]",
              t.value,
            )}
          >
            {value}
          </span>
          <span className="text-[13.5px] text-foreground/50">{unit}</span>
        </p>
      </div>
    </div>
  )
}
