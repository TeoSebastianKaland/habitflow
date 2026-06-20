import { describe, it, expect, vi, beforeEach } from "vitest"

type UpdateCall = { values: Record<string, unknown>; id: string }

const updateCalls: UpdateCall[] = []
let updateError: { message: string } | null = null

const habitsTable = {
  update: vi.fn((values: Record<string, unknown>) => ({
    eq: vi.fn((_column: string, id: string) => {
      updateCalls.push({ values, id })
      return Promise.resolve({ error: updateError })
    }),
  })),
}

vi.mock("@/lib/api/supabase", () => ({
  supabase: { from: vi.fn(() => habitsTable) },
}))

import { reorderHabits } from "./api"

describe("reorderHabits", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    updateCalls.length = 0
    updateError = null
  })

  it("writes one position update per entry, keyed by id", async () => {
    await reorderHabits([
      { id: "a", position: 0 },
      { id: "b", position: 1 },
    ])

    expect(updateCalls).toEqual([
      { values: { position: 0 }, id: "a" },
      { values: { position: 1 }, id: "b" },
    ])
  })

  it("makes no request when nothing changed", async () => {
    await reorderHabits([])

    expect(habitsTable.update).not.toHaveBeenCalled()
  })

  it("throws when any single-row update fails", async () => {
    updateError = { message: "row level security" }

    await expect(
      reorderHabits([{ id: "a", position: 0 }]),
    ).rejects.toMatchObject({ message: "row level security" })
  })
})
