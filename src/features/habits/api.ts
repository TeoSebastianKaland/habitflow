import { supabase } from "@/lib/api/supabase"
import type { Habit, HabitFrequency } from "@/types/habit"
import type { Database } from "@/types/database"

type HabitRow = Database["public"]["Tables"]["habits"]["Row"]

export type HabitInput = {
  title: string
  description: string | null
  icon: string | null
  color: string | null
  frequency: HabitFrequency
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
    title: row.title,
    description: row.description,
    icon: row.icon,
    color: row.color,
    frequency: row.frequency,
    archived: row.archived,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listHabits() {
  const client = requireSupabase()
  const { data, error } = await client
    .from("habits")
    .select("*")
    .order("archived", { ascending: true })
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
    })
    .select()
    .single()

  if (error) throw error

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
    })
    .eq("id", habitId)
    .select()
    .single()

  if (error) throw error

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
