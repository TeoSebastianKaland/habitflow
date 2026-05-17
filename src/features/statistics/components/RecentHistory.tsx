import { Check, Circle } from "lucide-react"
import {
  addDays,
  addWeeks,
  getTodayKey,
  getWeekKey,
  parseDateKey,
} from "@/features/habits/date"
import { isHabitScheduledOn } from "@/features/habits/schedule"
import { cn } from "@/lib/utils"
import type { Habit } from "@/types/habit"

type RecentHistoryProps = {
  habit: Habit
  completedPeriods: Set<string>
  todayKey: string
}

function formatShortDate(date: Date) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date)
}

function getHistoryItems(habit: Habit, todayKey: string) {
  const today = parseDateKey(todayKey)

  if (habit.frequency === "weekly") {
    return Array.from({ length: 12 }, (_, index) => {
      const date = addWeeks(today, index - 11)
      return {
        key: getWeekKey(date),
        label: formatShortDate(date),
      }
    })
  }

  const items: Array<{ key: string; label: string }> = []
  let date = today

  while (items.length < 14) {
    const key = getTodayKey(date)

    if (isHabitScheduledOn(habit, key)) {
      items.unshift({
        key,
        label: formatShortDate(date),
      })
    }

    date = addDays(date, -1)
  }

  return items
}

export function RecentHistory({
  completedPeriods,
  habit,
  todayKey,
}: RecentHistoryProps) {
  const historyItems = getHistoryItems(habit, todayKey)

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {historyItems.map((item) => {
        const isComplete = completedPeriods.has(item.key)

        return (
          <div
            key={item.key}
            className={cn(
              "flex min-h-20 flex-col justify-between rounded-lg border p-3",
              isComplete ? "border-primary/40 bg-primary/5" : "bg-card",
            )}
          >
            <span className="text-xs text-muted-foreground">{item.label}</span>
            <span
              className={cn(
                "mt-3 inline-flex h-8 w-8 items-center justify-center rounded-md border",
                isComplete
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-muted-foreground/20 text-muted-foreground",
              )}
              aria-label={isComplete ? "Completed" : "Not completed"}
            >
              {isComplete ? (
                <Check className="h-4 w-4" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
            </span>
          </div>
        )
      })}
    </div>
  )
}
