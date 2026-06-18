import {
  BookOpen,
  Brain,
  Circle,
  Droplet,
  Dumbbell,
  Heart,
  Leaf,
  type LucideIcon,
  Moon,
  PenLine,
  Target,
} from "lucide-react"

export type HabitIconName =
  | "circle"
  | "target"
  | "heart"
  | "book"
  | "activity"
  | "dumbbell"
  | "droplet"
  | "moon"
  | "leaf"
  | "pen"
  | "brain"
export type HabitColorName = "teal" | "blue" | "rose" | "amber" | "violet"

export const habitIcons: Array<{
  value: HabitIconName
  label: string
  Icon: LucideIcon
}> = [
  { value: "circle", label: "General", Icon: Circle },
  { value: "target", label: "Goal", Icon: Target },
  { value: "heart", label: "Health", Icon: Heart },
  { value: "dumbbell", label: "Workout", Icon: Dumbbell },
  { value: "droplet", label: "Hydrate", Icon: Droplet },
  { value: "book", label: "Read", Icon: BookOpen },
  { value: "pen", label: "Journal", Icon: PenLine },
  { value: "brain", label: "Focus", Icon: Brain },
  { value: "leaf", label: "Mindful", Icon: Leaf },
  { value: "moon", label: "Sleep", Icon: Moon },
]

// Curated to sit on warm paper alongside the burnt-orange working accent and
// plum reward — muted, earthy tones, not saturated primaries. `hex` drives the
// swatch directly so the palette is the single source of truth. Stored value
// keys are kept stable so existing habits keep their colour.
export const habitColors: Array<{
  value: HabitColorName
  label: string
  hex: string
}> = [
  { value: "teal", label: "Sage", hex: "#7C9885" },
  { value: "blue", label: "Slate", hex: "#6E89A6" },
  { value: "rose", label: "Clay", hex: "#BD6F76" },
  { value: "amber", label: "Ochre", hex: "#CDA349" },
  { value: "violet", label: "Plum", hex: "#7E5A86" },
]

export function getHabitIcon(icon: string | null | undefined) {
  return habitIcons.find((item) => item.value === icon)?.Icon ?? Circle
}

// habitColors is a non-empty literal, so index 0 is always present.
const defaultHabitColor = habitColors[0]!

export function getHabitColor(color: string | null | undefined) {
  return habitColors.find((item) => item.value === color) ?? defaultHabitColor
}
