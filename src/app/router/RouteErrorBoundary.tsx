import { Link, useRouteError } from "react-router-dom"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { routes } from "@/lib/constants/routes"

/**
 * Scoped fallback for a single route. Because it renders inside the parent
 * layout's <Outlet />, a crash in one page leaves the surrounding app shell
 * (and its navigation) intact — the user can switch to another tab to recover,
 * with no full-page reload.
 */
export function RouteErrorBoundary() {
  const error = useRouteError()
  console.error("Route error boundary caught an error:", error)

  return (
    <main
      role="alert"
      className="mx-auto flex w-full max-w-xl flex-col items-center px-5 py-16 text-center"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h1 className="mb-2 text-xl font-bold">This page hit a snag</h1>
      <p className="mb-6 text-sm text-foreground/60">
        Something went wrong while loading this view. Your data is safe — try
        another tab, or head back to your dashboard.
      </p>
      <Button asChild>
        <Link to={routes.dashboard}>Back to dashboard</Link>
      </Button>
    </main>
  )
}
