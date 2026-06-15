import { motion } from "framer-motion"
import type { ReactNode } from "react"
import { snappy } from "@/lib/motion"
import { cn } from "@/lib/utils"

const R = 42
const CIRC = 2 * Math.PI * R
const TICKS = Array.from({ length: 12 }, (_, i) => i)

type ProgressDialProps = {
  /** 0..1 — today's completion ratio (the sweep). */
  ratio: number
  /** Center content — typically the streak numerals. */
  children?: ReactNode
  isComplete?: boolean
  className?: string
  ariaLabel?: string
}

/**
 * Chronograph dial: the arc sweeps with today's progress, a stopwatch bezel
 * frames it, and the centre carries the streak. Only ONE of these is on screen
 * at a time, so animating stroke-dashoffset (a paint cost) is acceptable here —
 * never render it in a list.
 */
export function ProgressDial({
  ratio,
  children,
  isComplete = false,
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
        {/* stopwatch bezel ticks */}
        {TICKS.map((i) => {
          const angle = (i / 12) * 2 * Math.PI
          const x1 = 50 + 47 * Math.cos(angle)
          const y1 = 50 + 47 * Math.sin(angle)
          const x2 = 50 + 50 * Math.cos(angle)
          const y2 = 50 + 50 * Math.sin(angle)
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className="stroke-border"
              strokeWidth={1.5}
            />
          )
        })}
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          className="stroke-muted"
          strokeWidth={6}
        />
        <motion.circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          strokeLinecap="round"
          className={isComplete ? "stroke-pace" : "stroke-structure"}
          strokeWidth={6}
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
