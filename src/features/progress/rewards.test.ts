import { describe, expect, it } from "vitest"
import {
  MILESTONES,
  STARTING_RANK,
  getMilestoneAt,
  getNextMilestone,
  getRankTitle,
  getUnlockedMilestones,
  isClaimable,
} from "./rewards"

describe("reward ladder", () => {
  it("keeps milestones in ascending, unique level order", () => {
    const levels = MILESTONES.map((m) => m.level)
    expect(levels).toEqual([...levels].sort((a, b) => a - b))
    expect(new Set(levels).size).toBe(levels.length)
  })

  it("only carries a cosmeticId on cosmetic rewards", () => {
    for (const milestone of MILESTONES) {
      if (milestone.kind === "cosmetic") {
        expect(milestone.cosmeticId).toBeTruthy()
      } else {
        expect(milestone.cosmeticId).toBeUndefined()
      }
    }
  })

  it("unlocks every milestone at or below the current level", () => {
    expect(getUnlockedMilestones(1)).toHaveLength(0)
    expect(getUnlockedMilestones(5).map((m) => m.level)).toEqual([2, 3, 5])
    expect(getUnlockedMilestones(100)).toHaveLength(MILESTONES.length)
  })

  it("finds the next milestone ahead, null past the last", () => {
    const lastLevel = MILESTONES[MILESTONES.length - 1]!.level
    expect(getNextMilestone(1)?.level).toBe(2)
    expect(getNextMilestone(3)?.level).toBe(5)
    expect(getNextMilestone(lastLevel)).toBeNull()
  })

  it("returns the milestone exactly at a level", () => {
    expect(getMilestoneAt(5)?.name).toBe("Committed")
    expect(getMilestoneAt(4)).toBeNull()
  })

  it("derives the headline rank from the highest unlocked milestone", () => {
    const last = MILESTONES[MILESTONES.length - 1]!
    expect(getRankTitle(1)).toBe(STARTING_RANK)
    expect(getRankTitle(2)).toBe("First Steps")
    expect(getRankTitle(6)).toBe("Committed")
    expect(getRankTitle(last.level + 5)).toBe(last.name)
  })

  it("treats title milestones as needing no claim", () => {
    expect(
      isClaimable({ level: 2, name: "x", tagline: "", kind: "title" }),
    ).toBe(false)
    expect(
      isClaimable({ level: 3, name: "x", tagline: "", kind: "diploma" }),
    ).toBe(true)
  })
})
