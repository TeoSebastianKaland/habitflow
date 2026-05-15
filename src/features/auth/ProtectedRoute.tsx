import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/features/auth/useAuth"
import { routes } from "@/lib/constants/routes"

export function ProtectedRoute() {
  const { isConfigured, isLoading, session } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </main>
    )
  }

  if (!isConfigured || !session) {
    return <Navigate to={routes.login} replace state={{ from: location }} />
  }

  return <Outlet />
}
