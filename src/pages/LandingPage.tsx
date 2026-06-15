import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { routes } from "@/lib/constants/routes"

export function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-4 py-10">
      <div className="max-w-2xl space-y-6">
        <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
          HabitFlow · vs. your record
        </p>
        <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
          Every day is a lap. Beat yesterday.
        </h1>
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          Track habits, close today&apos;s routine, and watch each streak climb
          toward your all-time best. Built for competing with your past self —
          not a leaderboard.
        </p>
        <div className="flex flex-wrap gap-3">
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
