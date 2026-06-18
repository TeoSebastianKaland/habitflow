export type HabitFrequency = "daily" | "weekly"
export type HabitScheduleDay = 0 | 1 | 2 | 3 | 4 | 5 | 6
export type RoutineType = "morning" | "night"

export type Habit = {
  id: string
  userId: string
  parentHabitId: string | null
  routineType: RoutineType | null
  position: number
  title: string
  description: string | null
  icon: string | null
  color: string | null
  frequency: HabitFrequency
  scheduleDays: HabitScheduleDay[] | null
  /** Local "HH:MM" daily reminder time, or null when no reminder is set. */
  reminderTime: string | null
  archived: boolean
  createdAt: string
  updatedAt: string
}

export type HabitCompletion = {
  id: string
  habitId: string
  completedOn: string
  completedAt: string
}
