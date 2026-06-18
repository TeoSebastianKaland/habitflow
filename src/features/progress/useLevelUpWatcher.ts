import { useEffect, useRef, useState } from "react"
import { useCelebration } from "@/components/ui/celebration-context"
import { useAuth } from "@/features/auth"
import {
  useProgressionState,
  useRecordSeenLevel,
} from "@/features/progress/hooks"
import { MILESTONES, isClaimable } from "@/features/progress/rewards"

/** A single, freshly-crossed ordinary level-up. `nonce` re-triggers the toast. */
export type LevelUpEvent = {
  level: number
  nonce: number
}

/**
 * Fires a level-up celebration exactly once per level crossed, then persists the
 * new high-water mark. The persisted `last_seen_level` only ever moves up, so
 * later un-completes can never lower a level or re-fire a celebration.
 *
 * A brand-new user (no row yet) is baselined silently — we never retroactively
 * celebrate levels earned before this feature existed.
 */
export function useLevelUpWatcher({
  currentLevel,
  ready,
  onViewReward,
}: {
  currentLevel: number
  ready: boolean
  onViewReward: () => void
}) {
  const { user } = useAuth()
  const stateQuery = useProgressionState()
  const recordSeen = useRecordSeenLevel(user?.id)
  const { celebrate } = useCelebration()

  // Latest level-up, consumed by the badge flash. `nonce` makes repeats unique.
  const [levelUpEvent, setLevelUpEvent] = useState<LevelUpEvent | null>(null)

  // Guards a single transition from double-firing (e.g. StrictMode re-runs or
  // an in-flight persistence write).
  const handledSignature = useRef<string | null>(null)

  useEffect(() => {
    if (!ready || !user?.id || !stateQuery.isSuccess) return
    const state = stateQuery.data

    // First ever — baseline to the current level without celebrating.
    if (state === null) {
      const signature = `baseline:${currentLevel}`
      if (handledSignature.current === signature) return
      handledSignature.current = signature
      recordSeen.mutate(currentLevel)
      return
    }

    if (currentLevel <= state.lastSeenLevel) return

    const signature = `${state.lastSeenLevel}->${currentLevel}`
    if (handledSignature.current === signature) return
    handledSignature.current = signature

    const crossedMilestone = MILESTONES.filter(
      (milestone) =>
        milestone.level > state.lastSeenLevel &&
        milestone.level <= currentLevel,
    ).at(-1)

    // Milestones get the full centered reward overlay (confetti + diploma CTA),
    // which is fixed to the viewport and always visible. Ordinary levels get the
    // subtle top-centre toast instead — never both, so there's no double-signal.
    if (crossedMilestone) {
      celebrate({
        tier: "reward",
        title: `Level ${crossedMilestone.level} · ${crossedMilestone.name}`,
        detail: crossedMilestone.tagline,
        actionLabel: isClaimable(crossedMilestone)
          ? "View reward"
          : undefined,
        onAction: isClaimable(crossedMilestone) ? onViewReward : undefined,
      })
    } else {
      setLevelUpEvent({ level: currentLevel, nonce: Date.now() })
    }

    recordSeen.mutate(currentLevel)
  }, [
    ready,
    user?.id,
    stateQuery.isSuccess,
    stateQuery.data,
    currentLevel,
    celebrate,
    onViewReward,
    recordSeen,
  ])

  return { levelUpEvent }
}
