import { createBrowserRouter, RouterProvider } from "react-router-dom"
import { MainLayout } from "@/app/layouts/MainLayout"
import { ProtectedRoute, PublicOnlyRoute } from "@/features/auth"
import { DashboardPage } from "@/pages/DashboardPage"
import { HabitDetailsPage } from "@/pages/HabitDetailsPage"
import { LandingPage } from "@/pages/LandingPage"
import { LoginPage } from "@/pages/LoginPage"
import { RegisterPage } from "@/pages/RegisterPage"
import { SettingsPage } from "@/pages/SettingsPage"
import { StatisticsPage } from "@/pages/StatisticsPage"

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/register", element: <RegisterPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/dashboard", element: <DashboardPage /> },
          { path: "/habits/:id", element: <HabitDetailsPage /> },
          { path: "/statistics", element: <StatisticsPage /> },
          { path: "/settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
