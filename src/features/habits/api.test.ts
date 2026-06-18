import { describe, it, expect, vi, beforeEach } from "vitest"

// A chainable, *immutable* stand-in for a PostgREST filter builder: each filter
// method returns a NEW builder carrying the accumulated filters. This is the
// case where the original `void deleteQuery.not(...)` bug bites — the filtered
// builder is discarded and the unfiltered one is awaited. Modelling it this way
// lets the test catch a regression to that pattern regardless of supabase-js's
// in-place-mutation behaviour.
type AwaitedFilters = string[]

function makeFilterBuilder(
  filters: AwaitedFilters,
  onAwait: (filters: AwaitedFilters) => void,
): Record<string, unknown> {
  return {
    eq: vi.fn(() => makeFilterBuilder(filters, onAwait)),
    not: vi.fn((column: string, operator: string, value: string) =>
      makeFilterBuilder(
        [...filters, `${column}.${operator}.${value}`],
        onAwait,
      ),
    ),
    then: (resolve: (value: { error: null }) => unknown) => {
      onAwait(filters)
      return Promise.resolve({ error: null }).then(resolve)
    },
  }
}

const habitRow = {
  id: "routine-1",
  user_id: "user-1",
  parent_habit_id: null,
  routine_type: "morning",
  position: 0,
  title: "Morning routine",
  description: null,
  icon: null,
  color: null,
  frequency: "daily",
  schedule_days: null,
  archived: false,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
}

let awaitedDeleteFilters: AwaitedFilters | null
let upsertPayload: Array<{ id?: string; title: string }> | null

const habitsTable = {
  update: vi.fn(() => ({
    eq: vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn(() => Promise.resolve({ data: habitRow, error: null })),
      })),
    })),
  })),
  delete: vi.fn(() =>
    makeFilterBuilder([], (filters) => {
      awaitedDeleteFilters = filters
    }),
  ),
  upsert: vi.fn((payload: Array<{ id?: string; title: string }>) => {
    upsertPayload = payload
    return Promise.resolve({ error: null })
  }),
}

vi.mock("@/lib/api/supabase", () => ({
  supabase: { from: vi.fn(() => habitsTable) },
}))

import { updateHabit, type HabitInput } from "./api"

const baseInput: HabitInput = {
  title: "Morning routine",
  description: null,
  icon: null,
  color: null,
  frequency: "daily",
  scheduleDays: null,
  reminderTime: null,
  routineType: "morning",
  routineItems: [
    { id: "item-keep", title: "Stretch" },
    { title: "New push-ups" },
  ],
}

describe("updateHabit (routine items)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    awaitedDeleteFilters = null
    upsertPayload = null
  })

  // Regression: the delete pruning removed routine items used to be built with
  // `void deleteQuery.not(...)`, discarding the filter so the awaited delete had
  // no `not("id", "in", ...)` guard — risking deletion of items the form still
  // references. The filtered builder must be the one actually awaited.
  it("preserves still-referenced items by applying the not-in filter to the awaited delete", async () => {
    await updateHabit("routine-1", baseInput)

    expect(awaitedDeleteFilters).not.toBeNull()
    expect(awaitedDeleteFilters).toContainEqual("id.in.(item-keep)")
  })

  it("upserts the existing item id alongside the new item", async () => {
    await updateHabit("routine-1", baseInput)

    expect(upsertPayload).not.toBeNull()
    const ids = upsertPayload!.map((item) => item.id)
    expect(ids).toContain("item-keep")
  })
})
