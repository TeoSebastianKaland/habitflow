import type { HabitInput } from "@/features/habits/api"
import type {
  HabitRecommendation,
  HabitRecommendationCategory,
} from "@/features/recommendations/recommendedHabits"
import { recommendedHabits } from "@/features/recommendations/recommendedHabits"
import type { RoutineType } from "@/types/habit"

export type RecommendationGoal =
  | "energy"
  | "sleep"
  | "fitness"
  | "focus"
  | "stress"
  | "nutrition"
  | "learning"
  | "connection"

export type RecommendationExperience = "starter" | "steady" | "advanced"

export type RecommendationTimeBudget = "tiny" | "short" | "moderate"

export type RecommendationProfile = {
  goals?: RecommendationGoal[]
  experience?: RecommendationExperience
  timeBudget?: RecommendationTimeBudget
  preferredRoutine?: RoutineType | "both" | "none"
  existingHabitTitles?: string[]
}

export type RecommendationEngineOptions = {
  standaloneLimit?: number
  routineItemLimit?: number
}

export type ScoredHabitRecommendation = HabitRecommendation & {
  score: number
  reasons: string[]
}

export type RoutineRecommendation = {
  routineType: RoutineType
  title: string
  summary: string
  input: HabitInput
  reasons: string[]
}

export type RecommendationPlan = {
  standaloneHabits: ScoredHabitRecommendation[]
  routines: RoutineRecommendation[]
}

type RoutineTemplate = {
  routineType: RoutineType
  title: string
  summary: string
  icon: HabitInput["icon"]
  color: HabitInput["color"]
  defaultItems: string[]
  goalItems: Partial<Record<RecommendationGoal, string[]>>
}

const DEFAULT_STANDALONE_LIMIT = 5
const DEFAULT_ROUTINE_ITEM_LIMIT = 4

const goalCategoryWeights: Record<
  RecommendationGoal,
  Partial<Record<HabitRecommendationCategory, number>>
> = {
  energy: { movement: 3, recovery: 2, nutrition: 1 },
  sleep: { recovery: 4, mind: 1 },
  fitness: { movement: 4, nutrition: 1 },
  focus: { focus: 4, mind: 1, recovery: 1 },
  stress: { mind: 3, recovery: 2, movement: 1 },
  nutrition: { nutrition: 4 },
  learning: { focus: 3, mind: 1 },
  connection: { mind: 3 },
}

const goalHabitWeights: Record<RecommendationGoal, Record<string, number>> = {
  energy: {
    "daily-walk": 4,
    "morning-light": 4,
    "drink-water": 2,
    "protein-with-meal": 2,
    "break-up-sitting": 2,
  },
  sleep: {
    "consistent-sleep": 5,
    "screen-free-wind-down": 4,
    "caffeine-cutoff": 3,
    "morning-light": 2,
    "gratitude-journal": 1,
  },
  fitness: {
    "daily-walk": 4,
    "strength-training": 5,
    "cardio-workout": 4,
    "stretch-mobility": 2,
    "balance-practice": 1,
  },
  focus: {
    "single-task-focus": 5,
    "timed-focus-block": 4,
    "plan-top-three": 4,
    "break-up-sitting": 1,
  },
  stress: {
    "mindful-minutes": 5,
    "time-outdoors": 3,
    "stretch-mobility": 2,
    "gratitude-journal": 2,
    "daily-walk": 2,
  },
  nutrition: {
    "drink-water": 3,
    "fruit-or-vegetable": 5,
    "protein-with-meal": 4,
    "whole-grain-swap": 3,
  },
  learning: {
    "read-10-minutes": 4,
    "spaced-review": 5,
    "active-recall": 4,
    "timed-focus-block": 2,
  },
  connection: {
    "social-check-in": 5,
    "help-someone": 4,
    "gratitude-journal": 2,
  },
}

const routineTemplates: RoutineTemplate[] = [
  {
    routineType: "morning",
    title: "Morning routine",
    summary: "A short start-of-day routine for light, hydration, and intent.",
    icon: "circle",
    color: "amber",
    defaultItems: ["Drink water", "Get morning light", "Plan top 3"],
    goalItems: {
      energy: ["Drink water", "Get morning light", "Take a short walk"],
      fitness: [
        "Get morning light",
        "Stretch for 5 minutes",
        "Take a short walk",
      ],
      focus: ["Plan top 3", "Start one focus block"],
      nutrition: ["Drink water", "Add protein to breakfast"],
      stress: ["Take three slow breaths", "Get morning light"],
      learning: ["Review one note", "Read for 10 minutes"],
    },
  },
  {
    routineType: "night",
    title: "Night routine",
    summary:
      "A calm wind-down routine for reflection and more consistent sleep.",
    icon: "heart",
    color: "violet",
    defaultItems: [
      "Set screen-free time",
      "Write one gratitude note",
      "Prepare for tomorrow",
    ],
    goalItems: {
      sleep: [
        "Set screen-free time",
        "Prepare for tomorrow",
        "Keep bedtime steady",
      ],
      stress: ["Write one gratitude note", "Do 5 minutes of mindfulness"],
      focus: ["Prepare for tomorrow", "Write tomorrow's top 3"],
      connection: ["Send a thoughtful check-in", "Write one gratitude note"],
      learning: ["Read for 10 minutes", "Review one note"],
    },
  },
]

export function createRecommendationPlan(
  profile: RecommendationProfile = {},
  options: RecommendationEngineOptions = {},
): RecommendationPlan {
  const standaloneLimit = options.standaloneLimit ?? DEFAULT_STANDALONE_LIMIT
  const routineItemLimit =
    options.routineItemLimit ?? DEFAULT_ROUTINE_ITEM_LIMIT
  const existingTitles = new Set(
    (profile.existingHabitTitles ?? []).map(normalizeTitle),
  )

  const standaloneHabits = recommendedHabits
    .map((habit, index) => scoreHabit(habit, index, profile))
    .filter((habit) => !existingTitles.has(normalizeTitle(habit.title)))
    .sort((a, b) => b.score - a.score || compareHabitOrder(a.id, b.id))
    .slice(0, standaloneLimit)

  return {
    standaloneHabits,
    routines: createRoutineRecommendations(
      profile,
      existingTitles,
      routineItemLimit,
    ),
  }
}

export function scoreHabitRecommendations(
  profile: RecommendationProfile = {},
): ScoredHabitRecommendation[] {
  const existingTitles = new Set(
    (profile.existingHabitTitles ?? []).map(normalizeTitle),
  )

  return recommendedHabits
    .map((habit, index) => scoreHabit(habit, index, profile))
    .filter((habit) => !existingTitles.has(normalizeTitle(habit.title)))
    .sort((a, b) => b.score - a.score || compareHabitOrder(a.id, b.id))
}

function scoreHabit(
  habit: HabitRecommendation,
  index: number,
  profile: RecommendationProfile,
): ScoredHabitRecommendation {
  const goals = profile.goals ?? []
  const reasons: string[] = []
  let score = recommendedHabits.length - index

  for (const goal of goals) {
    const categoryWeight = goalCategoryWeights[goal][habit.category] ?? 0
    const habitWeight = goalHabitWeights[goal][habit.id] ?? 0

    score += categoryWeight + habitWeight

    if (habitWeight > 0) {
      reasons.push(`Matches your ${goal} goal`)
    } else if (categoryWeight > 0) {
      reasons.push(`Supports ${goal}`)
    }
  }

  if (profile.experience === "starter") {
    const isStarterFriendly =
      habit.input.scheduleDays === null ||
      (habit.input.scheduleDays?.length ?? 0) <= 2

    score += isStarterFriendly ? 3 : -2
    reasons.push("Low-friction starter habit")
  }

  if (profile.timeBudget === "tiny") {
    const isTiny =
      habit.target.includes("5") ||
      habit.target.includes("1 ") ||
      habit.target.includes("glass")

    score += isTiny ? 3 : -1
    if (isTiny) reasons.push("Fits a tiny daily time budget")
  }

  if (profile.timeBudget === "moderate") {
    const supportsLongerEffort =
      habit.id === "strength-training" ||
      habit.id === "cardio-workout" ||
      habit.id === "daily-walk" ||
      habit.id === "time-outdoors"

    if (supportsLongerEffort) score += 2
  }

  return {
    ...habit,
    score,
    reasons: dedupe(reasons).slice(0, 3),
  }
}

function createRoutineRecommendations(
  profile: RecommendationProfile,
  existingTitles: Set<string>,
  routineItemLimit: number,
): RoutineRecommendation[] {
  const preferredRoutine = profile.preferredRoutine ?? "both"

  if (preferredRoutine === "none") return []

  return routineTemplates
    .filter(
      (template) =>
        preferredRoutine === "both" ||
        template.routineType === preferredRoutine,
    )
    .filter((template) => !existingTitles.has(normalizeTitle(template.title)))
    .map((template) =>
      createRoutineRecommendation(template, profile, routineItemLimit),
    )
}

function createRoutineRecommendation(
  template: RoutineTemplate,
  profile: RecommendationProfile,
  routineItemLimit: number,
): RoutineRecommendation {
  const goals = profile.goals ?? []
  const goalItems = goals.flatMap((goal) => template.goalItems[goal] ?? [])
  const items = dedupe([...goalItems, ...template.defaultItems]).slice(
    0,
    routineItemLimit,
  )
  const reasons =
    goals.length > 0
      ? goals
          .filter((goal) => template.goalItems[goal])
          .map((goal) => `Includes steps for ${goal}`)
      : ["Balanced default routine"]

  return {
    routineType: template.routineType,
    title: template.title,
    summary: template.summary,
    reasons: dedupe(reasons).slice(0, 3),
    input: {
      title: template.title,
      description: template.summary,
      icon: template.icon,
      color: template.color,
      frequency: "daily",
      scheduleDays: null,
      routineType: template.routineType,
      routineItems: items.map((title) => ({ title })),
    },
  }
}

function compareHabitOrder(a: string, b: string) {
  return getHabitIndex(a) - getHabitIndex(b)
}

function getHabitIndex(id: string) {
  const index = recommendedHabits.findIndex((habit) => habit.id === id)
  return index === -1 ? Number.MAX_SAFE_INTEGER : index
}

function normalizeTitle(title: string) {
  return title.trim().toLocaleLowerCase()
}

function dedupe(items: string[]) {
  return [...new Set(items)]
}
