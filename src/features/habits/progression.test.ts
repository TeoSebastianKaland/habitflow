import { describe, expect, it } from "vitest"
import {
  calculateProtectedStreak,
  getLevelProgress,
  getStreakMilestone,
  levelFromXp,
  xpFromCompletionCount,
} from "./progression"
import type { Habit, HabitCompletion } from "@/types/habit"

const habit: Habit = {
  id: "h1",
  userId: "u1",
  title: "Cold shower",
  description: null,
  icon: null,
  color: null,
  frequency: "daily",
  scheduleDays: null,
  archived: false,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  position: 0,
  parentHabitId: null,
  routineType: null,
}

const done = (dates: string[]): HabitCompletion[] =>
  dates.map((completedOn, index) => ({
    id: `c${index}`,
    habitId: "h1",
    completedOn,
    completedAt: "",
  }))

const days = (start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, i) =>
    `2024-01-${String(start + i).padStart(2, "0")}`,
  )

describe("calculateProtectedStreak", () => {
  it("returns an empty streak with no completions", () => {
    expect(calculateProtectedStreak(habit, [], "2024-01-10")).toMatchObject({
      current: 0,
      best: 0,
      isRecord: false,
    })
  })

  it("counts a clean run and flags it as a new record", () => {
    const result = calculateProtectedStreak(habit, done(days(8, 10)), "2024-01-10")
    expect(result.current).toBe(3)
    expect(result.best).toBe(3)
    expect(result.recordToBeat).toBe(0)
    expect(result.isRecord).toBe(true)
  })

  it("spends an earned freeze token to survive one missed day", () => {
    // 8 done (earns a token at day 7), day 9 missed, 10-11 done.
    const completions = done([...days(1, 8), "2024-01-10", "2024-01-11"])
    const result = calculateProtectedStreak(habit, completions, "2024-01-11")
    // Run survives the gap: 8 + 2 = 10, not reset to 2.
    expect(result.current).toBe(10)
    expect(result.freezeTokens).toBe(0) // the earned token was consumed
  })

  it("breaks the run when a miss is not covered by a token", () => {
    // Only 3 consecutive (no token earned), then a miss, then 1.
    const completions = done([...days(1, 3), "2024-01-05"])
    const result = calculateProtectedStreak(habit, completions, "2024-01-05")
    expect(result.current).toBe(1)
    expect(result.recordToBeat).toBe(3)
    expect(result.best).toBe(3)
    expect(result.deltaToRecord).toBe(-2)
    expect(result.isRecord).toBe(false)
  })

  it("treats today-not-yet-done as at-risk, not a break", () => {
    const result = calculateProtectedStreak(habit, done(days(1, 2)), "2024-01-03")
    expect(result.current).toBe(2)
    expect(result.isAtRisk).toBe(true)
  })
})

describe("xp & levels", () => {
  it("derives xp from completion count", () => {
    expect(xpFromCompletionCount(125)).toBe(1250)
  })

  it("maps xp onto the 50·L² curve", () => {
    expect(levelFromXp(0)).toBe(1)
    expect(levelFromXp(200)).toBe(2)
    expect(levelFromXp(1250)).toBe(5)
    expect(levelFromXp(5000)).toBe(10)
  })

  it("reports progress within a level", () => {
    const start = getLevelProgress(200) // exactly level 2
    expect(start.level).toBe(2)
    expect(start.intoLevel).toBe(0)
    expect(start.ratio).toBe(0)

    const mid = getLevelProgress(100) // level 1, range [0, 200)
    expect(mid.level).toBe(1)
    expect(mid.ratio).toBeCloseTo(0.5)
  })
})

describe("getStreakMilestone", () => {
  it("returns the milestone only on an exact hit", () => {
    expect(getStreakMilestone(7)).toBe(7)
    expect(getStreakMilestone(30)).toBe(30)
    expect(getStreakMilestone(8)).toBeNull()
  })
})
