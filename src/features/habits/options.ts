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
}> = [
  {
    value: "teal",
    label: "Teal",
    classes:
      "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-200",
    swatch: "bg-teal-500",
  },
  {
    value: "blue",
    label: "Blue",
    classes:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200",
    swatch: "bg-blue-500",
  },
  {
    value: "rose",
    label: "Rose",
    classes:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200",
    swatch: "bg-rose-500",
  },
  {
    value: "amber",
    label: "Amber",
    classes:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200",
    swatch: "bg-amber-500",
  },
  {
    value: "violet",
    label: "Violet",
    classes:
      "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-200",
    swatch: "bg-violet-500",
  },
]

export function getHabitIcon(icon: string | null | undefined) {
  return habitIcons.find((item) => item.value === icon)?.Icon ?? Circle
}

export function getHabitColor(color: string | null | undefined) {
  return habitColors.find((item) => item.value === color) ?? habitColors[0]
}
