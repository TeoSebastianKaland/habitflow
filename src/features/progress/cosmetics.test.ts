import { describe, expect, it } from "vitest"
import { COSMETICS, getCosmetic } from "./cosmetics"
import { MILESTONES } from "./rewards"

describe("cosmetics", () => {
  it("has a spec for every cosmeticId used in the milestone ladder", () => {
    for (const milestone of MILESTONES) {
      if (milestone.kind === "cosmetic") {
        expect(milestone.cosmeticId).toBeTruthy()
        expect(getCosmetic(milestone.cosmeticId!)).toBeTruthy()
      }
    }
  })

  it("keeps each spec keyed to its own id", () => {
    for (const [id, spec] of Object.entries(COSMETICS)) {
      expect(spec.id).toBe(id)
      expect(spec.name).toBeTruthy()
      expect(spec.blurb).toBeTruthy()
    }
  })

  it("reserves the reward (plum) accent for the Legendary cosmetic only", () => {
    const reward = Object.values(COSMETICS).filter((c) => c.accent === "reward")
    expect(reward).toHaveLength(1)
    expect(reward[0]!.rarity).toBe("Legendary")
  })
})
