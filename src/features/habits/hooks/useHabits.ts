import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  completeHabit,
  createHabit,
  deleteHabit,
  listHabitCompletionHistory,
  listHabits,
  listHabitCompletions,
  setHabitArchived,
  undoHabitCompletion,
  updateHabit,
  type HabitInput,
} from "@/features/habits/api"
import type { Habit, HabitCompletion } from "@/types/habit"

export const habitsQueryKey = ["habits"] as const
export const habitCompletionsQueryKey = (completedOn: string) =>
  ["habit-completions", completedOn] as const
export const habitCompletionHistoryQueryKey = [
  "habit-completion-history",
] as const

type HabitsSnapshot = {
  previousHabits?: Habit[]
}

type HabitCompletionsSnapshot = {
  previousCompletions?: HabitCompletion[]
  previousHistory?: HabitCompletion[]
}

export function useHabits() {
  return useQuery({
    queryKey: habitsQueryKey,
    queryFn: listHabits,
  })
}

export function useHabitCompletions(completedOn: string) {
  return useQuery({
    queryKey: habitCompletionsQueryKey(completedOn),
    queryFn: () => listHabitCompletions(completedOn),
  })
}

export function useHabitCompletionHistory() {
  return useQuery({
    queryKey: habitCompletionHistoryQueryKey,
    queryFn: listHabitCompletionHistory,
  })
}

export function useCreateHabit(userId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: HabitInput) => {
      if (!userId) throw new Error("You must be signed in to create habits.")
      return createHabit(userId, input)
    },
    onMutate: async (input): Promise<HabitsSnapshot> => {
      await queryClient.cancelQueries({ queryKey: habitsQueryKey })
      const previousHabits = queryClient.getQueryData<Habit[]>(habitsQueryKey)
      const now = new Date().toISOString()

      if (userId) {
        queryClient.setQueryData<Habit[]>(habitsQueryKey, (current = []) => [
          {
            id: `temporary-${crypto.randomUUID()}`,
            userId,
            title: input.title,
            description: input.description,
            icon: input.icon,
            color: input.color,
            frequency: input.frequency,
            scheduleDays: input.scheduleDays,
            archived: false,
            createdAt: now,
            updatedAt: now,
          },
          ...current,
        ])
      }

      return { previousHabits }
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(habitsQueryKey, context?.previousHabits ?? [])
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: habitsQueryKey })
    },
  })
}

export function useUpdateHabit() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ habitId, input }: { habitId: string; input: HabitInput }) =>
      updateHabit(habitId, input),
    onMutate: async ({ habitId, input }): Promise<HabitsSnapshot> => {
      await queryClient.cancelQueries({ queryKey: habitsQueryKey })
      const previousHabits = queryClient.getQueryData<Habit[]>(habitsQueryKey)
      const now = new Date().toISOString()

      queryClient.setQueryData<Habit[]>(habitsQueryKey, (current = []) =>
        current.map((habit) =>
          habit.id === habitId
            ? {
                ...habit,
                ...input,
                updatedAt: now,
              }
            : habit,
        ),
      )

      return { previousHabits }
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(habitsQueryKey, context?.previousHabits ?? [])
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: habitsQueryKey })
    },
  })
}

export function useArchiveHabit() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      habitId,
      archived,
    }: {
      habitId: string
      archived: boolean
    }) => setHabitArchived(habitId, archived),
    onMutate: async ({ habitId, archived }): Promise<HabitsSnapshot> => {
      await queryClient.cancelQueries({ queryKey: habitsQueryKey })
      const previousHabits = queryClient.getQueryData<Habit[]>(habitsQueryKey)
      const now = new Date().toISOString()

      queryClient.setQueryData<Habit[]>(habitsQueryKey, (current = []) =>
        current.map((habit) =>
          habit.id === habitId
            ? {
                ...habit,
                archived,
                updatedAt: now,
              }
            : habit,
        ),
      )

      return { previousHabits }
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(habitsQueryKey, context?.previousHabits ?? [])
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: habitsQueryKey })
    },
  })
}

export function useDeleteHabit() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteHabit,
    onMutate: async (habitId): Promise<HabitsSnapshot> => {
      await queryClient.cancelQueries({ queryKey: habitsQueryKey })
      const previousHabits = queryClient.getQueryData<Habit[]>(habitsQueryKey)

      queryClient.setQueryData<Habit[]>(habitsQueryKey, (current = []) =>
        current.filter((habit) => habit.id !== habitId),
      )

      return { previousHabits }
    },
    onError: (_error, _habitId, context) => {
      queryClient.setQueryData(habitsQueryKey, context?.previousHabits ?? [])
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: habitsQueryKey })
    },
  })
}

export function useToggleHabitCompletion(completedOn: string) {
  const queryClient = useQueryClient()
  const queryKey = habitCompletionsQueryKey(completedOn)

  return useMutation({
    mutationFn: async ({
      habitId,
      isCompleted,
    }: {
      habitId: string
      isCompleted: boolean
    }) => {
      if (isCompleted) {
        await undoHabitCompletion(habitId, completedOn)
        return
      }

      await completeHabit(habitId, completedOn)
    },
    onMutate: async ({
      habitId,
      isCompleted,
    }): Promise<HabitCompletionsSnapshot> => {
      await queryClient.cancelQueries({ queryKey })
      await queryClient.cancelQueries({
        queryKey: habitCompletionHistoryQueryKey,
      })
      const previousCompletions =
        queryClient.getQueryData<HabitCompletion[]>(queryKey)
      const previousHistory = queryClient.getQueryData<HabitCompletion[]>(
        habitCompletionHistoryQueryKey,
      )
      const now = new Date().toISOString()
      const optimisticCompletion: HabitCompletion = {
        id: `temporary-${crypto.randomUUID()}`,
        habitId,
        completedOn,
        completedAt: now,
      }

      queryClient.setQueryData<HabitCompletion[]>(queryKey, (current = []) => {
        if (isCompleted) {
          return current.filter((completion) => completion.habitId !== habitId)
        }

        return [...current, optimisticCompletion]
      })

      queryClient.setQueryData<HabitCompletion[]>(
        habitCompletionHistoryQueryKey,
        (current = []) => {
          if (isCompleted) {
            return current.filter(
              (completion) =>
                !(
                  completion.habitId === habitId &&
                  completion.completedOn === completedOn
                ),
            )
          }

          return [...current, optimisticCompletion]
        },
      )

      return { previousCompletions, previousHistory }
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(queryKey, context?.previousCompletions ?? [])
      queryClient.setQueryData(
        habitCompletionHistoryQueryKey,
        context?.previousHistory ?? [],
      )
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey })
      void queryClient.invalidateQueries({
        queryKey: habitCompletionHistoryQueryKey,
      })
    },
  })
}
