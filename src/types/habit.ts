export type HabitFrequency = "daily" | "weekly"

export type Habit = {
  id: string
  userId: string
  title: string
  description: string | null
  icon: string | null
  color: string | null
  frequency: HabitFrequency
  archived: boolean
  createdAt: string
  updatedAt: string
}

export type HabitCompletion = {
  id: string
  habitId: string
  completedAt: string
}
