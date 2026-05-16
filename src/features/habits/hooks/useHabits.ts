import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createHabit,
  deleteHabit,
  listHabits,
  setHabitArchived,
  updateHabit,
  type HabitInput,
} from "@/features/habits/api"
import type { Habit } from "@/types/habit"

export const habitsQueryKey = ["habits"] as const

type HabitsSnapshot = {
  previousHabits?: Habit[]
}

export function useHabits() {
  return useQuery({
    queryKey: habitsQueryKey,
    queryFn: listHabits,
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
