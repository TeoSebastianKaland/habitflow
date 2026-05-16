import { LogOut } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/features/auth"
import { HabitsPanel } from "@/features/habits/components/HabitsPanel"
import { useHabits } from "@/features/habits/hooks/useHabits"
import { routes } from "@/lib/constants/routes"

export function DashboardPage() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const habitsQuery = useHabits()
  const habits = habitsQuery.isError ? [] : (habitsQuery.data ?? [])
  const activeCount = habits.filter((habit) => !habit.archived).length
  const archivedCount = habits.length - activeCount

  async function handleSignOut() {
    await signOut()
    navigate(routes.login, { replace: true })
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-primary">Today</p>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          {user?.email ? (
            <p className="text-sm text-muted-foreground">{user.email}</p>
          ) : null}
        </div>
        <Button
          className="w-full sm:w-auto"
          type="button"
          variant="secondary"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Active habits</p>
          <p className="mt-2 text-3xl font-semibold">{activeCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Archived</p>
          <p className="mt-2 text-3xl font-semibold">{archivedCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Focus</p>
          <p className="mt-2 text-3xl font-semibold">
            {activeCount > 0 ? "Ready" : "Start"}
          </p>
        </Card>
      </div>

      <HabitsPanel userId={user?.id} />
    </main>
  )
}
