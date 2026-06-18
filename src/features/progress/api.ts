import { supabase } from "@/lib/api/supabase"
import type { Database } from "@/types/database"
import { parseCosmeticId, type CosmeticId } from "@/features/progress/rewards"

type ProgressionStateRow =
  Database["public"]["Tables"]["progression_state"]["Row"]
type RewardClaimRow = Database["public"]["Tables"]["reward_claims"]["Row"]

export type ProgressionState = {
  lastSeenLevel: number
  equippedCosmetic: CosmeticId | null
}

function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase environment variables are missing.")
  }

  return supabase
}

function mapProgressionState(row: ProgressionStateRow): ProgressionState {
  return {
    lastSeenLevel: row.last_seen_level,
    equippedCosmetic: parseCosmeticId(row.equipped_cosmetic),
  }
}

/** The caller's progression row, or null before it has ever been written. */
export async function getProgressionState(): Promise<ProgressionState | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from("progression_state")
    .select("*")
    .maybeSingle()

  if (error) throw error

  return data ? mapProgressionState(data) : null
}

/**
 * Raise the high-water mark to `level`. Monotonic: the row only ever moves up,
 * so a later un-complete can never lower an already-celebrated level.
 */
export async function recordSeenLevel(
  userId: string,
  level: number,
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from("progression_state").upsert(
    {
      user_id: userId,
      last_seen_level: level,
    },
    { onConflict: "user_id" },
  )

  if (error) throw error
}

export async function setEquippedCosmetic(
  userId: string,
  cosmetic: CosmeticId | null,
): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from("progression_state").upsert(
    {
      user_id: userId,
      equipped_cosmetic: cosmetic,
    },
    { onConflict: "user_id" },
  )

  if (error) throw error
}

/** The set of milestone levels the user has explicitly collected. */
export async function listRewardClaims(): Promise<number[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from("reward_claims")
    .select("level")
    .order("level", { ascending: true })

  if (error) throw error

  return (data ?? []).map((row: Pick<RewardClaimRow, "level">) => row.level)
}

export async function claimReward(
  userId: string,
  level: number,
): Promise<number> {
  const client = requireSupabase()
  const { error } = await client
    .from("reward_claims")
    .upsert({ user_id: userId, level }, { onConflict: "user_id,level" })

  if (error) throw error

  return level
}
