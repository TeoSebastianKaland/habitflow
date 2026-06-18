import { BarChart3, ListChecks, LogOut, Settings, Timer } from "lucide-react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth"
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

  async function handleSignOut() {
    await signOut()
    navigate(routes.login, { replace: true })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop top bar. Hidden on mobile, where the page owns its header
          and the bottom tab bar provides navigation. */}
      <header className="sticky top-0 z-20 hidden border-b border-border bg-background md:block">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <NavLink
            to={routes.dashboard}
            className="flex min-w-0 items-center gap-2"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-working text-working-foreground">
              <Timer className="h-[18px] w-[18px]" />
            </span>
            <span className="truncate text-lg font-bold tracking-[-0.4px]">
              HabitFlow
            </span>
          </NavLink>

          <nav className="flex items-center gap-1" aria-label="Main">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === routes.dashboard}
                className={({ isActive }) =>
                  cn(
                    "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors hover:bg-quiet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-quiet text-foreground"
                      : "text-foreground/50",
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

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
      </header>

      <Outlet />

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface px-3 pb-nav-safe pt-2 md:hidden"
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
                  "flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  // Inactive labels were too faint for AA on the warm-paper bar;
                  // /55 keeps them legible while active stays the working accent.
                  isActive ? "text-working" : "text-foreground/55",
                )
              }
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
