import { describe, it, expect, vi, beforeEach } from "vitest"
import { act, renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"
import {
  habitCompletionHistoryQueryKey,
  useHabitCompletionHistory,
  useToggleHabitCompletion,
} from "./useHabits"
import * as api from "@/features/habits/api"
import type { HabitCompletion } from "@/types/habit"

vi.mock("@/features/habits/api")

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe("useHabitCompletionHistory", () => {
  beforeEach(() => vi.clearAllMocks())

  // Regression: streaks/calendar walk from each habit's creation date, so the
  // history fetch must be unbounded. A re-introduced day-window would silently
  // truncate long runs (a 200-day streak reading as ~90).
  it("fetches the full history with no date bound", async () => {
    vi.mocked(api.listHabitCompletionHistory).mockResolvedValue([])
    const { wrapper } = createWrapper()

    const { result } = renderHook(() => useHabitCompletionHistory(), {
      wrapper,
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(api.listHabitCompletionHistory).toHaveBeenCalledTimes(1)
    expect(api.listHabitCompletionHistory).toHaveBeenCalledWith()
  })
})

describe("useToggleHabitCompletion", () => {
  beforeEach(() => vi.clearAllMocks())

  // Regression: the optimistic write must land on the same key the history
  // query uses. A stale `sinceDays` suffix on either side made this a no-op.
  it("optimistically writes the completion into the history cache", async () => {
    // Keep the mutation pending so onSettled never overwrites the optimistic
    // state with a refetch.
    vi.mocked(api.completeHabits).mockReturnValue(new Promise(() => {}))
    const { queryClient, wrapper } = createWrapper()
    queryClient.setQueryData<HabitCompletion[]>(
      habitCompletionHistoryQueryKey,
      [],
    )

    const today = "2026-06-17"
    const { result } = renderHook(() => useToggleHabitCompletion(today), {
      wrapper,
    })

    act(() => {
      result.current.mutate({ habitId: "habit-1", isCompleted: false })
    })

    await waitFor(() => {
      const history = queryClient.getQueryData<HabitCompletion[]>(
        habitCompletionHistoryQueryKey,
      )
      expect(history).toHaveLength(1)
    })

    const history = queryClient.getQueryData<HabitCompletion[]>(
      habitCompletionHistoryQueryKey,
    )
    expect(history?.[0]).toMatchObject({
      habitId: "habit-1",
      completedOn: today,
    })
  })
})
