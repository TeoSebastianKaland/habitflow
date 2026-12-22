import { describe, expect, it } from "vitest"
import {
  calculateProtectedStreak,
  countXpEligibleCompletions,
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
  reminderTime: null,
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
  Array.from(
    { length: end - start + 1 },
    (_, i) => `2024-01-${String(start + i).padStart(2, "0")}`,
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
    const result = calculateProtectedStreak(
      habit,
      done(days(8, 10)),
      "2024-01-10",
    )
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
    const result = calculateProtectedStreak(
      habit,
      done(days(1, 2)),
      "2024-01-03",
    )
    expect(result.current).toBe(2)
    expect(result.isAtRisk).toBe(true)
  })

  // Regression: a frozen miss resets the token-earning counter, so tokens must
  // be able to re-accumulate from scratch after one is spent. Previously
  // untested — the only freeze tests covered a single earn/spend cycle.
  it("re-earns a freeze token after spending one", () => {
    // Jan 1–7 earn token #1; Jan 8 missed (token spent); Jan 9–15 earn token #2.
    const completions = done([...days(1, 7), ...days(9, 15)])
    const result = calculateProtectedStreak(habit, completions, "2024-01-15")
    expect(result.current).toBe(14) // run survived the freeze, never reset
    expect(result.freezeTokens).toBe(1) // a fresh token earned after the spend
  })
})

describe("calculateProtectedStreak — weekly", () => {
  const weekly: Habit = { ...habit, frequency: "weekly" }

  // Migrated from the retired plain-streak engine: weekly habits now run on the
  // same freeze-protected walk, so "longest"/best no longer diverges from daily.
  it("counts consecutive completed weeks", () => {
    // Completed in the week of Jan 1 and the week of Jan 8; today in week of Jan 8.
    const result = calculateProtectedStreak(
      weekly,
      done(["2024-01-03", "2024-01-10"]),
      "2024-01-10",
    )
    expect(result.current).toBe(2)
    expect(result.best).toBe(2)
    expect(result.isRecord).toBe(true)
  })

  it("breaks on an uncovered missed week but keeps the past best", () => {
    // Weeks of Jan 1 and Jan 8 done, week of Jan 15 missed, week of Jan 22 done.
    const result = calculateProtectedStreak(
      weekly,
      done(["2024-01-01", "2024-01-08", "2024-01-22"]),
      "2024-01-22",
    )
    expect(result.current).toBe(1)
    expect(result.best).toBe(2)
    expect(result.recordToBeat).toBe(2)
    expect(result.isRecord).toBe(false)
  })
})

// Scheduled Monday to Saturday (Sunday is 0 and is left out). 2024-01-08 is a
// Monday, 2024-01-13 a Saturday, 2024-01-14 the Sunday rest day and 2024-01-15
// the next Monday. The habit is created on that first Monday (noon UTC, so the
// date is the same in every time zone), so no earlier days are walked. A freeze
// token needs 7 planned days in a row and a Monday-to-Saturday week has only
// 6, so no token exists before the first Sunday that could hide a break.
describe("calculateProtectedStreak — scheduled Monday to Saturday", () => {
  const monToSat: Habit = {
    ...habit,
    scheduleDays: [1, 2, 3, 4, 5, 6],
    createdAt: "2024-01-08T12:00:00Z",
  }
  const firstWeek = days(8, 13)

  it("does not break the streak on the unscheduled Sunday", () => {
    const result = calculateProtectedStreak(
      monToSat,
      done([...firstWeek, "2024-01-15"]),
      "2024-01-15",
    )
    expect(result.current).toBe(7)
    expect(result.best).toBe(7)
    // Monday is the 7th planned day in a row, so the Sunday did not reset the
    // token-earning count either.
    expect(result.freezeTokens).toBe(1)
  })

  it("keeps the streak unchanged when viewed on the Sunday", () => {
    const onSaturday = calculateProtectedStreak(
      monToSat,
      done(firstWeek),
      "2024-01-13",
    )
    const onSunday = calculateProtectedStreak(
      monToSat,
      done(firstWeek),
      "2024-01-14",
    )
    expect(onSaturday.current).toBe(6)
    expect(onSunday).toEqual(onSaturday)
    expect(onSunday.isAtRisk).toBe(false) // nothing is due on a rest day
  })

  it("still counts through Saturday on Monday before the habit is done", () => {
    const result = calculateProtectedStreak(
      monToSat,
      done(firstWeek),
      "2024-01-15",
    )
    expect(result.current).toBe(6)
    expect(result.isAtRisk).toBe(true) // due today, not a break
  })

  it("breaks the streak when a scheduled day is missed", () => {
    // Thursday 2024-01-11 is skipped after only 3 planned days in a row.
    const completions = done([
      "2024-01-08",
      "2024-01-09",
      "2024-01-10",
      "2024-01-12",
      "2024-01-13",
    ])
    // No token had been earned before the miss, so none can absorb it.
    expect(
      calculateProtectedStreak(monToSat, completions, "2024-01-10")
        .freezeTokens,
    ).toBe(0)

    const result = calculateProtectedStreak(monToSat, completions, "2024-01-13")
    expect(result.current).toBe(2)
    expect(result.best).toBe(3)
    expect(result.recordToBeat).toBe(3)
    expect(result.freezeTokens).toBe(0)
  })

  it("neither adds to nor breaks the streak when done on the Sunday", () => {
    // Viewed on the Sunday itself.
    expect(
      calculateProtectedStreak(
        monToSat,
        done([...firstWeek, "2024-01-14"]),
        "2024-01-14",
      ),
    ).toEqual(calculateProtectedStreak(monToSat, done(firstWeek), "2024-01-14"))

    // Viewed on Monday after doing it again: the Sunday does not count, and
    // the run carries straight from Saturday to Monday.
    const withSunday = calculateProtectedStreak(
      monToSat,
      done([...firstWeek, "2024-01-14", "2024-01-15"]),
      "2024-01-15",
    )
    expect(withSunday).toEqual(
      calculateProtectedStreak(
        monToSat,
        done([...firstWeek, "2024-01-15"]),
        "2024-01-15",
      ),
    )
    expect(withSunday.current).toBe(7)
  })

  it("does not spend a freeze token on an unscheduled day", () => {
    // Mon 8 to Sat 13 and Mon 15 are 7 planned days in a row: token earned.
    // Tue 16 to Sat 20 done, Sunday 21 is a rest day, viewed Monday 22 before
    // it is done.
    const result = calculateProtectedStreak(
      monToSat,
      done([...firstWeek, ...days(15, 20)]),
      "2024-01-22",
    )
    expect(result.current).toBe(12)
    expect(result.freezeTokens).toBe(1)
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

describe("countXpEligibleCompletions", () => {
  const makeHabit = (over: Partial<Habit>): Habit => ({
    ...habit,
    ...over,
  })

  const completion = (
    habitId: string,
    completedOn: string,
  ): HabitCompletion => ({
    id: `${habitId}-${completedOn}`,
    habitId,
    completedOn,
    completedAt: "",
  })

  // Regression: completing a routine writes an aggregate row for the parent
  // *and* one per child item. Counting raw rows inflated XP/level ~Nx for any
  // user with routines. Parent rows must be excluded from the XP count.
  it("excludes routine-parent completion rows", () => {
    const habits = [
      makeHabit({ id: "routine", routineType: "morning", parentHabitId: null }),
      makeHabit({ id: "item-1", parentHabitId: "routine" }),
      makeHabit({ id: "item-2", parentHabitId: "routine" }),
      makeHabit({ id: "solo", parentHabitId: null, routineType: null }),
    ]
    // One day: the routine toggle logged parent + 2 items, plus the solo habit.
    const completions = [
      completion("routine", "2024-01-01"),
      completion("item-1", "2024-01-01"),
      completion("item-2", "2024-01-01"),
      completion("solo", "2024-01-01"),
    ]

    // 4 raw rows, but the parent is an aggregate — 3 real units of work.
    expect(countXpEligibleCompletions(habits, completions)).toBe(3)
  })

  it("counts every completion when there are no routines", () => {
    const habits = [makeHabit({ id: "solo", routineType: null })]
    const completions = [
      completion("solo", "2024-01-01"),
      completion("solo", "2024-01-02"),
    ]
    expect(countXpEligibleCompletions(habits, completions)).toBe(2)
  })
})

describe("getStreakMilestone", () => {
  it("returns the milestone only on an exact hit", () => {
    expect(getStreakMilestone(7)).toBe(7)
    expect(getStreakMilestone(30)).toBe(30)
    expect(getStreakMilestone(8)).toBeNull()
  })
})
