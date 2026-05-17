import { Check, ExternalLink, Loader2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  categoryLabels,
  type HabitRecommendation,
} from "@/features/recommendations/recommendedHabits"

type HabitRecommendationCardProps = {
  habit: HabitRecommendation
  isAdded: boolean
  isAdding: boolean
  onAdd: (habit: HabitRecommendation) => void
}

export function HabitRecommendationCard({
  habit,
  isAdded,
  isAdding,
  onAdd,
}: HabitRecommendationCardProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden p-5">
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              {categoryLabels[habit.category]}
            </p>
            <h2 className="mt-2 text-xl font-semibold leading-tight">
              {habit.title}
            </h2>
          </div>
          <span className="shrink-0 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {habit.target}
          </span>
        </div>

        <p className="text-sm leading-6 text-muted-foreground">
          {habit.summary}
        </p>

        <div className="mt-auto flex flex-col gap-2 sm:flex-row">
          <Button
            className="w-full sm:flex-1"
            type="button"
            disabled={isAdded || isAdding}
            onClick={() => onAdd(habit)}
          >
            {isAdding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isAdded ? (
              <Check className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {isAdded ? "Added" : "Add habit"}
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button
                className="w-full sm:w-auto"
                type="button"
                variant="secondary"
              >
                Read
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{habit.title}</DialogTitle>
                <DialogDescription>{habit.target}</DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                <section>
                  <h3 className="text-sm font-semibold">Why it helps</h3>
                  <ul className="mt-2 space-y-2 text-sm leading-6 text-muted-foreground">
                    {habit.whyItHelps.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h3 className="text-sm font-semibold">Research</h3>
                  <div className="mt-2 space-y-3">
                    {habit.research.map((source) => (
                      <a
                        key={source.href}
                        className="block rounded-md border p-3 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={source.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          {source.label}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </span>
                        <span className="mt-1 block leading-6 text-muted-foreground">
                          {source.note}
                        </span>
                      </a>
                    ))}
                  </div>
                </section>

                <section className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3">
                  <h3 className="text-sm font-semibold">Worth noting</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {habit.caveat}
                  </p>
                </section>

                <Button
                  className="w-full"
                  type="button"
                  disabled={isAdded || isAdding}
                  onClick={() => onAdd(habit)}
                >
                  {isAdding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isAdded ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  {isAdded ? "Already on dashboard" : "Add to dashboard"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </Card>
  )
}
