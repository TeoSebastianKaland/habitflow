import { lazy, Suspense, type ReactNode } from "react"
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import { AppShell } from "@/app/layouts/AppShell"
import { MainLayout } from "@/app/layouts/MainLayout"
import { ProtectedRoute, PublicOnlyRoute } from "@/features/auth"

const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  })),
)
const ChooseHabitsPage = lazy(() =>
  import("@/pages/ChooseHabitsPage").then((module) => ({
    default: module.ChooseHabitsPage,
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

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: withSuspense(<LandingPage />) },
      {
        path: "/reset-password",
        element: withSuspense(<ResetPasswordPage />),
      },
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: "/login", element: withSuspense(<LoginPage />) },
          { path: "/register", element: withSuspense(<RegisterPage />) },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppShell />,
            children: [
              {
                path: "/dashboard",
                element: withSuspense(<DashboardPage />),
              },
              {
                path: "/habits/choose",
                element: withSuspense(<ChooseHabitsPage />),
              },
              {
                path: "/habits/new",
                element: withSuspense(<NewHabitPage />),
              },
              {
                path: "/habits/:id",
                element: withSuspense(<HabitDetailsPage />),
              },
              {
                path: "/statistics",
                element: withSuspense(<StatisticsPage />),
              },
              {
                path: "/settings",
                element: withSuspense(<SettingsPage />),
              },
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
