import { createContext, useContext } from "react"

export type CelebrationTier = "medium" | "large"

export type CelebrationRequest = {
  tier: CelebrationTier
  title: string
  detail?: string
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
