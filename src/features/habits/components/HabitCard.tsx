import type { ReactNode } from "react"
import { Card } from "@/components/ui/card"
import { CompletionButton } from "@/components/ui/completion-button"
import { DeltaTag } from "@/components/ui/delta-tag"
import { getHabitColor, getHabitIcon } from "@/features/habits/options"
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

function MetaChip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-label text-muted-foreground">
      {children}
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
  const Icon = getHabitIcon(habit.icon)
  const color = getHabitColor(habit.color)
  const routineLabel = getRoutineLabel(habit)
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
    <Card
      className={cn(
        "p-3.5 transition-colors",
        done && "border-pace/40 bg-pace/[0.04]",
      )}
    >
      <div className="flex items-start gap-3">
        {habit.archived ? (
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-md border",
              color.classes,
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>
        ) : (
          <CompletionButton
            checked={isCompleted}
            disabled={isBusy}
            idleClassName={color.classes}
            label={
              isCompleted
                ? `Undo completion for ${habit.title}`
                : `Mark ${habit.title} complete`
            }
            onToggle={() =>
              onCompletionToggle(habit, isCompleted, routineToggleIds)
            }
          />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3
                  className={cn(
                    "break-words text-[15px] font-semibold leading-5",
                    done &&
                      "text-muted-foreground line-through decoration-pace/50",
                  )}
                >
                  {habit.title}
                </h3>
                {routineLabel ? (
                  <MetaChip>
                    {routineLabel} · {completedRoutineItemCount}/
                    {routineItems.length}
                  </MetaChip>
                ) : (
                  <MetaChip>
                    {getHabitScheduleLabel(habit.scheduleDays)}
                  </MetaChip>
                )}
                {habit.archived ? <MetaChip>Archived</MetaChip> : null}
              </div>
              {habit.description ? (
                <p className="mt-1 break-words text-xs text-muted-foreground">
                  {habit.description}
                </p>
              ) : null}
            </div>

            {!habit.archived ? (
              <div className="shrink-0 text-right">
                <p
                  className={cn(
                    "font-display text-2xl font-semibold leading-none tabular-nums",
                    streak.isRecord ? "text-pace" : "text-foreground",
                  )}
                >
                  {streak.current}
                  <span className="ml-0.5 font-mono text-[11px] font-normal text-muted-foreground">
                    d
                  </span>
                </p>
                <DeltaTag streak={streak} className="mt-1 justify-end" />
              </div>
            ) : null}
          </div>

          {routineItems.length > 0 ? (
            <div className="mt-2 space-y-1">
              {routineItems.map((item) => {
                const itemDone = completedHabitIds.has(item.id)

                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-md px-1 py-0.5"
                  >
                    <CompletionButton
                      size="sm"
                      checked={itemDone}
                      disabled={isBusy}
                      label={
                        itemDone
                          ? `Undo ${item.title}`
                          : `Mark ${item.title} complete`
                      }
                      onToggle={() =>
                        onCompletionToggle(item, itemDone, [item.id])
                      }
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate text-[13px]",
                        itemDone &&
                          "text-muted-foreground line-through decoration-pace/50",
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
      </div>
    </Card>
  )
}
