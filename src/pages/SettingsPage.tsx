import { Check, Loader2, LogOut, Mail, Monitor, Moon, Sun } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { AuthMessage } from "@/components/ui/auth-message"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/features/auth"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"
import { type Theme, useThemeStore } from "@/store/theme-store"

const themeOptions: Array<{
  value: Theme
  label: string
  description: string
  icon: typeof Sun
}> = [
  {
    value: "light",
    label: "Light",
    description: "Bright interface",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Low-light interface",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    description: "Match this device",
    icon: Monitor,
  },
]

export function SettingsPage() {
  const { resetPassword, signOut, user } = useAuth()
  const navigate = useNavigate()
  const theme = useThemeStore((state) => state.theme)
  const setTheme = useThemeStore((state) => state.setTheme)
  const [resetMessage, setResetMessage] = useState<string | null>(null)
  const [resetError, setResetError] = useState<string | null>(null)
  const [isSendingReset, setIsSendingReset] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const email = user?.email ?? "No email available"

  async function handleSendResetEmail() {
    if (!user?.email) {
      setResetMessage(null)
      setResetError("No account email is available for password reset.")
      return
    }

    setIsSendingReset(true)
    setResetMessage(null)
    setResetError(null)

    try {
      await resetPassword(user.email)
      setResetMessage("Password reset link sent. Check your email.")
    } catch (error) {
      setResetError(
        error instanceof Error
          ? error.message
          : "Unable to send password reset email.",
      )
    } finally {
      setIsSendingReset(false)
    }
  }

  async function handleSignOut() {
    setIsSigningOut(true)

    try {
      await signOut()
      navigate(routes.login, { replace: true })
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
          Preferences
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Settings
        </h1>
      </div>

      <div className="mt-6 space-y-4">
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold tracking-tight">Account</h2>
              <p className="text-sm text-muted-foreground">{email}</p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              Log out
            </Button>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold tracking-tight">Theme</h2>
              <p className="text-sm text-muted-foreground">
                Choose how HabitFlow appears on this device.
              </p>
            </div>

            <div
              className="grid gap-2 sm:grid-cols-3"
              role="radiogroup"
              aria-label="Theme preference"
            >
              {themeOptions.map((option) => {
                const Icon = option.icon
                const isSelected = theme === option.value

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={cn(
                      "flex min-h-24 items-start gap-3 rounded-md border bg-background p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-accent",
                    )}
                    onClick={() => setTheme(option.value)}
                  >
                    <Icon className="mt-0.5 h-4 w-4 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">
                        {option.label}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                    {isSelected ? (
                      <Check className="h-4 w-4 text-primary" />
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                Password
              </h2>
              <p className="text-sm text-muted-foreground">
                Send a password reset link to your account email.
              </p>
            </div>

            {resetError ? (
              <AuthMessage tone="error">{resetError}</AuthMessage>
            ) : null}
            {resetMessage ? (
              <AuthMessage tone="success">{resetMessage}</AuthMessage>
            ) : null}

            <Button
              type="button"
              variant="secondary"
              onClick={handleSendResetEmail}
              disabled={isSendingReset}
            >
              {isSendingReset ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
              Send reset link
            </Button>
          </div>
        </Card>
      </div>
    </main>
  )
}
