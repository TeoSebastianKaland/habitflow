import { BarChart3, ListChecks, LogOut, Settings, Timer } from "lucide-react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { LevelMeter } from "@/components/ui/level-meter"
import { useAuth } from "@/features/auth"
import { useHabitCompletionCount } from "@/features/habits/hooks/useHabits"
import {
  getLevelProgress,
  xpFromCompletionCount,
} from "@/features/habits/progression"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"

const navItems = [
  { label: "Today", href: routes.dashboard, icon: Timer },
  { label: "Habits", href: routes.newHabit, icon: ListChecks },
  { label: "Stats", href: routes.statistics, icon: BarChart3 },
  { label: "Settings", href: routes.settings, icon: Settings },
]

export function AppShell() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const completionCount = useHabitCompletionCount()
  const levelProgress = getLevelProgress(
    xpFromCompletionCount(completionCount.data ?? 0),
  )

  async function handleSignOut() {
    await signOut()
    navigate(routes.login, { replace: true })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <NavLink
            to={routes.dashboard}
            className="flex min-w-0 items-center gap-2"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
              <Timer className="h-[18px] w-[18px]" />
            </span>
            <span className="truncate font-display text-lg font-semibold uppercase tracking-wide">
              HabitFlow
            </span>
          </NavLink>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === routes.dashboard}
                className={({ isActive }) =>
                  cn(
                    "inline-flex h-9 items-center gap-2 rounded-md px-3 font-mono text-xs uppercase tracking-label transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground",
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex min-w-0 items-center gap-3">
            <LevelMeter progress={levelProgress} className="hidden sm:flex" />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={user?.email ? `Sign out ${user.email}` : "Sign out"}
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <Outlet />

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-3 pb-3 pt-2 backdrop-blur md:hidden"
        aria-label="Main"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === routes.dashboard}
              className={({ isActive }) =>
                cn(
                  "flex h-12 flex-col items-center justify-center gap-1 rounded-md font-mono text-[10px] uppercase tracking-label transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive ? "bg-accent text-foreground" : "text-muted-foreground",
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
