import { describe, expect, it } from "vitest"
import {
  getCompletedPeriods,
  getCreatedDateKey,
  getExpectedPeriods,
  isHabitAvailable,
} from "./engine"
import type { Habit, HabitCompletion } from "@/types/habit"

describe("habit engine", () => {
  const mockHabit: Habit = {
    id: "h1",
    userId: "u1",
    title: "Test Habit",
    description: null,
    icon: null,
    color: null,
    frequency: "daily",
    scheduleDays: null,
    reminderTime: null,
    archived: false,
    createdAt: "2024-01-01T12:00:00Z",
    updatedAt: "2024-01-01T12:00:00Z",
    position: 0,
    parentHabitId: null,
    routineType: null,
  }

  describe("getCreatedDateKey", () => {
    it("returns YYYY-MM-DD from createdAt", () => {
      expect(getCreatedDateKey(mockHabit)).toBe("2024-01-01")
    })
  })

  describe("isHabitAvailable", () => {
    it("is true if dateKey is after or equal to creation", () => {
      expect(isHabitAvailable(mockHabit, "2024-01-01")).toBe(true)
      expect(isHabitAvailable(mockHabit, "2024-01-02")).toBe(true)
      expect(isHabitAvailable(mockHabit, "2023-12-31")).toBe(false)
    })
  })

  describe("getExpectedPeriods", () => {
    it("calculates expected daily periods within range", () => {
      const periods = getExpectedPeriods(mockHabit, "2024-01-01", "2024-01-03")
      expect(Array.from(periods)).toEqual(["2024-01-01", "2024-01-02", "2024-01-03"])
    })

    it("respects custom schedule days", () => {
      const customHabit: Habit = { ...mockHabit, scheduleDays: [1, 3] } // Mon, Wed
      // 2024-01-01 is Monday, 2024-01-02 is Tuesday, 2024-01-03 is Wednesday
      const periods = getExpectedPeriods(customHabit, "2024-01-01", "2024-01-03")
      expect(Array.from(periods)).toEqual(["2024-01-01", "2024-01-03"])
    })

    it("handles weekly habits", () => {
      const weeklyHabit: Habit = { ...mockHabit, frequency: "weekly" }
      const periods = getExpectedPeriods(weeklyHabit, "2024-01-01", "2024-01-15")
      // Weeks of Jan 1, Jan 8, Jan 15
      expect(periods.size).toBe(3)
      expect(Array.from(periods)[0]).toBe("2024-01-01")
    })
  })

  describe("getCompletedPeriods", () => {
    it("filters completions outside range", () => {
      const completions: HabitCompletion[] = [
        { id: "c1", habitId: "h1", completedOn: "2024-01-01", completedAt: "" },
        { id: "c2", habitId: "h1", completedOn: "2024-01-05", completedAt: "" },
      ]
      const periods = getCompletedPeriods(mockHabit, completions, "2024-01-01", "2024-01-03")
      expect(Array.from(periods)).toEqual(["2024-01-01"])
    })

    it("ignores completions on unscheduled days for daily habits", () => {
      const customHabit: Habit = { ...mockHabit, scheduleDays: [1] } // Monday only
      const completions: HabitCompletion[] = [
        { id: "c1", habitId: "h1", completedOn: "2024-01-01", completedAt: "" }, // Monday
        { id: "c2", habitId: "h1", completedOn: "2024-01-02", completedAt: "" }, // Tuesday
      ]
      const periods = getCompletedPeriods(customHabit, completions)
      expect(Array.from(periods)).toEqual(["2024-01-01"])
    })
  })
})
