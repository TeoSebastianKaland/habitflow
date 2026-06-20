import type { LucideIcon } from "lucide-react"

type SettingsStatProps = {
  icon: LucideIcon
  label: string
  value: string
}

/**
 * One quiet at-a-glance tile (habits / completions / level). Mirrors the
 * "anti-slop" MiniStat language used on the Stats hero: neutral tile, small
 * inline icon beside the label, the number as the hero.
 */
export function SettingsStat({ icon: Icon, label, value }: SettingsStatProps) {
  return (
    <div className="rounded-stat bg-quiet/70 px-3 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2px] text-foreground/40">
        {label}
      </p>
      <div className="mt-2.5 flex items-center gap-1.5 text-foreground">
        <Icon className="h-3.5 w-3.5 shrink-0 text-foreground/40" aria-hidden="true" />
        <span className="text-[22px] font-bold leading-none tabular-nums tracking-[-0.6px]">
          {value}
        </span>
      </div>
    </div>
  )
}
