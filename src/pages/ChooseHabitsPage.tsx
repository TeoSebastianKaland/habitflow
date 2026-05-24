import { ArrowLeft, Search, Sparkles } from "lucide-react"
import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/features/auth"
import { getHabitErrorMessage } from "@/features/habits/errors"
import { useCreateHabit, useHabits } from "@/features/habits/hooks/useHabits"
import {
  AIHabitBuilder,
  categoryLabels,
  HabitRecommendationCard,
  recommendedHabits,
  type HabitRecommendation,
  type HabitRecommendationCategory,
} from "@/features/recommendations"
import { routes } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"

const categoryOptions: Array<"all" | HabitRecommendationCategory> = [
  "all",
  "movement",
  "recovery",
  "mind",
  "nutrition",
  "focus",
]

type ChooseHabitsMode = "recommended" | "ai"

function normalizeTitle(title: string) {
  return title.trim().toLowerCase()
}

function getCategoryLabel(category: "all" | HabitRecommendationCategory) {
  return category === "all" ? "All" : categoryLabels[category]
}

export function ChooseHabitsPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const habitsQuery = useHabits()
  const createHabit = useCreateHabit(user?.id)
  const initialMode =
    searchParams.get("mode") === "ai" ? "ai" : "recommended"
  const [mode, setMode] = useState<ChooseHabitsMode>(initialMode)
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | HabitRecommendationCategory
  >("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [addingId, setAddingId] = useState<string | null>(null)
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set())

  const existingTitles = useMemo(() => {
    return new Set(
      (habitsQuery.data ?? [])
        .filter((habit) => !habit.archived)
        .map((habit) => normalizeTitle(habit.title)),
    )
  }, [habitsQuery.data])

  const visibleHabits = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return recommendedHabits.filter((habit) => {
      const matchesCategory =
        selectedCategory === "all" || habit.category === selectedCategory
      const matchesSearch =
        query.length === 0 ||
        habit.title.toLowerCase().includes(query) ||
        habit.summary.toLowerCase().includes(query) ||
        habit.target.toLowerCase().includes(query)

      return matchesCategory && matchesSearch
    })
  }, [searchQuery, selectedCategory])

  async function handleAddHabit(habit: HabitRecommendation) {
    setAddingId(habit.id)

    try {
      await createHabit.mutateAsync(habit.input)
      setAddedIds((current) => new Set(current).add(habit.id))
    } finally {
      setAddingId(null)
    }
  }

  function handleModeChange(nextMode: ChooseHabitsMode) {
    setMode(nextMode)

    if (nextMode === "ai") {
      setSearchParams({ mode: "ai" })
      return
    }

    setSearchParams({})
  }

  const actionError = createHabit.error

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 sm:py-8">
      <Button asChild type="button" variant="ghost" className="-ml-3">
        <Link to={routes.dashboard}>
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>
      </Button>

      <section className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-3">
          <p className="text-sm font-medium text-primary">Choose habits</p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-normal sm:text-4xl">
            Browse proven habits or build a short list with AI guidance.
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Start from practical recommendations, or answer a few prompts to
            shape habit drafts you can review before adding them.
          </p>
        </div>

        <Card className="p-5">
          <p className="text-sm font-semibold">Simple rule</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Pick one or two habits at a time. Small daily wins are easier to
            keep than a full routine reset.
          </p>
        </Card>
      </section>

      <section className="mt-6 flex gap-2" aria-label="Habit suggestion mode">
        <button
          type="button"
          aria-pressed={mode === "recommended"}
          onClick={() => handleModeChange("recommended")}
          className={cn(
            "h-10 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            mode === "recommended"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          )}
        >
          Recommended
        </button>
        <button
          type="button"
          aria-pressed={mode === "ai"}
          onClick={() => handleModeChange("ai")}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            mode === "ai"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          )}
        >
          <Sparkles className="h-4 w-4" />
          AI builder
        </button>
      </section>

      {mode === "recommended" ? (
        <section className="mt-6 space-y-4" aria-label="Habit filters">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              className="pl-9"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search habits"
              aria-label="Search recommended habits"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1" role="list">
            {categoryOptions.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "h-9 shrink-0 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selectedCategory === category
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {getCategoryLabel(category)}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {actionError ? (
        <div className="mt-5 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {getHabitErrorMessage(actionError)}
        </div>
      ) : null}

      {habitsQuery.isError ? (
        <div className="mt-5 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Existing habits could not be checked. You can still browse
          recommendations, but duplicate detection may be unavailable.
        </div>
      ) : null}

      {mode === "recommended" ? (
        <>
          <div className="mt-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium">
              {visibleHabits.length} recommended habit
              {visibleHabits.length === 1 ? "" : "s"}
            </p>
            <p className="text-sm text-muted-foreground">
              Sorted from most common starter habits to more specific options.
            </p>
          </div>

          <section
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Recommended habits"
          >
            {visibleHabits.map((habit) => {
              const isAdded =
                addedIds.has(habit.id) ||
                existingTitles.has(normalizeTitle(habit.input.title))

              return (
                <HabitRecommendationCard
                  key={habit.id}
                  habit={habit}
                  isAdded={isAdded}
                  isAdding={addingId === habit.id}
                  onAdd={handleAddHabit}
                />
              )
            })}
          </section>

          {visibleHabits.length === 0 ? (
            <Card className="mt-6 p-6">
              <p className="font-semibold">No habits found</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try another search or category.
              </p>
            </Card>
          ) : null}
        </>
      ) : (
        <section className="mt-6" aria-label="AI habit builder">
          <AIHabitBuilder
            existingTitles={existingTitles}
            isSaving={createHabit.isPending}
            onCreateHabit={(input) => createHabit.mutateAsync(input)}
          />
        </section>
      )}
    </main>
  )
}
