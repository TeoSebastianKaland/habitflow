/*
  Cosmetics are the "wearable" reward tier. Unlike a diploma (a certificate you
  re-view), a cosmetic is an aura you equip onto your level badge — it then
  shows on the dashboard everywhere, all the time. This module is the metadata
  source of truth; CosmeticDecoration renders the actual visuals.

  Palette discipline (see reskin-color-restraint): cosmetics earn colour because
  they are milestones. Ember/Gilded live in the working family, the Legendary
  Plum Halo in reward — the app's rarest visual language.
*/

import type { CosmeticId } from "@/features/progress/rewards"

export type CosmeticRarity = "Rare" | "Epic" | "Legendary"

/** Which token family a cosmetic draws from — drives accent colours in the UI. */
export type CosmeticAccent = "working" | "reward"

export type CosmeticSpec = {
  id: CosmeticId
  /** Display name shown in the ladder and showcase ("Ember Ring"). */
  name: string
  rarity: CosmeticRarity
  accent: CosmeticAccent
  blurb: string
}

export const COSMETICS: Record<CosmeticId, CosmeticSpec> = {
  "ring-ember": {
    id: "ring-ember",
    name: "Ember Ring",
    rarity: "Rare",
    accent: "working",
    blurb: "A living ember halo that smoulders around your level — warm, restless, and unmistakably earned.",
  },
  "frame-gilded": {
    id: "frame-gilded",
    name: "Gilded Frame",
    rarity: "Epic",
    accent: "working",
    blurb: "A burnished double frame with a slow sheen sweeping across it. Discipline, set in metal.",
  },
  "ring-plum": {
    id: "ring-plum",
    name: "Plum Halo",
    rarity: "Legendary",
    accent: "reward",
    blurb: "The rarest aura in HabitFlow — a deep plum corona. Twenty levels of follow-through, worn for everyone to see.",
  },
}

export function getCosmetic(id: CosmeticId): CosmeticSpec {
  return COSMETICS[id]
}
