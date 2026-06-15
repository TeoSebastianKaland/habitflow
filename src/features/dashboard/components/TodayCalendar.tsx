import { addDays, getTodayKey, parseDateKey } from "@/lib/date"
import { cn } from "@/lib/utils"

type CalendarDay = {
  dateKey: string
  dayLabel: string
  dayNumber: string
}

function getDashboardWeek(todayKey: string): CalendarDay[] {
  const today = parseDateKey(todayKey)

  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today, index - 3)

    return {
      dateKey: getTodayKey(date),
      dayLabel: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(
        date,
      ),
      dayNumber: new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(
        date,
      ),
    }
  })
}

type TodayCalendarProps = {
  todayKey: string
}

export function TodayCalendar({ todayKey }: TodayCalendarProps) {
  const calendarDays = getDashboardWeek(todayKey)

  return (
    <section className="mt-3" aria-label="Week overview">
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="grid min-w-[31rem] grid-cols-7 gap-1.5 sm:min-w-0">
          {calendarDays.map((day) => {
            const isToday = day.dateKey === todayKey

            return (
              <time
                key={day.dateKey}
                dateTime={day.dateKey}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center rounded-md border text-center transition-colors",
                  isToday
                    ? "border-pace bg-pace/10 text-foreground"
                    : "border-border bg-surface text-muted-foreground hover:border-structure/50 hover:text-foreground",
                )}
              >
                <span className="font-mono text-[10px] uppercase tracking-label">
                  {day.dayLabel}
                </span>
                <span
                  className={cn(
                    "mt-0.5 font-display text-lg font-semibold leading-none tabular-nums",
                    isToday && "text-pace",
                  )}
                >
                  {day.dayNumber}
                </span>
              </time>
            )
          })}
        </div>
      </div>
    </section>
  )
}
