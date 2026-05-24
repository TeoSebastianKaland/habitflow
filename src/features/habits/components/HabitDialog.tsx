import { type ReactNode, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { HabitForm } from "@/features/habits/components/HabitForm"
import type { HabitInput } from "@/features/habits/api"
import type { Habit } from "@/types/habit"

type HabitDialogProps = {
  habit?: Habit
  routineItems?: Habit[]
  title: string
  description: string
  submitLabel: string
  isSubmitting: boolean
  trigger: ReactNode
  onSubmit: (input: HabitInput) => Promise<void>
}

export function HabitDialog({
  description,
  habit,
  routineItems = [],
  isSubmitting,
  submitLabel,
  title,
  trigger,
  onSubmit,
}: HabitDialogProps) {
  const [isOpen, setIsOpen] = useState(false)

  async function handleSubmit(input: HabitInput) {
    await onSubmit(input)
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <HabitForm
          habit={habit}
          routineItems={routineItems}
          isSubmitting={isSubmitting}
          submitLabel={submitLabel}
          onSubmit={handleSubmit}
        />
      </DialogContent>
    </Dialog>
  )
}
