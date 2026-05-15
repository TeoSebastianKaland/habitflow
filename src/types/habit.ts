export type HabitFrequency = "daily" | "weekly"

export type Habit = {
  id: string
  userId: string
  title: string
  description?: string
  icon?: string
  color?: string
  frequency: HabitFrequency
  archived: boolean
  createdAt: string
}

export type HabitCompletion = {
  id: string
  habitId: string
  completedAt: string
}
