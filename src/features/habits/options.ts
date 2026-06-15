import {
  Activity,
  BookOpen,
  Circle,
  Heart,
  type LucideIcon,
  Target,
} from "lucide-react"

export type HabitIconName = "circle" | "target" | "heart" | "book" | "activity"
export type HabitColorName = "teal" | "blue" | "rose" | "amber" | "violet"

export const habitIcons: Array<{
  value: HabitIconName
  label: string
  Icon: LucideIcon
}> = [
  { value: "circle", label: "Simple", Icon: Circle },
  { value: "target", label: "Focus", Icon: Target },
  { value: "heart", label: "Health", Icon: Heart },
  { value: "book", label: "Learning", Icon: BookOpen },
  { value: "activity", label: "Activity", Icon: Activity },
]

export const habitColors: Array<{
  value: HabitColorName
  label: string
  classes: string
  swatch: string
// Lane colours. Kept as a user choice, but rendered as restrained instrument
// accents (icon-chip tint only) so the app stays on the graphite system and
// never drifts into multi-pastel "wellness app" cards. Completion is always
// cobalt; these only tint the idle habit icon.
}> = [
  {
    value: "teal",
    label: "Teal",
    classes:
      "border-teal-500/25 bg-teal-500/10 text-teal-600 dark:text-teal-300",
    swatch: "bg-teal-500",
  },
  {
    value: "blue",
    label: "Blue",
    classes:
      "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-300",
    swatch: "bg-blue-500",
  },
  {
    value: "rose",
    label: "Rose",
    classes:
      "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-300",
    swatch: "bg-rose-500",
  },
  {
    value: "amber",
    label: "Amber",
    classes:
      "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    swatch: "bg-amber-500",
  },
  {
    value: "violet",
    label: "Violet",
    classes:
      "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-300",
    swatch: "bg-violet-500",
  },
]

export function getHabitIcon(icon: string | null | undefined) {
  return habitIcons.find((item) => item.value === icon)?.Icon ?? Circle
}

export function getHabitColor(color: string | null | undefined) {
  return habitColors.find((item) => item.value === color) ?? habitColors[0]
}
