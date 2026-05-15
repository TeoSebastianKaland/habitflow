import { LogOut } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/features/auth"
import { routes } from "@/lib/constants/routes"

export function DashboardPage() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate(routes.login, { replace: true })
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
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
      <Card className="mt-6 p-6">
        <p className="text-sm text-muted-foreground">
          Today&apos;s habits, progress, and streaks will render here.
        </p>
      </Card>
    </main>
  )
}
