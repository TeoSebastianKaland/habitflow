import { addDays, getTodayKey, parseDateKey } from "@/features/habits/date"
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
    <section className="mt-4" aria-label="Week overview">
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="grid min-w-[31rem] grid-cols-7 gap-2.5 rounded-lg border bg-muted/30 p-2 sm:min-w-0">
          {calendarDays.map((day) => {
            const isToday = day.dateKey === todayKey

            return (
              <time
                key={day.dateKey}
                dateTime={day.dateKey}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "flex h-20 flex-col items-center justify-center rounded-md border bg-card text-center shadow-sm transition-colors",
                  isToday
                    ? "border-primary bg-primary text-primary-foreground shadow-md"
                    : "border-border/80 text-muted-foreground hover:border-primary/30 hover:text-foreground",
                )}
              >
                <span className="text-xs font-semibold uppercase tracking-normal">
                  {day.dayLabel}
                </span>
                <span className="mt-1 text-2xl font-semibold leading-none">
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
