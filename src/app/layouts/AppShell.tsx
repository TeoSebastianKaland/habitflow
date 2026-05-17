import {
  BarChart3,
  CheckCircle2,
  Compass,
  ListChecks,
  LogOut,
  Settings,
} from "lucide-react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"

const navItems = [
  {
    label: "Dashboard",
    shortLabel: "Home",
    href: routes.dashboard,
    icon: CheckCircle2,
  },
  {
    label: "Edit habits",
    shortLabel: "Edit",
    href: routes.newHabit,
    icon: ListChecks,
  },
  {
    label: "Choose",
    shortLabel: "Choose",
    href: routes.chooseHabits,
    icon: Compass,
  },
  {
    label: "Statistics",
    shortLabel: "Stats",
    href: routes.statistics,
    icon: BarChart3,
  },
  {
    label: "Settings",
    shortLabel: "Settings",
    href: routes.settings,
    icon: Settings,
  },
]

export function AppShell() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate(routes.login, { replace: true })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <NavLink
            to={routes.dashboard}
            className="flex min-w-0 items-center gap-2 font-semibold"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <span className="truncate">HabitFlow</span>
          </NavLink>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  cn(
                    "inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive && "bg-accent text-accent-foreground",
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex min-w-0 items-center gap-2">
            {user?.email ? (
              <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:block">
                {user.email}
              </span>
            ) : null}
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Sign out"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <Outlet />

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 px-3 pb-3 pt-2 backdrop-blur md:hidden"
        aria-label="Main"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  "flex h-12 flex-col items-center justify-center gap-1 rounded-md text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive && "bg-accent text-accent-foreground",
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.shortLabel}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
