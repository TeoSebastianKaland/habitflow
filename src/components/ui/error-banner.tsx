import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type ErrorBannerProps = {
  children: ReactNode
  className?: string
}

/**
 * Inline error message with a consistent destructive surface and an assertive
 * role so screen readers announce it. Pass `className` for layout (margins)
 * only — the visual treatment is fixed so every page surfaces errors the same way.
 */
export function ErrorBanner({ children, className }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive",
        className,
      )}
    >
      {children}
    </div>
  )
}
