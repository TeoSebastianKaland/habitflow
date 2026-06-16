import type { Config } from "tailwindcss"
import tailwindcssAnimate from "tailwindcss-animate"

const withAlpha = (variable: string) => `rgb(var(${variable}) / <alpha-value>)`

const systemStack = [
  "-apple-system",
  "system-ui",
  "BlinkMacSystemFont",
  "Segoe UI",
  "sans-serif",
]

const config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1200px",
      },
    },
    extend: {
      fontFamily: {
        sans: systemStack,
        display: systemStack,
        mono: systemStack,
      },
      colors: {
        border: withAlpha("--border"),
        input: withAlpha("--input"),
        ring: withAlpha("--ring"),
        background: withAlpha("--background"),
        foreground: withAlpha("--foreground"),
        surface: withAlpha("--surface"),
        quiet: withAlpha("--quiet"),
        "ring-track": withAlpha("--ring-track"),
        hollow: withAlpha("--hollow"),
        primary: {
          DEFAULT: withAlpha("--primary"),
          foreground: withAlpha("--primary-foreground"),
        },
        // burnt orange — everyday progress
        working: {
          DEFAULT: withAlpha("--working"),
          deep: withAlpha("--working-deep"),
          text: withAlpha("--working-text"),
          soft: withAlpha("--working-soft"),
          foreground: withAlpha("--working-foreground"),
        },
        // deep plum — milestones only
        reward: {
          DEFAULT: withAlpha("--reward"),
          deep: withAlpha("--reward-deep"),
          soft: withAlpha("--reward-soft"),
          foreground: withAlpha("--reward-foreground"),
        },
        secondary: {
          DEFAULT: withAlpha("--secondary"),
          foreground: withAlpha("--foreground"),
        },
        destructive: {
          DEFAULT: withAlpha("--destructive"),
          foreground: withAlpha("--destructive-foreground"),
        },
        muted: {
          DEFAULT: withAlpha("--muted"),
          foreground: withAlpha("--muted-foreground"),
        },
        accent: {
          DEFAULT: withAlpha("--accent"),
          foreground: withAlpha("--foreground"),
        },
        card: {
          DEFAULT: withAlpha("--card"),
          foreground: withAlpha("--foreground"),
        },
      },
      borderRadius: {
        hero: "28px",
        list: "24px",
        stat: "22px",
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        hero: "0 1px 2px rgba(20,20,25,.04), 0 12px 30px rgba(20,20,25,.05)",
        stat: "0 1px 2px rgba(20,20,25,.04)",
        list: "0 1px 2px rgba(20,40,25,.04)",
        badge: "0 1px 2px rgba(20,40,25,.05)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config

export default config
