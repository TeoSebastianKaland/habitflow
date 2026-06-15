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
    scheduleDays: row.schedule_days as HabitScheduleDay[] | null,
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
      routine_type: input.routineType,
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

    // 1. Delete removed routine items
    const deleteQuery = client
      .from("habits")
      .delete()
      .eq("parent_habit_id", habitId)

    if (existingItemIds.length > 0) {
      void deleteQuery.not("id", "in", `(${existingItemIds.join(",")})`)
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

export async function completeHabit(habitId: string, completedOn: string) {
  const client = requireSupabase()
  const { data, error } = await client
    .from("habit_completions")
    .upsert(
      {
        habit_id: habitId,
        completed_on: completedOn,
        completed_at: new Date().toISOString(),
      },
      { onConflict: "habit_id,completed_on" },
    )
    .select()
    .single()

  if (error) throw error

  return mapHabitCompletion(data)
}

export async function undoHabitCompletion(
  habitId: string,
  completedOn: string,
) {
  const client = requireSupabase()
  const { error } = await client
    .from("habit_completions")
    .delete()
    .eq("habit_id", habitId)
    .eq("completed_on", completedOn)

  if (error) throw error
}

/**
 * All-time count of the user's completions (RLS-scoped), used to derive XP.
 * Head request — returns the count only, no rows.
 */
export async function countHabitCompletions() {
  const client = requireSupabase()
  const { count, error } = await client
    .from("habit_completions")
    .select("*", { count: "exact", head: true })

  if (error) throw error

  return count ?? 0
}
