import { ProgressDial } from "@/components/ui/progress-dial"
import { cn } from "@/lib/utils"
import type { LevelProgress } from "@/features/habits/progression"

/**
 * "Lv N" pill with a small working-orange progress ring toward the next level.
 * The level number sits inside the ring (working-deep, weight 800). When
 * `onClick`/`expanded` are supplied it becomes a button that opens the progress
 * panel; otherwise it renders as a static pill.
 */
export function LevelBadge({
  progress,
  className,
  onClick,
  expanded,
}: {
  progress: LevelProgress
  className?: string
  onClick?: () => void
  expanded?: boolean
}) {
  const Tag = onClick ? "button" : "div"

  return (
    <Tag
      {...(onClick
        ? {
            type: "button" as const,
            onClick,
            "aria-haspopup": "dialog" as const,
            "aria-expanded": expanded,
            "aria-label": `Level ${progress.level}, ${progress.xpToNext} XP to next level. Open progress`,
          }
        : {})}
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-surface py-1.5 pl-3.5 pr-1.5 shadow-badge",
        onClick &&
          "transition active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-working/40",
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
    </Tag>
  )
}
