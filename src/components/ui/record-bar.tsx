import { motion } from "framer-motion"
import { gentle } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { ProtectedStreak } from "@/features/habits/progression"

/**
 * THE SIGNATURE ELEMENT. A track with a record tick: the active run fills
 * toward your all-time best, and flares cobalt the moment it crosses the line.
 * Fill animates via scaleX (transform only — never width), so it's safe to
 * render many of these in a list.
 */
export function RecordBar({
  streak,
  showLabels = true,
  className,
}: {
  streak: ProtectedStreak
  showLabels?: boolean
  className?: string
}) {
  const { current, recordToBeat, isRecord, isAtRisk } = streak
  const ceiling = Math.max(current, recordToBeat, 1)
  const fillRatio = current / ceiling
  const tickRatio = recordToBeat > 0 ? recordToBeat / ceiling : null

  const fillColor = isRecord
    ? "bg-pace"
    : isAtRisk
      ? "bg-stake"
      : "bg-structure"

  return (
    <div className={cn("w-full", className)}>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className={cn("absolute inset-y-0 left-0 w-full rounded-full", fillColor)}
          style={{ originX: 0 }}
          initial={false}
          animate={{ scaleX: Math.max(0, Math.min(1, fillRatio)) }}
          transition={gentle}
        />
        {tickRatio !== null ? (
          <span
            className="absolute top-1/2 h-3.5 w-px -translate-y-1/2 bg-foreground/70"
            style={{ left: `${Math.min(100, tickRatio * 100)}%` }}
            aria-hidden="true"
          />
        ) : null}
      </div>
      {showLabels ? (
        <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-label text-muted-foreground tabular-nums">
          <span className={cn(isRecord && "text-pace")}>{current}d current</span>
          <span>{recordToBeat > 0 ? `record ${recordToBeat}d` : "first run"}</span>
        </div>
      ) : null}
    </div>
  )
}
