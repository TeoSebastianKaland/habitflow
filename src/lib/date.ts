import {
  addDays as dateFnsAddDays,
  addWeeks as dateFnsAddWeeks,
  format,
  parse,
  startOfWeek as dateFnsStartOfWeek,
} from "date-fns"

/**
 * Returns a date key string in "yyyy-MM-dd" format.
 * Defaults to today if no date is provided.
 */
export function getTodayKey(date = new Date()) {
  return format(date, "yyyy-MM-dd")
}

/**
 * Parses a "yyyy-MM-dd" date key string into a Date object.
 */
export function parseDateKey(dateKey: string) {
  return parse(dateKey, "yyyy-MM-dd", new Date())
}

/**
 * Adds a specific number of days to a Date object.
 */
export function addDays(date: Date, amount: number) {
  return dateFnsAddDays(date, amount)
}

/**
 * Adds a specific number of weeks to a Date object.
 */
export function addWeeks(date: Date, amount: number) {
  return dateFnsAddWeeks(date, amount)
}

/**
 * Returns the start of the week (Monday) for a given Date object.
 */
export function getStartOfWeek(date: Date) {
  return dateFnsStartOfWeek(date, { weekStartsOn: 1 })
}

/**
 * Returns the "yyyy-MM-dd" key for the start of the week for a given Date object.
 */
export function getWeekKey(date: Date) {
  return getTodayKey(getStartOfWeek(date))
}
