import { type HTMLAttributes, forwardRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Lap card — the Split Time surface. Flat, quiet, no drop shadow; structure
 * comes from the border and the cold-paper/surface contrast, not elevation.
 */
export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-lg border border-border bg-surface text-card-foreground",
        className,
      )}
      {...props}
    />
  ),
)

Card.displayName = "Card"
