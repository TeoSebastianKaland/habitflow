import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type StatTileProps = {
  label: string
  value: ReactNode
  unit?: string
  hint?: ReactNode
  tone?: "default" | "pace" | "stake"
  className?: string
}

const toneText = {
  default: "text-foreground",
  pace: "text-pace",
  stake: "text-stake",
} as const

/**
 * The data-face workhorse: a mono uppercase label over a large display number.
 * Used for every stat readout so numbers never get styled ad hoc.
 */
export function StatTile({
  label,
  value,
  unit,
  hint,
  tone = "default",
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface px-3.5 py-3",
        className,
      )}
    >
      <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 flex items-baseline gap-1">
        <span
          className={cn(
            "font-display text-3xl font-semibold leading-none tabular-nums",
            toneText[tone],
          )}
        >
          {value}
        </span>
        {unit ? (
          <span className="font-mono text-xs text-muted-foreground">
            {unit}
          </span>
        ) : null}
      </p>
      {hint ? (
        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
