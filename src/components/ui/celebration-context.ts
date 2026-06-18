import { createContext, useContext } from "react"

export type CelebrationTier = "medium" | "large" | "reward"

export type CelebrationRequest = {
  tier: CelebrationTier
  title: string
  detail?: string
  /** Optional label for an action shown under the message (e.g. "View reward"). */
  actionLabel?: string
  /** Invoked when the action label is tapped. */
  onAction?: () => void
}

export type CelebrationContextValue = {
  celebrate: (request: CelebrationRequest) => void
}

export const CelebrationContext =
  createContext<CelebrationContextValue | null>(null)

export function useCelebration() {
  const context = useContext(CelebrationContext)
  if (!context) {
    throw new Error("useCelebration must be used within CelebrationProvider")
  }
  return context
}
