import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type StreakStatProps = {
  icon: LucideIcon
  label: string
  value: number
  unit?: string
  /** Names the single habit this number belongs to, so it never reads as a total. */
  caption?: string
  /** working = burnt orange (everyday). reward = plum (the record / best). */
  tone: "working" | "reward"
}

const tones = {
  working: { chip: "bg-working-soft", glyph: "text-working-deep", value: "text-working-text" },
  reward: { chip: "bg-reward-soft", glyph: "text-reward-deep", value: "text-reward" },
} as const

export function StreakStat({
  icon: Icon,
  label,
  value,
  unit = "days",
  caption,
  tone,
}: StreakStatProps) {
  const t = tones[tone]

  return (
    <div className="rounded-stat bg-surface p-4 shadow-stat">
      {/* Label row: small icon + category. Quiet — the number is the hero. */}
      <div className="flex items-center gap-1.5 text-foreground/45">
        <span
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
            t.chip,
          )}
          aria-hidden="true"
        >
          <Icon className={cn("h-[14px] w-[14px]", t.glyph)} fill="currentColor" />
        </span>
        <p className="min-w-0 truncate text-[10.5px] font-semibold uppercase tracking-[0.2px]">
          {label}
        </p>
      </div>

      <p className="mt-2.5 flex items-baseline gap-1">
        <span
          className={cn(
            "text-[26px] font-bold leading-none tabular-nums tracking-[-0.8px]",
            t.value,
          )}
        >
          {value}
        </span>
        <span className="text-[13px] font-medium text-foreground/40">{unit}</span>
      </p>

      {caption ? (
        <p className="mt-1.5 truncate text-[12px] leading-none text-foreground/40">
          {caption}
        </p>
      ) : null}
    </div>
  )
}
