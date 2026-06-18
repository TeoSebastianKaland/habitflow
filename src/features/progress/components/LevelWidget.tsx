import { AnimatePresence, motion } from "framer-motion"
import { useCallback, useEffect, useState } from "react"
import { LevelBadge } from "@/components/ui/level-badge"
import type { LevelProgress } from "@/features/habits/progression"
import { CosmeticDecoration } from "@/features/progress/components/CosmeticDecoration"
import { LevelPanel } from "@/features/progress/components/LevelPanel"
import { useProgressionState } from "@/features/progress/hooks"
import { snappy } from "@/lib/motion"

/**
 * The level badge plus its expand-in-place progress panel. The panel is
 * anchored to the badge (top-right of the dashboard), opens on tap, and closes
 * on outside tap or Escape. Level-up feedback is handled separately by the
 * viewport-fixed LevelUpToast, so it stays visible even when scrolled.
 */
export function LevelWidget({
  progress,
  completionCount,
  open: controlledOpen,
  onOpenChange,
}: {
  progress: LevelProgress
  completionCount: number
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const open = controlledOpen ?? uncontrolledOpen
  const progressionQuery = useProgressionState()
  const equippedCosmetic = progressionQuery.data?.equippedCosmetic ?? null
  const setOpen = useCallback(
    (value: boolean) => {
      setUncontrolledOpen(value)
      onOpenChange?.(value)
    },
    [onOpenChange],
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, setOpen])

  return (
    <div className="relative">
      <div className="relative inline-flex">
        <CosmeticDecoration cosmetic={equippedCosmetic} />
        <LevelBadge
          progress={progress}
          expanded={open}
          onClick={() => setOpen(!open)}
        />
      </div>

      <AnimatePresence>
        {open ? (
          <>
            {/* outside-tap catcher */}
            <button
              type="button"
              aria-label="Close progress panel"
              className="fixed inset-0 z-40 cursor-default"
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-label="Progress and rewards"
              initial={{ opacity: 0, scale: 0.92, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -6 }}
              transition={snappy}
              style={{ transformOrigin: "top right" }}
              className="absolute right-0 top-full z-50 mt-2 max-h-[min(70vh,560px)] w-[min(360px,calc(100vw-2.5rem))] overflow-y-auto rounded-hero bg-surface p-5 shadow-hero ring-1 ring-black/[0.04]"
            >
              <LevelPanel
                progress={progress}
                completionCount={completionCount}
              />
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
