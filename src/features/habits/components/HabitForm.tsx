import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  habitColors,
  habitIcons,
  type HabitColorName,
  type HabitIconName,
} from "@/features/habits/options"
import type { HabitInput } from "@/features/habits/api"
import { cn } from "@/lib/utils"
import type { Habit } from "@/types/habit"

const habitSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Name the habit.")
    .max(80, "Keep it under 80 characters."),
  description: z
    .string()
    .trim()
    .max(240, "Keep it under 240 characters.")
    .optional(),
  icon: z.enum(["circle", "target", "heart", "book", "activity"]),
  color: z.enum(["teal", "blue", "rose", "amber", "violet"]),
  frequency: z.enum(["daily", "weekly"]),
})

type HabitFormValues = z.infer<typeof habitSchema>

type HabitFormProps = {
  habit?: Habit
  submitLabel: string
  isSubmitting: boolean
  onSubmit: (input: HabitInput) => Promise<void>
}

export function HabitForm({
  habit,
  isSubmitting,
  submitLabel,
  onSubmit,
}: HabitFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    setValue,
    watch,
  } = useForm<HabitFormValues>({
    resolver: zodResolver(habitSchema),
    defaultValues: {
      title: habit?.title ?? "",
      description: habit?.description ?? "",
      icon: (habit?.icon as HabitIconName | null) ?? "circle",
      color: (habit?.color as HabitColorName | null) ?? "teal",
      frequency: habit?.frequency ?? "daily",
    },
  })

  const selectedColor = watch("color")
  const selectedIcon = watch("icon")

  async function handleValidSubmit(values: HabitFormValues) {
    await onSubmit({
      title: values.title,
      description: values.description?.trim()
        ? values.description.trim()
        : null,
      icon: values.icon,
      color: values.color,
      frequency: values.frequency,
    })
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(handleValidSubmit)}>
      <div className="space-y-2">
        <Label htmlFor="habit-title">Title</Label>
        <Input
          id="habit-title"
          disabled={isSubmitting}
          placeholder="Morning walk"
          aria-invalid={Boolean(errors.title)}
          {...register("title")}
        />
        {errors.title ? (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="habit-description">Description</Label>
        <textarea
          id="habit-description"
          disabled={isSubmitting}
          placeholder="Optional notes"
          rows={3}
          aria-invalid={Boolean(errors.description)}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
          {...register("description")}
        />
        {errors.description ? (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="habit-frequency">Frequency</Label>
          <select
            id="habit-frequency"
            disabled={isSubmitting}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            {...register("frequency")}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label>Icon</Label>
          <div className="grid grid-cols-5 gap-2">
            {habitIcons.map(({ Icon, label, value }) => (
              <button
                key={value}
                type="button"
                disabled={isSubmitting}
                aria-label={label}
                aria-pressed={selectedIcon === value}
                onClick={() => setValue("icon", value, { shouldDirty: true })}
                className={cn(
                  "flex h-10 items-center justify-center rounded-md border text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                  selectedIcon === value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Color</Label>
        <div className="grid grid-cols-5 gap-2">
          {habitColors.map(({ label, swatch, value }) => (
            <button
              key={value}
              type="button"
              disabled={isSubmitting}
              aria-label={label}
              aria-pressed={selectedColor === value}
              onClick={() => setValue("color", value, { shouldDirty: true })}
              className={cn(
                "flex h-10 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                selectedColor === value ? "border-primary" : "border-input",
              )}
            >
              <span className={cn("h-5 w-5 rounded-full", swatch)} />
            </button>
          ))}
        </div>
      </div>

      <Button className="w-full" type="submit" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {submitLabel}
      </Button>
    </form>
  )
}
