import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  claimReward,
  getProgressionState,
  listRewardClaims,
  recordSeenLevel,
  setEquippedCosmetic,
  type ProgressionState,
} from "@/features/progress/api"
import { getHabitErrorMessage } from "@/features/habits/errors"
import type { CosmeticId } from "@/features/progress/rewards"

export const progressionStateQueryKey = ["progression-state"] as const
export const rewardClaimsQueryKey = ["reward-claims"] as const

export function useProgressionState() {
  return useQuery({
    queryKey: progressionStateQueryKey,
    queryFn: getProgressionState,
  })
}

export function useRewardClaims() {
  return useQuery({
    queryKey: rewardClaimsQueryKey,
    queryFn: listRewardClaims,
  })
}

/**
 * Persists the once-only level high-water mark. Fire-and-forget from the
 * level-up watcher; optimistically bumps the cached state so the watcher
 * doesn't re-fire while the write is in flight.
 */
export function useRecordSeenLevel(userId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (level: number) => {
      if (!userId) throw new Error("You must be signed in.")
      return recordSeenLevel(userId, level)
    },
    onMutate: (level) => {
      queryClient.setQueryData<ProgressionState | null>(
        progressionStateQueryKey,
        (current) => ({
          lastSeenLevel: level,
          equippedCosmetic: current?.equippedCosmetic ?? null,
        }),
      )
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: progressionStateQueryKey })
    },
  })
}

export function useEquipCosmetic(userId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cosmetic: CosmeticId | null) => {
      if (!userId) throw new Error("You must be signed in.")
      return setEquippedCosmetic(userId, cosmetic)
    },
    onMutate: (cosmetic) => {
      const previous = queryClient.getQueryData<ProgressionState | null>(
        progressionStateQueryKey,
      )
      queryClient.setQueryData<ProgressionState | null>(
        progressionStateQueryKey,
        (current) => ({
          lastSeenLevel: current?.lastSeenLevel ?? 1,
          equippedCosmetic: cosmetic,
        }),
      )
      return { previous }
    },
    onError: (error, _cosmetic, context) => {
      queryClient.setQueryData(
        progressionStateQueryKey,
        context?.previous ?? null,
      )
      toast.error(getHabitErrorMessage(error))
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: progressionStateQueryKey })
    },
  })
}

export function useClaimReward(userId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (level: number) => {
      if (!userId) throw new Error("You must be signed in.")
      return claimReward(userId, level)
    },
    onMutate: async (level): Promise<{ previous?: number[] }> => {
      await queryClient.cancelQueries({ queryKey: rewardClaimsQueryKey })
      const previous =
        queryClient.getQueryData<number[]>(rewardClaimsQueryKey)
      queryClient.setQueryData<number[]>(rewardClaimsQueryKey, (current = []) =>
        current.includes(level)
          ? current
          : [...current, level].sort((a, b) => a - b),
      )
      return { previous }
    },
    onError: (error, _level, context) => {
      queryClient.setQueryData(rewardClaimsQueryKey, context?.previous ?? [])
      toast.error(getHabitErrorMessage(error))
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: rewardClaimsQueryKey })
    },
  })
}
