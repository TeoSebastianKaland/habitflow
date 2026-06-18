import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  completeHabits,
  createHabit,
  deleteHabit,
  listHabitCompletionHistory,
  listHabits,
  listHabitCompletions,
  setHabitArchived,
  undoHabitCompletions,
  updateHabit,
  type HabitInput,
} from "@/features/habits/api"
import { getHabitErrorMessage } from "@/features/habits/errors"
import {
  cancelHabitReminder,
  reminderSupported,
  syncHabitReminder,
} from "@/features/habits/notifications"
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

/**
 * Full completion history, unbounded by date.
 *
 * Streaks and the habit calendar walk from each habit's creation date, so they
 * need *every* completion — a windowed fetch silently truncated long runs (a
 * 200-day streak read as ~90). Statistics slice their own bounded ranges out
 * of this set, so the extra rows are harmless there. Keying on the bare
 * `habitCompletionHistoryQueryKey` (no day-count suffix) also keeps it aligned
 * with the optimistic writes in `useToggleHabitCompletion`, which target that
 * exact key.
 */
export function useHabitCompletionHistory() {
  return useQuery({
    queryKey: habitCompletionHistoryQueryKey,
    queryFn: () => listHabitCompletionHistory(),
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
            parentHabitId: null,
            routineType: input.routineType,
            position: 0,
            title: input.title,
            description: input.description,
            icon: input.icon,
            color: input.color,
            frequency: input.frequency,
            scheduleDays: input.scheduleDays,
            reminderTime: input.reminderTime,
            archived: false,
            createdAt: now,
            updatedAt: now,
          },
          ...current,
        ])
      }

      return { previousHabits }
    },
    onSuccess: (data) => {
      // Schedule/cancel against the saved habit (real id + persisted time).
      void syncHabitReminder(data)
      toast.success(`Habit "${data.title}" created.`)
    },
    onError: (error, _input, context) => {
      queryClient.setQueryData(habitsQueryKey, context?.previousHabits ?? [])
      toast.error(getHabitErrorMessage(error))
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
                title: input.title,
                description: input.description,
                icon: input.icon,
                color: input.color,
                frequency: input.frequency,
                scheduleDays: input.scheduleDays,
                reminderTime: input.reminderTime,
                routineType: input.routineType,
                updatedAt: now,
              }
            : habit,
        ),
      )

      return { previousHabits }
    },
    onSuccess: (data) => {
      void syncHabitReminder(data)
      toast.success(`Habit "${data.title}" updated.`)
    },
    onError: (error, _input, context) => {
      queryClient.setQueryData(habitsQueryKey, context?.previousHabits ?? [])
      toast.error(getHabitErrorMessage(error))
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
    onSuccess: (data) => {
      toast.success(
        data.archived
          ? `Habit "${data.title}" archived.`
          : `Habit "${data.title}" unarchived.`,
      )
    },
    onError: (error, _input, context) => {
      queryClient.setQueryData(habitsQueryKey, context?.previousHabits ?? [])
      toast.error(getHabitErrorMessage(error))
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
        current.filter(
          (habit) => habit.id !== habitId && habit.parentHabitId !== habitId,
        ),
      )

      return { previousHabits }
    },
    onSuccess: (_data, habitId) => {
      // The habit (and any reminder) is gone; drop its scheduled notification.
      if (reminderSupported()) void cancelHabitReminder(habitId).catch(() => {})
      toast.success("Habit deleted.")
    },
    onError: (error, _habitId, context) => {
      queryClient.setQueryData(habitsQueryKey, context?.previousHabits ?? [])
      toast.error(getHabitErrorMessage(error))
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
      habitIds,
      habitId,
      isCompleted,
    }: {
      habitId: string
      habitIds?: string[]
      isCompleted: boolean
    }) => {
      const targetHabitIds = habitIds ?? [habitId]

      if (isCompleted) {
        await undoHabitCompletions(targetHabitIds, completedOn)
        return
      }

      await completeHabits(targetHabitIds, completedOn)
    },
    onMutate: async ({
      habitIds,
      habitId,
      isCompleted,
    }): Promise<HabitCompletionsSnapshot> => {
      const targetHabitIds = habitIds ?? [habitId]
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
      const optimisticCompletions = targetHabitIds.map<HabitCompletion>(
        (targetHabitId) => ({
          id: `temporary-${crypto.randomUUID()}`,
          habitId: targetHabitId,
          completedOn,
          completedAt: now,
        }),
      )

      queryClient.setQueryData<HabitCompletion[]>(queryKey, (current = []) => {
        if (isCompleted) {
          return current.filter(
            (completion) => !targetHabitIds.includes(completion.habitId),
          )
        }

        const currentHabitIds = new Set(
          current.map((completion) => completion.habitId),
        )

        return [
          ...current,
          ...optimisticCompletions.filter(
            (completion) => !currentHabitIds.has(completion.habitId),
          ),
        ]
      })

      queryClient.setQueryData<HabitCompletion[]>(
        habitCompletionHistoryQueryKey,
        (current = []) => {
          if (isCompleted) {
            return current.filter(
              (completion) =>
                !(
                  targetHabitIds.includes(completion.habitId) &&
                  completion.completedOn === completedOn
                ),
            )
          }

          const currentKeys = new Set(
            current.map(
              (completion) => `${completion.habitId}:${completion.completedOn}`,
            ),
          )

          return [
            ...current,
            ...optimisticCompletions.filter(
              (completion) =>
                !currentKeys.has(
                  `${completion.habitId}:${completion.completedOn}`,
                ),
            ),
          ]
        },
      )

      return { previousCompletions, previousHistory }
    },
    onError: (error, _input, context) => {
      queryClient.setQueryData(queryKey, context?.previousCompletions ?? [])
      queryClient.setQueryData(
        habitCompletionHistoryQueryKey,
        context?.previousHistory ?? [],
      )
      toast.error(getHabitErrorMessage(error))
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey })
      void queryClient.invalidateQueries({
        queryKey: habitCompletionHistoryQueryKey,
      })
    },
  })
}
