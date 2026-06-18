import { Monitor, Moon, Sun } from "lucide-react"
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

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme)
  const setTheme = useThemeStore((state) => state.setTheme)

  return (
    <section className="rounded-stat bg-surface p-5 shadow-stat">
      <div className="space-y-1">
        <h3 className="text-[17px] font-bold tracking-[-0.3px]">Theme</h3>
        <p className="text-[13px] text-foreground/50">
          How HabitFlow appears on this device.
        </p>
      </div>

      <div
        className="mt-4 flex gap-1 rounded-stat bg-quiet p-1"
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
              // The description only lived in `title`, which screen readers and
              // touch users don't reliably get — expose it as the accessible name.
              aria-label={`${option.label} — ${option.description}`}
              title={option.description}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-list px-2 py-2 text-[13.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                // Neutral selection — theme isn't progress, so it stays off the
                // working/reward accent palette (see reskin-color-restraint).
                isSelected
                  ? "bg-surface text-foreground shadow-badge"
                  : "text-foreground/55 hover:text-foreground",
              )}
              onClick={() => setTheme(option.value)}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {option.label}
            </button>
          )
        })}
      </div>
    </section>
  )
}
