import type { ReactNode } from "react"

type SettingsSectionProps = {
  /** Small uppercase group label (Account / Your journey / Preferences). */
  label: string
  children: ReactNode
}

/**
 * A labelled group of setting cards. The eyebrow gives the flat card stack an
 * information scent so account, progress, and preference controls read as
 * distinct zones rather than one undifferentiated list.
 */
export function SettingsSection({ label, children }: SettingsSectionProps) {
  return (
    <section className="space-y-3">
      <h2 className="px-1 text-[12px] font-semibold uppercase tracking-[0.5px] text-foreground/50">
        {label}
      </h2>
      {children}
    </section>
  )
}
