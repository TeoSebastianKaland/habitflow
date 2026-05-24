import type { HabitInput } from "@/features/habits/api"

export type AiHabitQuestionId =
  | "life"
  | "goal"
  | "energy"
  | "friction"

export type AiHabitAnswers = Record<AiHabitQuestionId, string>

export type AiHabitQuestion = {
  id: AiHabitQuestionId
  title: string
  description: string
  options: string[]
}

export type AiHabitSuggestion = {
  id: string
  title: string
  kind: "habit" | "morning" | "night"
  reason: string
  input: HabitInput
}

type SuggestionTemplate = AiHabitSuggestion & {
  tags: string[]
}

export const aiHabitQuestions: AiHabitQuestion[] = [
  {
    id: "life",
    title: "What best describes your days right now?",
    description: "Pick the closest fit, or write your own short context.",
    options: [
      "Busy workdays",
      "Student schedule",
      "New parent or caregiver",
      "Working from home",
      "Irregular shifts",
      "Recovering from burnout",
    ],
  },
  {
    id: "goal",
    title: "What do you want your habits to support?",
    description: "Choose the main direction for the next few weeks.",
    options: [
      "More energy",
      "Better sleep",
      "Less stress",
      "Fitness and strength",
      "Focus and productivity",
      "Healthier eating",
    ],
  },
  {
    id: "energy",
    title: "How much can you realistically take on?",
    description: "This keeps the plan small enough to actually use.",
    options: [
      "Tiny steps only",
      "10 minutes a day",
      "A few focused blocks",
      "I want structure",
    ],
  },
  {
    id: "friction",
    title: "What usually gets in the way?",
    description: "One friction point is enough.",
    options: [
      "Low motivation",
      "Not enough time",
      "Too tired",
      "Phone distractions",
      "No clear routine",
      "I forget",
    ],
  },
]

const templates: SuggestionTemplate[] = [
  {
    id: "ai-water-first",
    title: "Water first",
    kind: "habit",
    reason: "A quick first win that supports energy without needing planning.",
    tags: ["energy", "healthier eating", "tiny", "tired", "busy"],
    input: {
      title: "Water first",
      description: "Drink one glass of water before coffee, breakfast, or work.",
      icon: "heart",
      color: "blue",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "ai-ten-minute-walk",
    title: "10-minute walk",
    kind: "habit",
    reason: "Short movement helps energy and mood while staying realistic.",
    tags: ["energy", "fitness", "stress", "busy", "tiny", "burnout"],
    input: {
      title: "10-minute walk",
      description: "Take a short walk outside or around the building.",
      icon: "activity",
      color: "teal",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "ai-screen-cutoff",
    title: "Screen cutoff",
    kind: "habit",
    reason: "A clear phone boundary protects sleep and attention.",
    tags: ["sleep", "phone", "focus", "stress", "night", "forget"],
    input: {
      title: "Screen cutoff",
      description: "Put the phone away 20 minutes before bed.",
      icon: "circle",
      color: "violet",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "ai-plan-top-three",
    title: "Plan top three",
    kind: "habit",
    reason: "Choosing three priorities reduces morning decision friction.",
    tags: ["focus", "productivity", "student", "work", "structure", "routine"],
    input: {
      title: "Plan top three",
      description: "Write the three most important tasks for the day.",
      icon: "target",
      color: "amber",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "ai-protein-breakfast",
    title: "Protein breakfast",
    kind: "habit",
    reason: "A simple breakfast anchor can smooth energy through the morning.",
    tags: ["energy", "healthier eating", "fitness", "busy", "student"],
    input: {
      title: "Protein breakfast",
      description: "Eat a protein source with breakfast or your first meal.",
      icon: "heart",
      color: "rose",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "ai-reset-breath",
    title: "Reset breath",
    kind: "habit",
    reason: "One minute is enough to interrupt stress without adding pressure.",
    tags: ["stress", "burnout", "tiny", "tired", "motivation"],
    input: {
      title: "Reset breath",
      description: "Take one minute for slow breathing before the next task.",
      icon: "circle",
      color: "teal",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "ai-strength-two-days",
    title: "Strength starter",
    kind: "habit",
    reason: "Two planned sessions build strength without crowding the week.",
    tags: ["fitness", "strength", "structure", "energy"],
    input: {
      title: "Strength starter",
      description: "Do a short full-body strength session.",
      icon: "activity",
      color: "blue",
      frequency: "daily",
      scheduleDays: [1, 4],
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "ai-morning-routine",
    title: "Calm morning setup",
    kind: "morning",
    reason: "A short morning routine creates direction before the day gets noisy.",
    tags: ["morning", "focus", "energy", "routine", "work", "student"],
    input: {
      title: "Calm morning setup",
      description: "A simple sequence for starting the day with less friction.",
      icon: "target",
      color: "amber",
      frequency: "daily",
      scheduleDays: null,
      routineType: "morning",
      routineItems: [
        { title: "Drink water" },
        { title: "Check calendar" },
        { title: "Pick top priority" },
      ],
    },
  },
  {
    id: "ai-gentle-morning-routine",
    title: "Gentle morning reset",
    kind: "morning",
    reason: "This keeps mornings light when energy or time is limited.",
    tags: ["morning", "tiny", "tired", "burnout", "caregiver", "shift"],
    input: {
      title: "Gentle morning reset",
      description: "A tiny routine for low-energy mornings.",
      icon: "circle",
      color: "teal",
      frequency: "daily",
      scheduleDays: null,
      routineType: "morning",
      routineItems: [
        { title: "Open curtains" },
        { title: "Drink water" },
        { title: "One-minute stretch" },
      ],
    },
  },
  {
    id: "ai-night-routine",
    title: "Sleep wind-down",
    kind: "night",
    reason: "A predictable wind-down lowers bedtime drift and late scrolling.",
    tags: ["night", "sleep", "phone", "stress", "routine"],
    input: {
      title: "Sleep wind-down",
      description: "A short evening routine that prepares tomorrow and protects sleep.",
      icon: "heart",
      color: "violet",
      frequency: "daily",
      scheduleDays: null,
      routineType: "night",
      routineItems: [
        { title: "Put phone away" },
        { title: "Prepare tomorrow" },
        { title: "Lights low" },
      ],
    },
  },
]

function normalize(value: string) {
  return value.trim().toLowerCase()
}

function getAnswerText(answers: AiHabitAnswers, refinement: string) {
  return `${Object.values(answers).join(" ")} ${refinement}`.toLowerCase()
}

function scoreTemplate(template: SuggestionTemplate, answerText: string) {
  return template.tags.reduce((score, tag) => {
    return answerText.includes(tag) ? score + 2 : score
  }, 0)
}

function cloneSuggestion(template: SuggestionTemplate): AiHabitSuggestion {
  return {
    id: template.id,
    title: template.title,
    kind: template.kind,
    reason: template.reason,
    input: {
      ...template.input,
      routineItems: template.input.routineItems.map((item) => ({ ...item })),
      scheduleDays: template.input.scheduleDays
        ? [...template.input.scheduleDays]
        : null,
    },
  }
}

export function buildAiHabitSuggestions(
  answers: AiHabitAnswers,
  refinement = "",
): AiHabitSuggestion[] {
  const answerText = getAnswerText(answers, refinement)
  const requestedGentle = /tiny|small|easy|less|simple|overwhel|burnout/.test(
    answerText,
  )

  const ranked = templates
    .map((template, index) => ({
      template,
      index,
      score:
        scoreTemplate(template, answerText) +
        (requestedGentle && template.tags.includes("tiny") ? 3 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)

  const selected = new Map<string, SuggestionTemplate>()

  for (const item of ranked) {
    if (selected.size >= 6) break
    selected.set(item.template.id, item.template)
  }

  for (const routineKind of ["morning", "night"] as const) {
    if ([...selected.values()].some((item) => item.kind === routineKind)) {
      continue
    }

    const fallback = ranked.find((item) => item.template.kind === routineKind)
    if (fallback) selected.set(fallback.template.id, fallback.template)
  }

  return [...selected.values()].slice(0, 6).map(cloneSuggestion)
}

export function createEmptyAiHabitAnswers(): AiHabitAnswers {
  return aiHabitQuestions.reduce((answers, question) => {
    answers[question.id] = ""
    return answers
  }, {} as AiHabitAnswers)
}

export function hasEnoughAiHabitContext(answers: AiHabitAnswers) {
  return aiHabitQuestions.every((question) => normalize(answers[question.id]))
}
