import { describe, expect, it } from "vitest"
import { buildCompletionSummary, buildDailyTrend } from "./calculations"
import type { Habit, HabitCompletion } from "@/types/habit"

describe("calculations", () => {
  const mockHabits: Habit[] = [
    {
      id: "h1",
      userId: "u1",
      title: "Daily Habit",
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
    },
  ]

  describe("buildCompletionSummary", () => {
    it("calculates summary correctly", () => {
      const completions: HabitCompletion[] = [
        { id: "c1", habitId: "h1", completedOn: "2024-01-10", completedAt: "" },
        { id: "c2", habitId: "h1", completedOn: "2024-01-09", completedAt: "" },
      ]
      const result = buildCompletionSummary(
        "Last 7 Days",
        mockHabits,
        completions,
        7,
        "2024-01-10",
      )

      expect(result.completed).toBe(2)
      expect(result.expected).toBe(7)
      expect(result.percentage).toBe(29) // Math.round(2/7 * 100)
    })
  })

  describe("buildDailyTrend", () => {
    it("returns correct number of points", () => {
      const result = buildDailyTrend(mockHabits, [], 7, "2024-01-10")
      expect(result).toHaveLength(7)
      expect(result[6]!.dateKey).toBe("2024-01-10")
      expect(result[0]!.dateKey).toBe("2024-01-04")
    })

    it("calculates daily points correctly", () => {
      const completions: HabitCompletion[] = [
        { id: "c1", habitId: "h1", completedOn: "2024-01-10", completedAt: "" },
      ]
      const result = buildDailyTrend(mockHabits, completions, 7, "2024-01-10")

      const todayPoint = result.find((p) => p.dateKey === "2024-01-10")
      expect(todayPoint?.completed).toBe(1)
      expect(todayPoint?.expected).toBe(1)

      const yesterdayPoint = result.find((p) => p.dateKey === "2024-01-09")
      expect(yesterdayPoint?.completed).toBe(0)
      expect(yesterdayPoint?.expected).toBe(1)
    })
  })
})
