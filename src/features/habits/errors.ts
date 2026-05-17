type SupabaseLikeError = {
  code?: unknown
  message?: unknown
  details?: unknown
  hint?: unknown
}

function isSupabaseLikeError(error: unknown): error is SupabaseLikeError {
  return Boolean(error && typeof error === "object" && "message" in error)
}

export function getHabitErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message

  if (isSupabaseLikeError(error)) {
    const code = typeof error.code === "string" ? error.code : null
    const message = typeof error.message === "string" ? error.message : null
    const details = typeof error.details === "string" ? error.details : null
    const hint = typeof error.hint === "string" ? error.hint : null

    if (code === "PGRST205" && message?.includes("public.habits")) {
      return "Supabase is missing the habits table. Apply the migration in supabase/migrations, then refresh this page."
    }

    if (message?.includes("completed_on")) {
      return "Supabase is missing the daily completion migration. Apply the latest migration in supabase/migrations, then refresh this page."
    }

    return [message, details, hint].filter(Boolean).join(" ")
  }

  return "Something went wrong."
}
