/*
  The milestone reward ladder — the declarative heart of the gamification
  layer. Each entry is a level worth celebrating; reaching it grants a rank
  title and (for most) a collectible the user explicitly claims.

  Reward variety is deliberate: a diploma at one milestone, a cosmetic unlock
  at another, so the ladder never feels like the same prize on repeat.

  Curve reminder (progression.ts): reaching level L costs 5·L² completions.
  Early milestones are intentionally dense (2,3,5,7,10) so a new user banks
  two or three wins in their first weeks; later ones stretch out.
*/

export type RewardKind = "title" | "diploma" | "cosmetic"

/** Equippable cosmetics. Palette-constrained (working + reward only). */
export const COSMETIC_IDS = ["ring-ember", "frame-gilded", "ring-plum"] as const
export type CosmeticId = (typeof COSMETIC_IDS)[number]

/**
 * Narrow an untrusted string (e.g. a DB column) to a known cosmetic id, or null
 * if it doesn't match — so a renamed/removed cosmetic can't type-lie into the UI.
 */
export function parseCosmeticId(value: string | null): CosmeticId | null {
  return COSMETIC_IDS.includes(value as CosmeticId)
    ? (value as CosmeticId)
    : null
}

export type Milestone = {
  level: number
  /** Rank title earned at this level (also the user's headline rank). */
  name: string
  tagline: string
  kind: RewardKind
  /** Present only when kind === "cosmetic". */
  cosmeticId?: CosmeticId
  /** Motivational quote engraved on diploma certificates. */
  quote?: { text: string; author: string }
}

export const MILESTONES: readonly Milestone[] = [
  {
    level: 2,
    name: "First Steps",
    tagline: "You showed up. The hardest part is behind you.",
    kind: "title",
  },
  {
    level: 3,
    name: "Warming Up",
    tagline:
      "Three levels in — the rhythm you were chasing is starting to chase you back.",
    kind: "diploma",
    quote: {
      text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
      author: "Will Durant",
    },
  },
  {
    level: 5,
    name: "Committed",
    tagline: "Five levels deep — light your ring with ember.",
    kind: "cosmetic",
    cosmeticId: "ring-ember",
  },
  {
    level: 7,
    name: "In the Groove",
    tagline:
      "Seven levels deep. This isn't motivation anymore — it's momentum.",
    kind: "diploma",
    quote: {
      text: "Motivation gets you going, but discipline keeps you growing.",
      author: "John C. Maxwell",
    },
  },
  {
    level: 10,
    name: "Disciplined",
    tagline: "Double digits. A gilded frame to mark it.",
    kind: "cosmetic",
    cosmeticId: "frame-gilded",
  },
  {
    level: 15,
    name: "Relentless",
    tagline:
      "Fifteen levels. The hard days didn't stop you — they sharpened you.",
    kind: "diploma",
    quote: {
      text: "It does not matter how slowly you go as long as you do not stop.",
      author: "Confucius",
    },
  },
  {
    level: 20,
    name: "Unstoppable",
    tagline: "Twenty. A rare plum ring, and a title to match.",
    kind: "cosmetic",
    cosmeticId: "ring-plum",
  },
] as const

/** Default rank before the first milestone. */
export const STARTING_RANK = "Newcomer"

/** Milestones unlocked at the given level (level >= milestone.level). */
export function getUnlockedMilestones(level: number): Milestone[] {
  return MILESTONES.filter((milestone) => level >= milestone.level)
}

/** Next milestone still ahead of the given level, or null past the last one. */
export function getNextMilestone(level: number): Milestone | null {
  return MILESTONES.find((milestone) => milestone.level > level) ?? null
}

/** The milestone exactly at this level, if any (i.e. just reached it). */
export function getMilestoneAt(level: number): Milestone | null {
  return MILESTONES.find((milestone) => milestone.level === level) ?? null
}

/** Headline rank title for the given level. */
export function getRankTitle(level: number): string {
  return getUnlockedMilestones(level).at(-1)?.name ?? STARTING_RANK
}

/** A title-only milestone needs no explicit claim; collectibles do. */
export function isClaimable(milestone: Milestone): boolean {
  return milestone.kind !== "title"
}
