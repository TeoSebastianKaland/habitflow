import { motion } from "framer-motion"
import { gentle } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { LevelProgress } from "@/features/habits/progression"

/**
 * XP, kept on a leash. One mono label + one thin bar — progression is present
 * but never competes with the Record Line for attention.
 */
export function LevelMeter({
  progress,
  className,
}: {
  progress: LevelProgress
  className?: string
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
        Lvl <span className="text-foreground">{progress.level}</span>
      </span>
      <div
        className="relative h-1 w-16 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={Math.round(progress.ratio * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Level ${progress.level}, ${progress.xpToNext} XP to next level`}
      >
        <motion.div
          className="absolute inset-y-0 left-0 w-full rounded-full bg-pace"
          style={{ originX: 0 }}
          initial={false}
          animate={{ scaleX: progress.ratio }}
          transition={gentle}
        />
      </div>
      <span className="hidden font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
        {progress.xp.toLocaleString()} xp
      </span>
    </div>
  )
}
