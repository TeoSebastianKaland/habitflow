import { Flame } from "lucide-react"
import { CompletionButton } from "@/components/ui/completion-button"
import type { ProtectedStreak } from "@/features/habits/progression"
import { getRoutineLabel, isRoutine } from "@/features/habits/routines"
import { getHabitScheduleLabel } from "@/features/habits/schedule"
import { cn } from "@/lib/utils"
import type { Habit } from "@/types/habit"

type HabitCardProps = {
  habit: Habit
  routineItems?: Habit[]
  completedHabitIds?: Set<string>
  isCompleted: boolean
  streak: ProtectedStreak
  isBusy: boolean
  onCompletionToggle: (
    habit: Habit,
    isCompleted: boolean,
    habitIds?: string[],
  ) => void
}

function StreakFlame({ current }: { current: number }) {
  if (current <= 0) {
    return (
      <span className="text-[15px] font-semibold tabular-nums text-foreground/[0.34]">
        0
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1">
      <Flame className="h-[15px] w-[15px] text-working" fill="currentColor" />
      <span className="text-[15px] font-bold tabular-nums text-working-text">
        {current}
      </span>
    </span>
  )
}

export function HabitCard({
  habit,
  routineItems = [],
  completedHabitIds = new Set<string>(),
  isCompleted,
  streak,
  isBusy,
  onCompletionToggle,
}: HabitCardProps) {
  const routineLabel = getRoutineLabel(habit)
  const cadence = routineLabel ?? getHabitScheduleLabel(habit.scheduleDays)
  const routineItemIds = routineItems.map((item) => item.id)
  const completedRoutineItemCount = routineItems.filter((item) =>
    completedHabitIds.has(item.id),
  ).length
  const isRoutineCard = isRoutine(habit)
  const routineToggleIds = isRoutineCard
    ? [habit.id, ...routineItemIds]
    : [habit.id]
  const done = isCompleted && !habit.archived

  return (
    <div className="px-4 py-3.5">
      <div className="flex items-center gap-3.5">
        <CompletionButton
          checked={isCompleted}
          disabled={isBusy || habit.archived}
          label={
            isCompleted
              ? `Undo completion for ${habit.title}`
              : `Mark ${habit.title} complete`
          }
          onToggle={() =>
            onCompletionToggle(habit, isCompleted, routineToggleIds)
          }
        />

        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "truncate text-[16.5px] tracking-[-0.3px]",
              done
                ? "font-semibold text-foreground"
                : "font-medium text-foreground/70",
            )}
          >
            {habit.title}
          </p>
          <p className="mt-0.5 truncate text-[13px] text-foreground/50">
            {cadence}
            {routineItems.length > 0
              ? ` · ${completedRoutineItemCount}/${routineItems.length}`
              : ""}
          </p>
        </div>

        {!habit.archived ? <StreakFlame current={streak.current} /> : null}
      </div>

      {routineItems.length > 0 ? (
        <div className="mt-2.5 space-y-1.5 pl-[54px]">
          {routineItems.map((item) => {
            const itemDone = completedHabitIds.has(item.id)
            return (
              <div key={item.id} className="flex items-center gap-2.5">
                <CompletionButton
                  size="sm"
                  checked={itemDone}
                  disabled={isBusy}
                  label={
                    itemDone
                      ? `Undo ${item.title}`
                      : `Mark ${item.title} complete`
                  }
                  onToggle={() => onCompletionToggle(item, itemDone, [item.id])}
                />
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-[14px]",
                    itemDone
                      ? "font-semibold text-foreground"
                      : "font-medium text-foreground/60",
                  )}
                >
                  {item.title}
                </span>
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
