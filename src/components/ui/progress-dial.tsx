import { motion } from "framer-motion"
import type { ReactNode } from "react"
import { snappy } from "@/lib/motion"
import { cn } from "@/lib/utils"

const R = 42
const CIRC = 2 * Math.PI * R

type ProgressDialProps = {
  /** 0..1 — today's completion ratio (the sweep). */
  ratio: number
  /** Center content — the fraction / label. */
  children?: ReactNode
  /** Day complete → plum arc (reward), milestone-only colour. */
  isComplete?: boolean
  strokeWidth?: number
  className?: string
  ariaLabel?: string
}

/**
 * Progress ring: groove track + working-orange sweep, rounded cap. Turns plum
 * the moment the day is complete (a milestone). Only one dial renders at a
 * time, so animating stroke-dashoffset (a paint cost) is acceptable here.
 */
export function ProgressDial({
  ratio,
  children,
  isComplete = false,
  strokeWidth = 9,
  className,
  ariaLabel,
}: ProgressDialProps) {
  const clamped = Math.max(0, Math.min(1, ratio))

  return (
    <div
      className={cn("relative aspect-square", className)}
      role="progressbar"
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          className="stroke-ring-track"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          strokeLinecap="round"
          className={isComplete ? "stroke-reward" : "stroke-working"}
          strokeWidth={strokeWidth}
          strokeDasharray={CIRC}
          initial={false}
          animate={{ strokeDashoffset: CIRC * (1 - clamped) }}
          transition={snappy}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  )
}
