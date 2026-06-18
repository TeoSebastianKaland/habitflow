import type { LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type SummaryCardProps = {
  icon: LucideIcon
  label: string
  value: string
  detail: string
  /** working = burnt orange (everyday). reward = plum (the all-time record). */
  tone?: "working" | "reward"
  className?: string
}

const tones = {
  working: {
    chip: "bg-working-soft",
    glyph: "text-working-deep",
    value: "text-working-text",
    rule: "before:bg-working/70",
  },
  reward: {
    chip: "bg-reward-soft",
    glyph: "text-reward-deep",
    value: "text-reward",
    rule: "before:bg-reward/70",
  },
} as const

export function SummaryCard({
  className,
  detail,
  icon: Icon,
  label,
  tone = "working",
  value,
}: SummaryCardProps) {
  const t = tones[tone]

  return (
    <Card
      className={cn(
        "relative overflow-hidden rounded-stat border-0 p-3.5 shadow-stat",
        // Slim toned rule down the leading edge — a quiet color cue per card.
        "before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-full before:content-['']",
        t.rule,
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
            t.chip,
          )}
          aria-hidden="true"
        >
          <Icon className={cn("h-[17px] w-[17px]", t.glyph)} />
        </span>
        <span
          className={cn(
            "text-[24px] font-bold leading-none tabular-nums tracking-[-0.8px]",
            t.value,
          )}
        >
          {value}
        </span>
      </div>
      <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.4px] text-foreground/50">
        {label}
      </p>
      <p className="mt-0.5 text-[11px] text-foreground/50">{detail}</p>
    </Card>
  )
}
