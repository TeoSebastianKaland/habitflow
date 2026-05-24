import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Plus, X } from "lucide-react"
import { useFieldArray, useForm } from "react-hook-form"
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
import { getHabitScheduleLabel, weekDays } from "@/features/habits/schedule"
import type { HabitInput } from "@/features/habits/api"
import { cn } from "@/lib/utils"
import type { Habit, HabitScheduleDay, RoutineType } from "@/types/habit"

const habitSchema = z
  .object({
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
    routineType: z.enum(["habit", "morning", "night"]),
    routineItems: z.array(
      z.object({
        id: z.string().optional(),
        title: z
          .string()
          .trim()
          .min(1, "Name this routine habit.")
          .max(80, "Keep it under 80 characters."),
      }),
    ),
    scheduleMode: z.enum(["everyday", "custom"]),
    scheduleDays: z.array(z.number().min(0).max(6)),
  })
  .superRefine((values, context) => {
    if (values.scheduleMode === "custom" && values.scheduleDays.length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Choose at least one day.",
        path: ["scheduleDays"],
      })
    }

    if (values.routineType !== "habit" && values.routineItems.length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Add at least one habit inside this routine.",
        path: ["routineItems"],
      })
    }
  })

type HabitFormValues = z.infer<typeof habitSchema>

type HabitFormProps = {
  habit?: Habit
  routineItems?: Habit[]
  submitLabel: string
  isSubmitting: boolean
  onSubmit: (input: HabitInput) => Promise<void>
}

export function HabitForm({
  habit,
  isSubmitting,
  routineItems = [],
  submitLabel,
  onSubmit,
}: HabitFormProps) {
  const {
    control,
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
      routineType: habit?.routineType ?? "habit",
      routineItems: routineItems.map((item) => ({
        id: item.id,
        title: item.title,
      })),
      scheduleMode: habit?.scheduleDays?.length ? "custom" : "everyday",
      scheduleDays: habit?.scheduleDays ?? [],
    },
  })
  const { append, fields, remove } = useFieldArray({
    control,
    name: "routineItems",
  })

  const selectedColor = watch("color")
  const selectedIcon = watch("icon")
  const selectedRoutineType = watch("routineType")
  const selectedScheduleMode = watch("scheduleMode")
  const selectedScheduleDays = watch("scheduleDays")

  async function handleValidSubmit(values: HabitFormValues) {
    const scheduleDays =
      values.scheduleMode === "custom"
        ? ([...values.scheduleDays].sort((a, b) => a - b) as HabitScheduleDay[])
        : null

    await onSubmit({
      title: values.title,
      description: values.description?.trim()
        ? values.description.trim()
        : null,
      icon: values.icon,
      color: values.color,
      frequency: "daily",
      scheduleDays,
      routineType:
        values.routineType === "habit"
          ? null
          : (values.routineType as RoutineType),
      routineItems:
        values.routineType === "habit"
          ? []
          : values.routineItems.map((item) => ({
              id: item.id,
              title: item.title.trim(),
            })),
    })
  }

  function toggleScheduleDay(day: HabitScheduleDay) {
    const nextDays = selectedScheduleDays.includes(day)
      ? selectedScheduleDays.filter((value) => value !== day)
      : [...selectedScheduleDays, day]

    setValue("scheduleDays", nextDays, {
      shouldDirty: true,
      shouldValidate: true,
    })
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(handleValidSubmit)}>
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Type</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { label: "Habit", value: "habit" },
            { label: "Morning routine", value: "morning" },
            { label: "Night routine", value: "night" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={isSubmitting}
              aria-pressed={selectedRoutineType === option.value}
              onClick={() => {
                setValue(
                  "routineType",
                  option.value as HabitFormValues["routineType"],
                  {
                    shouldDirty: true,
                    shouldValidate: true,
                  },
                )
                if (option.value !== "habit" && fields.length === 0) {
                  append({ title: "" })
                }
              }}
              className={cn(
                "rounded-md border px-3 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                selectedRoutineType === option.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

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

      {selectedRoutineType !== "habit" ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Routine habits</legend>
          <div className="space-y-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-2">
                <div className="flex-1 space-y-1">
                  <Input
                    disabled={isSubmitting}
                    placeholder={
                      selectedRoutineType === "morning"
                        ? "Brush teeth"
                        : "Prepare for tomorrow"
                    }
                    aria-invalid={Boolean(errors.routineItems?.[index]?.title)}
                    {...register(`routineItems.${index}.title`)}
                  />
                  {errors.routineItems?.[index]?.title ? (
                    <p className="text-sm text-destructive">
                      {errors.routineItems[index]?.title?.message}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={isSubmitting || fields.length === 1}
                  aria-label="Remove routine habit"
                  onClick={() => remove(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          {typeof errors.routineItems?.message === "string" ? (
            <p className="text-sm text-destructive">
              {errors.routineItems.message}
            </p>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={() => append({ title: "" })}
          >
            <Plus className="h-4 w-4" />
            Add routine habit
          </Button>
        </fieldset>
      ) : null}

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

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Counts on</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={isSubmitting}
            aria-pressed={selectedScheduleMode === "everyday"}
            onClick={() => {
              setValue("scheduleMode", "everyday", { shouldDirty: true })
              setValue("scheduleDays", [], {
                shouldDirty: true,
                shouldValidate: true,
              })
            }}
            className={cn(
              "rounded-md border px-3 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
              selectedScheduleMode === "everyday"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input hover:bg-accent hover:text-accent-foreground",
            )}
          >
            Every day
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            aria-pressed={selectedScheduleMode === "custom"}
            onClick={() =>
              setValue("scheduleMode", "custom", { shouldDirty: true })
            }
            className={cn(
              "rounded-md border px-3 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
              selectedScheduleMode === "custom"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input hover:bg-accent hover:text-accent-foreground",
            )}
          >
            Specific days
          </button>
        </div>

        {selectedScheduleMode === "custom" ? (
          <div className="space-y-2">
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {weekDays.map((day) => (
                <button
                  key={day.value}
                  type="button"
                  disabled={isSubmitting}
                  aria-label={day.label}
                  aria-pressed={selectedScheduleDays.includes(day.value)}
                  onClick={() => toggleScheduleDay(day.value)}
                  className={cn(
                    "h-10 rounded-md border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                    selectedScheduleDays.includes(day.value)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  {day.shortLabel}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              {getHabitScheduleLabel(
                selectedScheduleDays as HabitScheduleDay[],
              )}
            </p>
            {errors.scheduleDays ? (
              <p className="text-sm text-destructive">
                {errors.scheduleDays.message}
              </p>
            ) : null}
          </div>
        ) : null}
      </fieldset>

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
