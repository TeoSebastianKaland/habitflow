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
    const existingItems = input.routineItems.filter((item) => item.id)
    const existingItemIds = existingItems.map((item) => item.id as string)
    const newItems = input.routineItems.filter((item) => !item.id)

    if (existingItemIds.length > 0) {
      const { error: deleteRemovedError } = await client
        .from("habits")
        .delete()
        .eq("parent_habit_id", habitId)
        .not("id", "in", `(${existingItemIds.join(",")})`)

      if (deleteRemovedError) throw deleteRemovedError
    } else {
      const { error: deleteAllError } = await client
        .from("habits")
        .delete()
        .eq("parent_habit_id", habitId)

      if (deleteAllError) throw deleteAllError
    }

    for (const [index, item] of existingItems.entries()) {
      const { error: updateItemError } = await client
        .from("habits")
        .update({
          title: item.title,
          icon: input.icon,
          color: input.color,
          frequency: input.frequency,
          schedule_days: input.scheduleDays,
          archived: false,
          position: index,
        })
        .eq("id", item.id as string)
        .eq("parent_habit_id", habitId)

      if (updateItemError) throw updateItemError
    }

    if (newItems.length > 0) {
      const { error: createItemsError } = await client.from("habits").insert(
        newItems.map((item, index) => ({
          user_id: data.user_id,
          parent_habit_id: habitId,
          title: item.title,
          description: null,
          icon: input.icon,
          color: input.color,
          frequency: input.frequency,
          schedule_days: input.scheduleDays,
          position: existingItems.length + index,
        })),
      )

      if (createItemsError) throw createItemsError
    }
  } else {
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

export async function listHabitCompletionHistory() {
  const client = requireSupabase()
  const { data, error } = await client
    .from("habit_completions")
    .select("*")
    .order("completed_on", { ascending: true })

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
