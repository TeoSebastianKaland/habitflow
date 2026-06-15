import { AnimatePresence, motion } from "framer-motion"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { snappy } from "@/lib/motion"

export type CelebrationTier = "medium" | "large"

type CelebrationRequest = {
  tier: CelebrationTier
  title: string
  detail?: string
}

type Celebration = CelebrationRequest & { id: string }

type CelebrationContextValue = {
  celebrate: (request: CelebrationRequest) => void
}

const CelebrationContext = createContext<CelebrationContextValue | null>(null)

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
    timer.current = setTimeout(
      () => setCurrent(null),
      DISMISS_MS[current.tier],
    )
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
                  ? "rounded-xl border border-pace/40 bg-surface px-8 py-6 text-center shadow-[0_0_0_1px_hsl(var(--pace)/0.15)]"
                  : "mb-[-40vh] rounded-lg border border-border bg-surface px-5 py-3 text-center"
              }
            >
              <p className="font-mono text-[11px] uppercase tracking-label text-pace">
                {current.tier === "large" ? "Record" : "Today"}
              </p>
              <p className="mt-1 font-display text-3xl font-semibold tabular-nums">
                {current.title}
              </p>
              {current.detail ? (
                <p className="mt-1 text-sm text-muted-foreground">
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

export function useCelebration() {
  const context = useContext(CelebrationContext)
  if (!context) {
    throw new Error("useCelebration must be used within CelebrationProvider")
  }
  return context
}
