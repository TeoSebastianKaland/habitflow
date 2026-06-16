import { ProgressDial } from "@/components/ui/progress-dial"
import { cn } from "@/lib/utils"
import type { LevelProgress } from "@/features/habits/progression"

/**
 * "Lv N" pill with a small working-orange progress ring toward the next level.
 * The level number sits inside the ring (working-deep, weight 800).
 */
export function LevelBadge({
  progress,
  className,
}: {
  progress: LevelProgress
  className?: string
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-surface py-1.5 pl-3.5 pr-1.5 shadow-badge",
        className,
      )}
    >
      <span className="text-[13.5px] font-semibold text-foreground/50">Lv</span>
      <ProgressDial
        ratio={progress.ratio}
        strokeWidth={11}
        className="h-7 w-7"
        ariaLabel={`Level ${progress.level}, ${progress.xpToNext} XP to next`}
      >
        <span className="text-[10px] font-extrabold tabular-nums tracking-[0.2px] text-working-deep">
          {progress.level}
        </span>
      </ProgressDial>
    </div>
  )
}
