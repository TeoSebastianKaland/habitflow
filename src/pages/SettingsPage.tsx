import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/features/auth"
import {
  useHabitCompletionHistory,
  useHabits,
} from "@/features/habits/hooks/useHabits"
import {
  countXpEligibleCompletions,
  getLevelProgress,
  xpFromCompletionCount,
} from "@/features/habits/progression"
import { getTopLevelHabits } from "@/features/habits/routines"
import { CosmeticCabinet } from "@/features/progress/components/CosmeticCabinet"
import { DiplomaCabinet } from "@/features/progress/components/DiplomaCabinet"
import { AccountActions } from "@/features/settings/components/AccountActions"
import { JourneyStats } from "@/features/settings/components/JourneyStats"
import { PasswordSection } from "@/features/settings/components/PasswordSection"
import { ProfileCard } from "@/features/settings/components/ProfileCard"
import { SettingsSection } from "@/features/settings/components/SettingsSection"
import { ThemeToggle } from "@/features/settings/components/ThemeToggle"
import { routes } from "@/lib/constants/routes"

export function SettingsPage() {
  const { resetPassword, signOut, updatePassword, user } = useAuth()
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)

  const habitsQuery = useHabits()
  const completionHistoryQuery = useHabitCompletionHistory()
  const isLoading = habitsQuery.isLoading || completionHistoryQuery.isLoading

  const stats = useMemo(() => {
    const habits = habitsQuery.data ?? []
    const history = completionHistoryQuery.data ?? []
    const activeHabits = getTopLevelHabits(habits).filter(
      (habit) => !habit.archived,
    )
    const completions = countXpEligibleCompletions(habits, history)
    const level = getLevelProgress(xpFromCompletionCount(completions)).level
    return {
      habits: activeHabits.length,
      completions,
      level,
    }
  }, [habitsQuery.data, completionHistoryQuery.data])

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
    <main className="mx-auto w-full max-w-2xl px-5 pb-28 pt-screen-safe">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-foreground/50">
          Preferences
        </p>
        <h1 className="mt-1 text-[27px] font-bold tracking-[-0.8px]">
          Settings
        </h1>
      </div>

      <div className="mt-6 space-y-8">
        <SettingsSection label="Account">
          <ProfileCard user={user} />
          <PasswordSection
            email={user?.email}
            resetPassword={resetPassword}
            updatePassword={updatePassword}
          />
          <AccountActions
            isSigningOut={isSigningOut}
            onSignOut={handleSignOut}
          />
        </SettingsSection>

        <SettingsSection label="Your journey">
          <JourneyStats
            habits={stats.habits}
            completions={stats.completions}
            level={stats.level}
            isLoading={isLoading}
          />
          <DiplomaCabinet currentLevel={stats.level} />
          <CosmeticCabinet currentLevel={stats.level} />
        </SettingsSection>

        <SettingsSection label="Preferences">
          <ThemeToggle />
        </SettingsSection>
      </div>
    </main>
  )
}
