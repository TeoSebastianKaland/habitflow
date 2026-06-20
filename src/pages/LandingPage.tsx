import { Link, Navigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth/useAuth"
import { routes } from "@/lib/constants/routes"

export function LandingPage() {
  const { isLoading, session } = useAuth()

  // Wait for the persisted session to load before deciding what to show, so a
  // returning (already-logged-in) user is sent straight to the dashboard on
  // cold start instead of flashing the landing page.
  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </main>
    )
  }

  if (session) {
    return <Navigate to={routes.dashboard} replace />
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-4 py-10">
      <div className="max-w-2xl">
        <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-foreground/50">
          HabitFlow
        </p>
        <h1 className="mt-3 text-[44px] font-bold leading-[1.04] tracking-[-1.5px] sm:text-[56px]">
          Build the habits that build you.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-7 text-foreground/50">
          Track your day, keep your streaks alive, and watch each one climb
          toward your all-time best.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to={routes.dashboard}>Open dashboard</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to={routes.login}>Sign in</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
