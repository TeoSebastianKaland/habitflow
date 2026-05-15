import { Card } from "@/components/ui/card"

export function HabitDetailsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Habit details</h1>
      <Card className="mt-6 p-6">
        <p className="text-sm text-muted-foreground">
          Habit history, streaks, and edit controls will render here.
        </p>
      </Card>
    </main>
  )
}
