import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { routes } from "@/lib/constants/routes"

export function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-4 py-10">
      <div className="max-w-2xl space-y-6">
        <p className="text-sm font-medium text-primary">HabitFlow</p>
        <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">
          Build consistency through simple daily actions.
        </h1>
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          Track habits, complete today&apos;s routine, and keep streaks visible
          without turning personal growth into clutter.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to={routes.dashboard}>Open dashboard</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to={routes.login}>Sign in</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
