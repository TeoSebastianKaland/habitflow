import { supabase } from "@/lib/api/supabase"
import type {
  Habit,
  HabitCompletion,
  HabitFrequency,
  HabitScheduleDay,
  RoutineType,
} from "@/types/habit"
import type { Database } from "@/types/database"

type HabitRow = Database["public"]["Tables"]["habits"]["Row"]
type HabitCompletionRow =
  Database["public"]["Tables"]["habit_completions"]["Row"]

export type HabitInput = {
  title: string
  description: string | null
  icon: string | null
  color: string | null
  frequency: HabitFrequency
  scheduleDays: HabitScheduleDay[] | null
  /** Local "HH:MM" daily reminder time, or null for no reminder. */
  reminderTime: string | null
  routineType: RoutineType | null
  routineItems: RoutineItemInput[]
}

export type RoutineItemInput = {
  id?: string
  title: string
}

function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase environment variables are missing.")
  }

  return supabase
}

/**
 * Keep only valid weekday indices (0–6). The DB has a CHECK constraint, but a
 * stray value would otherwise be cast straight into an invalid HabitScheduleDay.
 * `null` (every day) is preserved as-is.
 */
function parseScheduleDays(value: number[] | null): HabitScheduleDay[] | null {
  if (!value) return null
  return value.filter(
    (day): day is HabitScheduleDay =>
      Number.isInteger(day) && day >= 0 && day <= 6,
  )
}

export function mapHabit(row: HabitRow): Habit {
  return {
    id: row.id,
    userId: row.user_id,
    parentHabitId: row.parent_habit_id,
    routineType: row.routine_type,
    position: row.position,
    title: row.title,
    description: row.description,
    icon: row.icon,
    color: row.color,
    frequency: row.frequency,
    scheduleDays: parseScheduleDays(row.schedule_days),
    reminderTime: row.reminder_time,
    archived: row.archived,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function mapHabitCompletion(row: HabitCompletionRow): HabitCompletion {
  return {
    id: row.id,
    habitId: row.habit_id,
    completedOn: row.completed_on,
    completedAt: row.completed_at,
  }
}

export async function listHabits() {
  const client = requireSupabase()
  const { data, error } = await client
    .from("habits")
    .select("*")
    .order("archived", { ascending: true })
    .order("position", { ascending: true })
    .order("created_at", { ascending: false })

  if (error) throw error

  return data.map(mapHabit)
}

export async function createHabit(userId: string, input: HabitInput) {
  const client = requireSupabase()

  // New top-level habits land at the bottom of the list so they never disturb a
  // sequence the user has deliberately dragged into order. Position is the
  // current max + 1; the very first habit starts at 0.
  const { data: lastRow, error: positionError } = await client
    .from("habits")
    .select("position")
    .eq("user_id", userId)
    .is("parent_habit_id", null)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (positionError) throw positionError

  const nextPosition = (lastRow?.position ?? -1) + 1

  const { data, error } = await client
    .from("habits")
    .insert({
      user_id: userId,
      title: input.title,
      description: input.description,
      icon: input.icon,
      color: input.color,
      frequency: input.frequency,
      schedule_days: input.scheduleDays,
      reminder_time: input.reminderTime,
      routine_type: input.routineType,
      position: nextPosition,
    })
    .select()
    .single()

  if (error) throw error

  if (input.routineType && input.routineItems.length > 0) {
    const { error: routineItemsError } = await client.from("habits").insert(
      input.routineItems.map((item, index) => ({
        user_id: userId,
        parent_habit_id: data.id,
        title: item.title,
        description: null,
        icon: input.icon,
        color: input.color,
        frequency: input.frequency,
        schedule_days: input.scheduleDays,
        position: index,
        archived: false,
      })),
    )

    if (routineItemsError) throw routineItemsError
  }

  return mapHabit(data)
}

export async function updateHabit(habitId: string, input: HabitInput) {
  const client = requireSupabase()
  const { data, error } = await client
    .from("habits")
    .update({
      title: input.title,
      description: input.description,
      icon: input.icon,
      color: input.color,
      frequency: input.frequency,
      schedule_days: input.scheduleDays,
      reminder_time: input.reminderTime,
      routine_type: input.routineType,
    })
    .eq("id", habitId)
    .select()
    .single()

  if (error) throw error

  if (input.routineType) {
    const existingItemIds = input.routineItems
      .map((item) => item.id)
      .filter((id): id is string => Boolean(id))

    // 1. Delete removed routine items. Keep the items the form still
    //    references; only prune the ones that were removed.
    let deleteQuery = client
      .from("habits")
      .delete()
      .eq("parent_habit_id", habitId)

    if (existingItemIds.length > 0) {
      deleteQuery = deleteQuery.not(
        "id",
        "in",
        `(${existingItemIds.join(",")})`,
      )
    }

    const { error: deleteError } = await deleteQuery
    if (deleteError) throw deleteError

    // 2. Upsert existing and new routine items
    const { error: upsertError } = await client.from("habits").upsert(
      input.routineItems.map((item, index) => ({
        id: item.id,
        user_id: data.user_id,
        parent_habit_id: habitId,
        title: item.title,
        description: null,
        icon: input.icon,
        color: input.color,
        frequency: input.frequency,
        schedule_days: input.scheduleDays,
        position: index,
        archived: false,
      })),
    )

    if (upsertError) throw upsertError
  } else {
    // If routine type removed, delete all child habits
    const { error: deleteRoutineItemsError } = await client
      .from("habits")
      .delete()
      .eq("parent_habit_id", habitId)

    if (deleteRoutineItemsError) throw deleteRoutineItemsError
  }

  return mapHabit(data)
}

/**
 * Persist a new ordering for top-level habits. Each entry pins one habit to a
 * position; callers pass only the rows whose position actually changed, so
 * nudging two habits doesn't rewrite the whole list. The writes are independent
 * single-row updates (each guarded by RLS), so they run concurrently.
 *
 * Top-level habits are exempt from the `(parent_habit_id, position)` unique
 * index — that constraint only covers routine children — so positions can be
 * reassigned directly without a temp-shuffle dance.
 */
export async function reorderHabits(
  updates: { id: string; position: number }[],
) {
  if (updates.length === 0) return

  const client = requireSupabase()
  const results = await Promise.all(
    updates.map(({ id, position }) =>
      client.from("habits").update({ position }).eq("id", id),
    ),
  )

  const failed = results.find((result) => result.error)
  if (failed?.error) throw failed.error
}

export async function setHabitArchived(habitId: string, archived: boolean) {
  const client = requireSupabase()
  const { data, error } = await client
    .from("habits")
    .update({ archived })
    .eq("id", habitId)
    .select()
    .single()

  if (error) throw error

  return mapHabit(data)
}

export async function deleteHabit(habitId: string) {
  const client = requireSupabase()
  const { error } = await client.from("habits").delete().eq("id", habitId)

  if (error) throw error
}

export async function listHabitCompletions(completedOn: string) {
  const client = requireSupabase()
  const { data, error } = await client
    .from("habit_completions")
    .select("*")
    .eq("completed_on", completedOn)

  if (error) throw error

  return data.map(mapHabitCompletion)
}

export async function listHabitCompletionHistory(since?: string) {
  const client = requireSupabase()
  let query = client
    .from("habit_completions")
    .select("*")
    .order("completed_on", { ascending: true })

  if (since) {
    query = query.gte("completed_on", since)
  }

  const { data, error } = await query

  if (error) throw error

  return data.map(mapHabitCompletion)
}

/**
 * Mark one or more habits complete for a day in a single round-trip. Completing
 * a routine toggles the parent plus every child at once, so batching avoids an
 * N-row write storm. Idempotent via the (habit_id, completed_on) unique index.
 */
export async function completeHabits(habitIds: string[], completedOn: string) {
  if (habitIds.length === 0) return []

  const client = requireSupabase()
  const completedAt = new Date().toISOString()
  const { data, error } = await client
    .from("habit_completions")
    .upsert(
      habitIds.map((habitId) => ({
        habit_id: habitId,
        completed_on: completedOn,
        completed_at: completedAt,
      })),
      { onConflict: "habit_id,completed_on" },
    )
    .select()

  if (error) throw error

  return (data ?? []).map(mapHabitCompletion)
}

/** Remove a day's completions for one or more habits in a single round-trip. */
export async function undoHabitCompletions(
  habitIds: string[],
  completedOn: string,
) {
  if (habitIds.length === 0) return

  const client = requireSupabase()
  const { error } = await client
    .from("habit_completions")
    .delete()
    .in("habit_id", habitIds)
    .eq("completed_on", completedOn)

  if (error) throw error
}
