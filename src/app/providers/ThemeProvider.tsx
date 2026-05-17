import { type ReactNode, useEffect } from "react"
import { useThemeStore } from "@/store/theme-store"

type ThemeProviderProps = {
  children: ReactNode
}

const darkModeQuery = "(prefers-color-scheme: dark)"

function applyTheme(theme: "light" | "dark" | "system") {
  const prefersDark = window.matchMedia(darkModeQuery).matches
  const shouldUseDark = theme === "dark" || (theme === "system" && prefersDark)
  const root = document.documentElement

  root.classList.toggle("dark", shouldUseDark)
  root.style.colorScheme = shouldUseDark ? "dark" : "light"
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const theme = useThemeStore((state) => state.theme)

  useEffect(() => {
    applyTheme(theme)

    if (theme !== "system") return

    const mediaQuery = window.matchMedia(darkModeQuery)
    const handleChange = () => applyTheme(theme)

    mediaQuery.addEventListener("change", handleChange)

    return () => {
      mediaQuery.removeEventListener("change", handleChange)
    }
  }, [theme])

  return children
}
