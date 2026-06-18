import { Capacitor } from "@capacitor/core"
import {
  LocalNotifications,
  type ScheduleOptions,
} from "@capacitor/local-notifications"
import type { Habit } from "@/types/habit"

/**
 * Thin wrapper around @capacitor/local-notifications for habit reminders.
 *
 * Scope is deliberately small: ask for permission, schedule a single daily
 * reminder for a habit, and cancel it. This does NOT touch the Supabase data
 * layer — reminder times live on the device. If you later want reminders to
 * sync across devices, persist the time in the `habits` table and re-schedule
 * on load; this module would stay the wiring underneath that.
 *
 * The plugin only does real work inside the native (iOS) shell. On the web it
 * is effectively a no-op, so these helpers are safe to call from shared code.
 */

export type ReminderTime = {
  /** 0–23, device local time. */
  hour: number
  /** 0–59. */
  minute: number
}

/**
 * Reminders only do real work inside the native (iOS) shell. On the web build
 * scheduling is meaningless and would otherwise trigger a browser notification
 * prompt, so callers gate on this.
 */
export function reminderSupported(): boolean {
  return Capacitor.isNativePlatform()
}

/**
 * Parse a stored reminder value into hour/minute. Accepts "HH:MM" (from the
 * form) and "HH:MM:SS" (Postgres `time` round-trips with seconds). Returns null
 * for empty/invalid input so callers treat it as "no reminder".
 */
export function parseReminderTime(value: string | null): ReminderTime | null {
  if (!value) return null
  const match = /^(\d{1,2}):(\d{2})/.exec(value)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null
  return { hour, minute }
}

/**
 * Capacitor notification ids must be 32-bit signed integers, but habits are
 * keyed by UUID. Derive a stable id from the UUID so scheduling and cancelling
 * the same habit always target the same notification (FNV-1a, kept positive).
 */
export function notificationIdForHabit(habitId: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < habitId.length; i++) {
    hash ^= habitId.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  // Fold to a positive 31-bit int so it's a safe notification id.
  return (hash >>> 0) % 0x7fffffff
}

/**
 * Ask the OS for permission to show notifications. Returns true if granted.
 * Safe to call repeatedly — the OS only prompts the first time.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  const result = await LocalNotifications.requestPermissions()
  return result.display === "granted"
}

/**
 * Schedule (or replace) a daily reminder for a habit at the given local time.
 * Re-scheduling with the same habit overwrites the previous reminder because
 * the notification id is derived from the habit id.
 */
export async function scheduleHabitReminder(
  habit: Pick<Habit, "id" | "title">,
  time: ReminderTime,
): Promise<void> {
  const options: ScheduleOptions = {
    notifications: [
      {
        id: notificationIdForHabit(habit.id),
        title: habit.title,
        body: "Time to keep your streak going.",
        // `on` with only hour/minute repeats every day at that time.
        schedule: {
          on: { hour: time.hour, minute: time.minute },
          repeats: true,
          allowWhileIdle: true,
        },
        extra: { habitId: habit.id },
      },
    ],
  }

  await LocalNotifications.schedule(options)
}

/** Cancel the reminder previously scheduled for this habit (no-op if none). */
export async function cancelHabitReminder(habitId: string): Promise<void> {
  await LocalNotifications.cancel({
    notifications: [{ id: notificationIdForHabit(habitId) }],
  })
}

/**
 * Reconcile the device's scheduled reminder with a habit's persisted state:
 * schedule when it has a reminder time, cancel when it doesn't. Call this after
 * a habit is created or updated. Best-effort and platform-gated — it never
 * throws into the save flow, so a missing permission or web environment simply
 * means no notification rather than a failed save.
 */
export async function syncHabitReminder(
  habit: Pick<Habit, "id" | "title" | "reminderTime">,
): Promise<void> {
  if (!reminderSupported()) return

  try {
    const time = parseReminderTime(habit.reminderTime)
    if (time) {
      await scheduleHabitReminder(habit, time)
    } else {
      await cancelHabitReminder(habit.id)
    }
  } catch {
    // Reminders are a convenience; never let one break creating/editing a habit.
  }
}
