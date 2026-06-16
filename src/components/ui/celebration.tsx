import { AnimatePresence, motion } from "framer-motion"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import {
  CelebrationContext,
  type CelebrationRequest,
  type CelebrationTier,
} from "@/components/ui/celebration-context"
import { snappy } from "@/lib/motion"
import { cn } from "@/lib/utils"

type Celebration = CelebrationRequest & { id: string }

const DISMISS_MS: Record<CelebrationTier, number> = {
  medium: 2400,
  large: 1900,
}

/**
 * Tiered, non-blocking celebrations. The overlay never captures pointer events,
 * so it can fade over the UI without delaying the next tap, and it auto-dismisses.
 */
export function CelebrationProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Celebration | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const celebrate = useCallback((request: CelebrationRequest) => {
    setCurrent({ ...request, id: crypto.randomUUID() })
  }, [])

  useEffect(() => {
    if (!current) return
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCurrent(null), DISMISS_MS[current.tier])
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [current])

  const value = useMemo(() => ({ celebrate }), [celebrate])

  return (
    <CelebrationContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
        <AnimatePresence>
          {current ? (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={snappy}
              className={
                current.tier === "large"
                  ? "rounded-hero bg-surface px-8 py-6 text-center shadow-hero ring-1 ring-reward/20"
                  : "mb-[-40vh] rounded-stat bg-surface px-5 py-3 text-center shadow-stat"
              }
            >
              <p
                className={cn(
                  "text-[11.5px] font-semibold uppercase tracking-[0.5px]",
                  current.tier === "large" ? "text-reward" : "text-working",
                )}
              >
                {current.tier === "large" ? "Record" : "Today"}
              </p>
              <p className="mt-1 text-[27px] font-bold tabular-nums tracking-[-0.8px]">
                {current.title}
              </p>
              {current.detail ? (
                <p className="mt-1 text-[13.5px] text-foreground/50">
                  {current.detail}
                </p>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </CelebrationContext.Provider>
  )
}
