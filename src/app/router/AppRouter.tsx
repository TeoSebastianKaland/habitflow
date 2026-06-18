import { lazy, Suspense, type ReactNode } from "react"
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import { AppShell } from "@/app/layouts/AppShell"
import { MainLayout } from "@/app/layouts/MainLayout"
import { RouteErrorBoundary } from "@/app/router/RouteErrorBoundary"
import { ProtectedRoute, PublicOnlyRoute } from "@/features/auth"

const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  })),
)
const HabitDetailsPage = lazy(() =>
  import("@/pages/HabitDetailsPage").then((module) => ({
    default: module.HabitDetailsPage,
  })),
)
const LandingPage = lazy(() =>
  import("@/pages/LandingPage").then((module) => ({
    default: module.LandingPage,
  })),
)
const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((module) => ({ default: module.LoginPage })),
)
const NewHabitPage = lazy(() =>
  import("@/pages/NewHabitPage").then((module) => ({
    default: module.NewHabitPage,
  })),
)
const RegisterPage = lazy(() =>
  import("@/pages/RegisterPage").then((module) => ({
    default: module.RegisterPage,
  })),
)
const ResetPasswordPage = lazy(() =>
  import("@/pages/ResetPasswordPage").then((module) => ({
    default: module.ResetPasswordPage,
  })),
)
const SettingsPage = lazy(() =>
  import("@/pages/SettingsPage").then((module) => ({
    default: module.SettingsPage,
  })),
)
const StatisticsPage = lazy(() =>
  import("@/pages/StatisticsPage").then((module) => ({
    default: module.StatisticsPage,
  })),
)

function PageLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-muted border-t-primary"
        aria-label="Loading page"
      />
    </main>
  )
}

function withSuspense(page: ReactNode) {
  return <Suspense fallback={<PageLoader />}>{page}</Suspense>
}

// A leaf route carries its own errorElement so a render error is caught inside
// the surrounding layout's <Outlet /> — the app shell and its navigation stay
// mounted instead of the whole tree blanking out.
function leaf(path: string, page: ReactNode) {
  return {
    path,
    element: withSuspense(page),
    errorElement: <RouteErrorBoundary />,
  }
}

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      leaf("/", <LandingPage />),
      leaf("/reset-password", <ResetPasswordPage />),
      {
        element: <PublicOnlyRoute />,
        children: [
          leaf("/login", <LoginPage />),
          leaf("/register", <RegisterPage />),
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppShell />,
            children: [
              leaf("/dashboard", <DashboardPage />),
              leaf("/habits/new", <NewHabitPage />),
              leaf("/habits/:id", <HabitDetailsPage />),
              leaf("/statistics", <StatisticsPage />),
              leaf("/settings", <SettingsPage />),
            ],
          },
        ],
      },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
