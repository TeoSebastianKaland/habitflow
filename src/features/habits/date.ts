export function getTodayKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

export function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number)

  return new Date(year, month - 1, day)
}

export function addDays(date: Date, amount: number) {
  const nextDate = new Date(date)
  nextDate.setDate(nextDate.getDate() + amount)

  return nextDate
}

export function addWeeks(date: Date, amount: number) {
  return addDays(date, amount * 7)
}

export function getStartOfWeek(date: Date) {
  const startOfWeek = new Date(date)
  const day = startOfWeek.getDay()
  const offset = day === 0 ? -6 : 1 - day

  startOfWeek.setDate(startOfWeek.getDate() + offset)

  return startOfWeek
}

export function getWeekKey(date: Date) {
  return getTodayKey(getStartOfWeek(date))
}
