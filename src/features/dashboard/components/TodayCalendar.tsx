import { CalendarDays } from "lucide-react"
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
  const today = parseDateKey(todayKey)
  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(today)

  return (
    <section
      className="space-y-3"
      aria-labelledby="dashboard-calendar-heading"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {monthLabel}
          </p>
          <h2 id="dashboard-calendar-heading" className="text-lg font-semibold">
            Today&apos;s date
          </h2>
        </div>
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <CalendarDays className="h-5 w-5" />
        </div>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="grid min-w-[31rem] grid-cols-7 gap-2 sm:min-w-0">
          {calendarDays.map((day) => {
            const isToday = day.dateKey === todayKey

            return (
              <time
                key={day.dateKey}
                dateTime={day.dateKey}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "flex h-20 flex-col items-center justify-center rounded-lg border bg-card text-center transition-colors",
                  isToday
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border text-muted-foreground",
                )}
              >
                <span className="text-xs font-semibold uppercase">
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
