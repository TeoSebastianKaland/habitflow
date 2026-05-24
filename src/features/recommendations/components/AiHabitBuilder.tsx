import {
  Check,
  ChevronLeft,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Wand2,
  X,
} from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { HabitInput } from "@/features/habits/api"
import {
  aiHabitQuestions,
  buildAiHabitSuggestions,
  createEmptyAiHabitAnswers,
  hasEnoughAiHabitContext,
  type AiHabitAnswers,
  type AiHabitQuestion,
  type AiHabitSuggestion,
} from "@/features/recommendations/aiHabitPlanner"
import { cn } from "@/lib/utils"

type AIHabitBuilderProps = {
  existingTitles: Set<string>
  isSaving: boolean
  onCreateHabit: (input: HabitInput) => Promise<unknown>
}

type EditableSuggestion = AiHabitSuggestion & {
  isSelected: boolean
}

export type AIHabitSuggestion = AiHabitSuggestion

function normalizeTitle(title: string) {
  return title.trim().toLowerCase()
}

function getKindLabel(kind: AiHabitSuggestion["kind"]) {
  if (kind === "morning") return "Morning routine"
  if (kind === "night") return "Night routine"
  return "Habit"
}

function updateSuggestionInput(
  suggestion: EditableSuggestion,
  updates: Partial<HabitInput>,
): EditableSuggestion {
  return {
    ...suggestion,
    title: updates.title ?? suggestion.title,
    input: {
      ...suggestion.input,
      ...updates,
    },
  }
}

function sanitizeSuggestionInput(input: HabitInput): HabitInput {
  return {
    ...input,
    title: input.title.trim().slice(0, 80),
    description: input.description?.trim()
      ? input.description.trim().slice(0, 240)
      : null,
    routineItems: input.routineItems
      .map((item) => ({ ...item, title: item.title.trim().slice(0, 80) }))
      .filter((item) => item.title.length > 0),
  }
}

type QuestionStepProps = {
  question: AiHabitQuestion
  value: string
  step: number
  totalSteps: number
  canContinue: boolean
  onChange: (value: string) => void
  onBack: () => void
  onContinue: () => void
}

function QuestionStep({
  canContinue,
  onBack,
  onChange,
  onContinue,
  question,
  step,
  totalSteps,
  value,
}: QuestionStepProps) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">
            AI habit builder
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal">
            {question.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {question.description}
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {step + 1}/{totalSteps}
        </span>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {question.options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              "min-h-14 rounded-md border px-3 py-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              value === option
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background hover:bg-accent hover:text-accent-foreground",
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        <Label htmlFor={`ai-question-${question.id}`}>Own answer</Label>
        <Input
          id={`ai-question-${question.id}`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Short answer"
        />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          disabled={step === 0}
          onClick={onBack}
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>
        <Button type="button" disabled={!canContinue} onClick={onContinue}>
          {step === totalSteps - 1 ? (
            <Wand2 className="h-4 w-4" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {step === totalSteps - 1 ? "Build suggestions" : "Continue"}
        </Button>
      </div>
    </Card>
  )
}

type SuggestionCardProps = {
  suggestion: EditableSuggestion
  isAdded: boolean
  isDuplicate: boolean
  isSaving: boolean
  onChange: (suggestion: EditableSuggestion) => void
  onCreateOne: (suggestion: EditableSuggestion) => void
  onToggle: () => void
}

function SuggestionCard({
  isAdded,
  isDuplicate,
  isSaving,
  onChange,
  onCreateOne,
  onToggle,
  suggestion,
}: SuggestionCardProps) {
  function updateRoutineItem(index: number, title: string) {
    const routineItems = suggestion.input.routineItems.map((item, itemIndex) =>
      itemIndex === index ? { ...item, title } : item,
    )

    onChange(updateSuggestionInput(suggestion, { routineItems }))
  }

  function addRoutineItem() {
    onChange(
      updateSuggestionInput(suggestion, {
        routineItems: [...suggestion.input.routineItems, { title: "" }],
      }),
    )
  }

  function removeRoutineItem(index: number) {
    onChange(
      updateSuggestionInput(suggestion, {
        routineItems: suggestion.input.routineItems.filter(
          (_item, itemIndex) => itemIndex !== index,
        ),
      }),
    )
  }

  return (
    <Card
      className={cn(
        "flex h-full flex-col p-4",
        suggestion.isSelected && "border-primary",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            {getKindLabel(suggestion.kind)}
          </p>
          <h3 className="mt-1 text-lg font-semibold">{suggestion.title}</h3>
        </div>
        <button
          type="button"
          aria-label={
            suggestion.isSelected
              ? `Remove ${suggestion.title} from selected suggestions`
              : `Select ${suggestion.title}`
          }
          aria-pressed={suggestion.isSelected}
          onClick={onToggle}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            suggestion.isSelected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input hover:bg-accent",
          )}
        >
          {suggestion.isSelected ? (
            <Check className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </button>
      </div>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {suggestion.reason}
      </p>

      <div className="mt-4 space-y-3">
        <div className="space-y-2">
          <Label htmlFor={`${suggestion.id}-title`}>Title</Label>
          <Input
            id={`${suggestion.id}-title`}
            value={suggestion.input.title}
            onChange={(event) =>
              onChange(
                updateSuggestionInput(suggestion, {
                  title: event.target.value,
                }),
              )
            }
            maxLength={80}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${suggestion.id}-description`}>Description</Label>
          <textarea
            id={`${suggestion.id}-description`}
            value={suggestion.input.description ?? ""}
            onChange={(event) =>
              onChange(
                updateSuggestionInput(suggestion, {
                  description: event.target.value,
                }),
              )
            }
            maxLength={240}
            rows={3}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
          />
        </div>

        {suggestion.input.routineType ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label>Routine steps</Label>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={addRoutineItem}
              >
                <Plus className="h-4 w-4" />
                Add step
              </Button>
            </div>
            <div className="space-y-2">
              {suggestion.input.routineItems.map((item, index) => (
                <div
                  key={`${suggestion.id}-${index}`}
                  className="flex items-center gap-2"
                >
                  <Input
                    value={item.title}
                    onChange={(event) =>
                      updateRoutineItem(index, event.target.value)
                    }
                    aria-label={`Routine step ${index + 1}`}
                    maxLength={80}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove routine step ${index + 1}`}
                    onClick={() => removeRoutineItem(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            {suggestion.input.routineItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add at least one step before saving this routine.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {isAdded ? (
        <p className="mt-3 text-sm font-medium text-primary">Added</p>
      ) : isDuplicate ? (
        <p className="mt-3 text-sm text-muted-foreground">
          A habit with this title already exists.
        </p>
      ) : null}

      <Button
        className="mt-4 w-full"
        type="button"
        variant="secondary"
        disabled={
          isSaving || isAdded || isDuplicate || !suggestion.input.title.trim()
        }
        onClick={() => onCreateOne(suggestion)}
      >
        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Add this one
      </Button>
    </Card>
  )
}

export function AIHabitBuilder({
  existingTitles,
  isSaving,
  onCreateHabit,
}: AIHabitBuilderProps) {
  const [answers, setAnswers] = useState<AiHabitAnswers>(
    createEmptyAiHabitAnswers,
  )
  const [step, setStep] = useState(0)
  const [refinement, setRefinement] = useState("")
  const [suggestions, setSuggestions] = useState<EditableSuggestion[]>([])
  const [createdIds, setCreatedIds] = useState<Set<string>>(new Set())
  const [createdTitles, setCreatedTitles] = useState<Set<string>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [emptyPaletteMessage, setEmptyPaletteMessage] = useState<string | null>(
    null,
  )
  const question = aiHabitQuestions[step]
  const canContinue = Boolean(question && answers[question.id].trim())
  const selectedCount = suggestions.filter((suggestion) => {
    return suggestion.isSelected && !createdIds.has(suggestion.id)
  }).length

  function setAnswer(questionId: AiHabitQuestion["id"], value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }))
  }

  function buildSuggestions(nextRefinement = refinement) {
    if (!hasEnoughAiHabitContext(answers)) return

    setError(null)
    setEmptyPaletteMessage(null)
    const nextSuggestions = buildAiHabitSuggestions(answers, nextRefinement)
      .filter(
        (suggestion) =>
          !existingTitles.has(normalizeTitle(suggestion.input.title)) &&
          !createdTitles.has(normalizeTitle(suggestion.input.title)),
      )
      .map((suggestion) => ({
        ...suggestion,
        isSelected: true,
      }))

    if (nextSuggestions.length === 0) {
      setEmptyPaletteMessage(
        "Those ideas already match habits in your list. Ask for changes or start over with a different goal.",
      )
    }

    setSuggestions(nextSuggestions)
    setCreatedIds(new Set())
  }

  function handleContinue() {
    if (step < aiHabitQuestions.length - 1) {
      setStep((current) => current + 1)
      return
    }

    buildSuggestions()
  }

  function updateSuggestion(nextSuggestion: EditableSuggestion) {
    setSuggestions((current) =>
      current.map((suggestion) =>
        suggestion.id === nextSuggestion.id ? nextSuggestion : suggestion,
      ),
    )
  }

  async function createSuggestion(suggestion: EditableSuggestion) {
    const input = sanitizeSuggestionInput(suggestion.input)

    if (!input.title) return

    if (input.routineType && input.routineItems.length === 0) {
      setError("Add at least one routine step before saving this routine.")
      return
    }

    try {
      setError(null)
      await onCreateHabit(input)
      setCreatedIds((current) => new Set(current).add(suggestion.id))
      setCreatedTitles((current) =>
        new Set(current).add(normalizeTitle(input.title)),
      )
      setSuggestions((current) =>
        current.map((item) =>
          item.id === suggestion.id ? { ...item, isSelected: false } : item,
        ),
      )
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not add the selected habit.",
      )
    }
  }

  async function createSelectedSuggestions() {
    const selectedSuggestions = suggestions.filter((suggestion) => {
      return suggestion.isSelected && !createdIds.has(suggestion.id)
    })
    const titlesCreatedThisRun = new Set<string>()

    for (const suggestion of selectedSuggestions) {
      const normalizedTitle = normalizeTitle(suggestion.input.title)

      if (
        existingTitles.has(normalizedTitle) ||
        titlesCreatedThisRun.has(normalizedTitle)
      ) {
        continue
      }

      await createSuggestion(suggestion)
      titlesCreatedThisRun.add(normalizedTitle)
    }
  }

  function handleReset() {
    setAnswers(createEmptyAiHabitAnswers())
    setStep(0)
      setRefinement("")
      setSuggestions([])
      setCreatedIds(new Set())
      setCreatedTitles(new Set())
      setError(null)
      setEmptyPaletteMessage(null)
    }

  if (!question) return null

  if (suggestions.length === 0) {
    return (
      <div className="space-y-4">
        <QuestionStep
          question={question}
          value={answers[question.id]}
          step={step}
          totalSteps={aiHabitQuestions.length}
          canContinue={canContinue}
          onChange={(value) => setAnswer(question.id, value)}
          onBack={() => setStep((current) => Math.max(0, current - 1))}
          onContinue={handleContinue}
        />

        {emptyPaletteMessage ? (
          <Card className="p-5" role="status" aria-live="polite">
            <p className="text-sm font-medium">No new suggestions yet</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {emptyPaletteMessage}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="space-y-2">
                <Label htmlFor="ai-empty-refinement">
                  Ask for a different angle
                </Label>
                <Input
                  id="ai-empty-refinement"
                  value={refinement}
                  onChange={(event) => setRefinement(event.target.value)}
                  placeholder="More fitness, less time, better sleep..."
                />
              </div>
              <Button
                className="self-end"
                type="button"
                variant="secondary"
                onClick={() => buildSuggestions(refinement)}
              >
                <RotateCcw className="h-4 w-4" />
                Try again
              </Button>
            </div>
          </Card>
        ) : null}
      </div>
    )
  }

  return (
    <section className="space-y-5" aria-label="AI habit suggestions">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">
              AI suggestion palette
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-normal">
              Pick the habits that fit this week.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Edit titles, simplify routines, add a few now, or ask for a
              lighter version.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={handleReset}>
              <X className="h-4 w-4" />
              Start over
            </Button>
            <Button
              type="button"
              disabled={isSaving || selectedCount === 0}
              onClick={() => void createSelectedSuggestions()}
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Add selected ({selectedCount})
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="space-y-2">
            <Label htmlFor="ai-refinement">Ask for changes</Label>
            <Input
              id="ai-refinement"
              value={refinement}
              onChange={(event) => setRefinement(event.target.value)}
              placeholder="Make it easier, add fitness, less evening screen time..."
            />
          </div>
          <Button
            className="self-end"
            type="button"
            variant="secondary"
            onClick={() => buildSuggestions(refinement)}
          >
            <RotateCcw className="h-4 w-4" />
            Regenerate
          </Button>
        </div>

        {error ? (
          <div
            className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            role="alert"
            aria-live="assertive"
          >
            {error}
          </div>
        ) : null}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {suggestions.map((suggestion) => {
          const normalizedTitle = normalizeTitle(suggestion.input.title)
          const isAdded = createdIds.has(suggestion.id)
          const isDuplicate =
            !isAdded &&
            (existingTitles.has(normalizedTitle) ||
              createdTitles.has(normalizedTitle))

          return (
            <SuggestionCard
              key={suggestion.id}
              suggestion={suggestion}
              isAdded={isAdded}
              isDuplicate={isDuplicate}
              isSaving={isSaving}
              onChange={updateSuggestion}
              onCreateOne={(nextSuggestion) =>
                void createSuggestion(nextSuggestion)
              }
              onToggle={() =>
                updateSuggestion({
                  ...suggestion,
                  isSelected: !suggestion.isSelected,
                })
              }
            />
          )
        })}
      </div>
    </section>
  )
}
