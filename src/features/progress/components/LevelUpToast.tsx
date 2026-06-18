import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ChevronUp } from "lucide-react"
import { useEffect, useState } from "react"
import type { LevelUpEvent } from "@/features/progress/useLevelUpWatcher"
import { snappy } from "@/lib/motion"

/*
  The ordinary level-up signal: a slim pill pinned to the top-centre of the
  viewport (fixed, pointer-events-none) so it shows wherever the user is on the
  page — including scrolled down the habit list, where the badge in the header
  is off-screen. Slides down + fades in, dwells, then lifts out. Announced
  politely to screen readers, and reduced to an opacity blink under
  prefers-reduced-motion. Milestones use the full centered reward overlay
  instead, so this stays the quiet, everyday moment.
*/

const DWELL_MS = 1800

export function LevelUpToast({ event }: { event: LevelUpEvent | null }) {
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState<LevelUpEvent | null>(null)

  useEffect(() => {
    if (!event) return
    setActive(event)
    const timer = setTimeout(() => setActive(null), DWELL_MS)
    return () => clearTimeout(timer)
  }, [event])

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center"
      aria-live="polite"
    >
      <AnimatePresence>
        {active ? (
          <motion.div
            key={active.nonce}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -14 }}
            transition={snappy}
            className="inline-flex items-center gap-1 rounded-full bg-reward px-3.5 py-1.5 text-[12px] font-semibold text-reward-foreground shadow-stat"
          >
            <ChevronUp className="h-3.5 w-3.5" strokeWidth={2.5} />
            Level {active.level}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
