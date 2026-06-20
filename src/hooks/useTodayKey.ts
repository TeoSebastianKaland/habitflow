import { useEffect, useState } from "react"
import { getTodayKey } from "@/lib/date"

/**
 * The current "yyyy-MM-dd" day key, kept live.
 *
 * `getTodayKey()` frozen in a mount-time `useMemo` is wrong on mobile: the iOS
 * (Capacitor) WebView is *suspended and resumed*, not reloaded, so an app left
 * open overnight kept showing yesterday — completions never reset and "today's
 * habits" never rolled over until a full reload.
 *
 * This hook recomputes the key whenever the day could have changed:
 *   - the tab/app becomes visible again (resume, tab switch),
 *   - the window regains focus,
 *   - a timer fires at the next local midnight while foregrounded.
 *
 * State only updates when the key actually changes, so consumers (and the
 * query keys derived from them) don't churn on every focus event.
 */
export function useTodayKey(): string {
  const [todayKey, setTodayKey] = useState(getTodayKey)

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const sync = () => {
      setTodayKey((current) => {
        const next = getTodayKey()
        return next === current ? current : next
      })
    }

    const handleVisibility = () => {
      if (document.visibilityState === "visible") sync()
    }

    // Fire once just after the next local midnight, then reschedule. Using a
    // single targeted timeout (rather than a polling interval) keeps the app
    // idle-quiet, which matters for battery on the native build.
    const scheduleMidnight = () => {
      const now = new Date()
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        2, // small cushion so the clock has definitely ticked over
      )
      timeoutId = setTimeout(() => {
        sync()
        scheduleMidnight()
      }, nextMidnight.getTime() - now.getTime())
    }

    document.addEventListener("visibilitychange", handleVisibility)
    window.addEventListener("focus", sync)
    scheduleMidnight()

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility)
      window.removeEventListener("focus", sync)
      if (timeoutId !== undefined) clearTimeout(timeoutId)
    }
  }, [])

  return todayKey
}
