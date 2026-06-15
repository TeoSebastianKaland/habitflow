import { describe, expect, it } from "vitest"
import { calculateHabitStreak } from "./streaks"
import type { Habit, HabitCompletion } from "@/types/habit"

describe("calculateHabitStreak", () => {
  const mockHabit: Habit = {
    id: "h1",
    userId: "u1",
    title: "Habit 1",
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

  it("returns 0 for no completions", () => {
    const result = calculateHabitStreak(mockHabit, [], "2024-01-10")
    expect(result).toEqual({ current: 0, longest: 0 })
  })

  it("calculates current streak correctly for daily habit", () => {
    const completions: HabitCompletion[] = [
      { id: "c1", habitId: "h1", completedOn: "2024-01-10", completedAt: "" },
      { id: "c2", habitId: "h1", completedOn: "2024-01-09", completedAt: "" },
      { id: "c3", habitId: "h1", completedOn: "2024-01-08", completedAt: "" },
    ]
    const result = calculateHabitStreak(mockHabit, completions, "2024-01-10")
    expect(result.current).toBe(3)
  })

  it("breaks streak when a day is missed", () => {
    const completions: HabitCompletion[] = [
      { id: "c1", habitId: "h1", completedOn: "2024-01-10", completedAt: "" },
      { id: "c2", habitId: "h1", completedOn: "2024-01-08", completedAt: "" },
    ]
    const result = calculateHabitStreak(mockHabit, completions, "2024-01-10")
    expect(result.current).toBe(1)
  })

  it("calculates longest streak correctly", () => {
    const completions: HabitCompletion[] = [
      { id: "c1", habitId: "h1", completedOn: "2024-01-10", completedAt: "" },
      { id: "c2", habitId: "h1", completedOn: "2024-01-09", completedAt: "" },
      { id: "c3", habitId: "h1", completedOn: "2024-01-07", completedAt: "" },
      { id: "c4", habitId: "h1", completedOn: "2024-01-06", completedAt: "" },
      { id: "c5", habitId: "h1", completedOn: "2024-01-05", completedAt: "" },
    ]
    const result = calculateHabitStreak(mockHabit, completions, "2024-01-10")
    expect(result.longest).toBe(3)
  })

  it("handles weekly habits correctly", () => {
    const weeklyHabit: Habit = { ...mockHabit, frequency: "weekly" }
    const completions: HabitCompletion[] = [
      { id: "c1", habitId: "h1", completedOn: "2024-01-10", completedAt: "" }, // Week of Jan 8
      { id: "c2", habitId: "h1", completedOn: "2024-01-03", completedAt: "" }, // Week of Jan 1
    ]
    const result = calculateHabitStreak(weeklyHabit, completions, "2024-01-10")
    expect(result.current).toBe(2)
  })
})
