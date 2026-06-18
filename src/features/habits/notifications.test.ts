import { describe, expect, it } from "vitest"
import { notificationIdForHabit } from "./notifications"

describe("notificationIdForHabit", () => {
  it("is deterministic for the same habit id", () => {
    const id = "11111111-2222-3333-4444-555555555555"
    expect(notificationIdForHabit(id)).toBe(notificationIdForHabit(id))
  })

  it("differs for different habit ids", () => {
    expect(notificationIdForHabit("a")).not.toBe(notificationIdForHabit("b"))
  })

  it("stays within a positive 31-bit integer range", () => {
    for (const id of ["", "a", "long-uuid-like-string", "☺ unicode ☺"]) {
      const value = notificationIdForHabit(id)
      expect(Number.isInteger(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(0x7fffffff)
    }
  })
})
