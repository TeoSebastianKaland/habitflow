import { useEffect, useState } from "react"

function computeGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 5) return "Good night"
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

/**
 * The time-of-day greeting, kept live.
 *
 * Like {@link useTodayKey}, this exists because the iOS (Capacitor) WebView is
 * *suspended and resumed*, not reloaded. A greeting frozen at mount (or memoised
 * on the day key) would read "Good morning" at 3pm after a resume, because the
 * greeting boundaries (05:00 / 12:00 / 18:00) fall *within* a day and never move
 * the day key.
 *
 * It recomputes when the day could have crossed a boundary:
 *   - the app becomes visible again (resume, tab switch),
 *   - the window regains focus,
 *   - a timer fires at the next greeting boundary while foregrounded.
 *
 * State only updates when the greeting text actually changes, so consumers don't
 * re-render on every focus event.
 */
export function useTimeGreeting(): string {
  const [greeting, setGreeting] = useState(computeGreeting)

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const sync = () => {
      setGreeting((current) => {
        const next = computeGreeting()
        return next === current ? current : next
      })
    }

    const handleVisibility = () => {
      if (document.visibilityState === "visible") sync()
    }

    // Fire once just after the next greeting boundary, then reschedule. A single
    // targeted timeout (rather than a polling interval) keeps the app idle-quiet,
    // which matters for battery on the native build.
    const scheduleNextBoundary = () => {
      const now = new Date()
      const hour = now.getHours()
      // Next boundary strictly after the current hour; 24 → next local midnight.
      const nextHour = [5, 12, 18, 24].find((h) => h > hour) ?? 24
      const next = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        nextHour,
        0,
        2, // small cushion so the clock has definitely ticked over
      )
      timeoutId = setTimeout(() => {
        sync()
        scheduleNextBoundary()
      }, next.getTime() - now.getTime())
    }

    document.addEventListener("visibilitychange", handleVisibility)
    window.addEventListener("focus", sync)
    scheduleNextBoundary()

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility)
      window.removeEventListener("focus", sync)
      if (timeoutId !== undefined) clearTimeout(timeoutId)
    }
  }, [])

  return greeting
}
