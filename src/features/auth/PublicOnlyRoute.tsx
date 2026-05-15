import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/features/auth/useAuth"
import { routes } from "@/lib/constants/routes"

export function PublicOnlyRoute() {
  const { isLoading, session } = useAuth()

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

  return <Outlet />
}
