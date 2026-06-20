import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useTodayKey } from "@/hooks/useTodayKey"

describe("useTodayKey", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-06-20T23:59:58"))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("returns today's key on mount", () => {
    const { result } = renderHook(() => useTodayKey())
    expect(result.current).toBe("2026-06-20")
  })

  it("rolls over to the new day at midnight while foregrounded", () => {
    const { result } = renderHook(() => useTodayKey())
    expect(result.current).toBe("2026-06-20")

    act(() => {
      vi.advanceTimersByTime(5_000) // cross local midnight
    })

    expect(result.current).toBe("2026-06-21")
  })

  it("refreshes the day when the document becomes visible again", () => {
    const { result } = renderHook(() => useTodayKey())
    expect(result.current).toBe("2026-06-20")

    // Simulate the app being resumed the next day (no reload, as on iOS).
    act(() => {
      vi.setSystemTime(new Date("2026-06-21T08:00:00"))
      vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible")
      document.dispatchEvent(new Event("visibilitychange"))
    })

    expect(result.current).toBe("2026-06-21")
  })

  it("does not change the key when the day is unchanged", () => {
    const { result, rerender } = renderHook(() => useTodayKey())
    const first = result.current

    act(() => {
      window.dispatchEvent(new Event("focus"))
    })
    rerender()

    expect(result.current).toBe(first)
  })
})
