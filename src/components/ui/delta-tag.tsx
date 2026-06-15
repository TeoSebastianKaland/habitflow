import { cn } from "@/lib/utils"
import type { ProtectedStreak } from "@/features/habits/progression"

/**
 * The chase indicator — the per-row expression of the Record Line.
 * Frames progress as distance to your own record, never as a threat:
 *   · setting a new best  → cobalt "NEW BEST"
 *   · below the record    → "−Nd to record" (the target to chase)
 *   · at risk today       → same, in split-orange (log today to keep the run)
 */
export function DeltaTag({
  streak,
  className,
}: {
  streak: ProtectedStreak
  className?: string
}) {
  const base =
    "inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-label tabular-nums"

  if (streak.isRecord) {
    return (
      <span
        className={cn(
          base,
          "rounded-sm bg-pace px-1.5 py-0.5 text-pace-foreground",
          className,
        )}
      >
        New best
      </span>
    )
  }

  if (streak.current === 0) {
    return (
      <span className={cn(base, "text-muted-foreground", className)}>
        Not started
      </span>
    )
  }

  const behind = Math.abs(streak.deltaToRecord)

  if (behind === 0) {
    return (
      <span className={cn(base, "text-muted-foreground", className)}>
        At record
      </span>
    )
  }

  return (
    <span
      className={cn(
        base,
        streak.isAtRisk ? "text-stake" : "text-muted-foreground",
        className,
      )}
    >
      <span aria-hidden="true">−{behind}d</span>
      <span className="text-muted-foreground/70">to record</span>
    </span>
  )
}
