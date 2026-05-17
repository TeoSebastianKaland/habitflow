import type { HabitInput } from "@/features/habits/api"

export type HabitRecommendationCategory =
  | "movement"
  | "recovery"
  | "mind"
  | "nutrition"
  | "focus"

export type HabitRecommendation = {
  id: string
  title: string
  category: HabitRecommendationCategory
  target: string
  summary: string
  whyItHelps: string[]
  research: Array<{
    label: string
    href: string
    note: string
  }>
  caveat: string
  input: HabitInput
}

export const categoryLabels: Record<HabitRecommendationCategory, string> = {
  movement: "Movement",
  recovery: "Recovery",
  mind: "Mind",
  nutrition: "Nutrition",
  focus: "Focus",
}

export const recommendedHabits: HabitRecommendation[] = [
  {
    id: "daily-walk",
    title: "Daily walk",
    category: "movement",
    target: "20-30 min or 7,000 steps",
    summary:
      "A walk is one of the simplest ways to improve cardiovascular fitness, mood, and daily energy.",
    whyItHelps: [
      "Moderate activity supports heart health, metabolic health, and lower sedentary time.",
      "A step or minute goal is easy to scale, making it a strong starter habit.",
    ],
    research: [
      {
        label: "WHO physical activity guidelines",
        href: "https://www.ncbi.nlm.nih.gov/books/NBK566046/",
        note: "Adults are advised to get regular moderate aerobic activity.",
      },
      {
        label: "Lancet Public Health step-count review",
        href: "https://www.sciencedirect.com/science/article/pii/S2468266725001641",
        note: "Higher daily step counts were linked with lower risk across several health outcomes.",
      },
    ],
    caveat:
      "Start lower if inactive. Chest pain, dizziness, or major mobility limits need medical advice.",
    input: {
      title: "Daily walk",
      description: "Walk for 20-30 minutes or reach your step goal.",
      icon: "activity",
      color: "teal",
      frequency: "daily",
      scheduleDays: null,
    },
  },
  {
    id: "strength-training",
    title: "Strength training",
    category: "movement",
    target: "2 sessions each week",
    summary:
      "Strength work supports muscle, bone, balance, and long-term function.",
    whyItHelps: [
      "It complements cardio by maintaining strength and lean mass.",
      "Two short full-body sessions can be enough to build consistency.",
    ],
    research: [
      {
        label: "WHO muscle-strengthening guidance",
        href: "https://www.ncbi.nlm.nih.gov/books/NBK566046/",
        note: "Adults are advised to include muscle-strengthening activities at least two days weekly.",
      },
      {
        label: "2022 systematic review",
        href: "https://pubmed.ncbi.nlm.nih.gov/35228201/",
        note: "Muscle-strengthening activity was associated with lower mortality and disease risk.",
      },
    ],
    caveat:
      "Use controlled form and light starting loads. Injuries or medical conditions may need tailored guidance.",
    input: {
      title: "Strength training",
      description: "Complete a short full-body strength session.",
      icon: "activity",
      color: "blue",
      frequency: "daily",
      scheduleDays: [1, 4],
    },
  },
  {
    id: "consistent-sleep",
    title: "Consistent sleep",
    category: "recovery",
    target: "7+ hours on a steady schedule",
    summary:
      "Regular sleep supports mood, attention, recovery, and daily energy.",
    whyItHelps: [
      "A steady bedtime and wake time reduces friction around sleep.",
      "Enough sleep is linked with better mental and cardiometabolic health.",
    ],
    research: [
      {
        label: "ODPHP sleep guidance",
        href: "https://odphp.health.gov/myhealthfinder/healthy-living/mental-health-and-relationships/get-enough-sleep",
        note: "Most adults need at least seven hours of good-quality sleep.",
      },
      {
        label: "BMC Medicine cohort study",
        href: "https://link.springer.com/article/10.1186/s12916-023-02732-x",
        note: "Poor sleep profiles were linked with fewer cardiovascular-disease-free years.",
      },
    ],
    caveat:
      "Persistent insomnia, loud snoring, breathing pauses, or daytime sleepiness should be checked.",
    input: {
      title: "Consistent sleep",
      description: "Sleep 7+ hours and keep bedtime or wake time steady.",
      icon: "heart",
      color: "violet",
      frequency: "daily",
      scheduleDays: null,
    },
  },
  {
    id: "mindful-minutes",
    title: "Mindful minutes",
    category: "mind",
    target: "5-10 min daily",
    summary:
      "Short mindfulness practice can help you notice stress and respond with more intention.",
    whyItHelps: [
      "The goal is not to clear the mind, but to practice attention.",
      "Brief daily sessions are easier to maintain than occasional long sessions.",
    ],
    research: [
      {
        label: "Digital mindfulness RCT",
        href: "https://researchportal.bath.ac.uk/en/publications/mindfulness-improves-psychological-health-and-supports-health-beh/",
        note: "A 30-day mindfulness intervention improved wellbeing and stress-related outcomes.",
      },
      {
        label: "JAMA Psychiatry anxiety trial",
        href: "https://jamanetwork.com/journals/jamapsychiatry/article-abstract/2798510",
        note: "Mindfulness-based stress reduction was comparable to escitalopram in one anxiety-disorder trial.",
      },
    ],
    caveat:
      "Stop if silence or body focus increases distress, panic, trauma symptoms, or rumination.",
    input: {
      title: "Mindful minutes",
      description: "Practice mindfulness for 5-10 minutes.",
      icon: "circle",
      color: "teal",
      frequency: "daily",
      scheduleDays: null,
    },
  },
  {
    id: "gratitude-journal",
    title: "Gratitude journal",
    category: "mind",
    target: "Write 1-3 specific things",
    summary:
      "Gratitude journaling trains attention toward concrete moments, relationships, and small wins.",
    whyItHelps: [
      "Specific entries work better than vague positive thinking.",
      "It is a light wellbeing practice, not a replacement for care when someone is struggling.",
    ],
    research: [
      {
        label: "2023 gratitude meta-analysis",
        href: "https://link.springer.com/article/10.1007/s41042-023-00086-6",
        note: "Expressed gratitude interventions showed small but significant wellbeing gains.",
      },
      {
        label: "Counting blessings RCT",
        href: "https://greatergood.berkeley.edu/pdfs/GratitudePDFs/6Emmons-BlessingsBurdens.pdf",
        note: "Classic randomized work found improved subjective wellbeing compared with comparison lists.",
      },
    ],
    caveat:
      "Do not use this to deny difficult emotions. It should feel honest, not forced.",
    input: {
      title: "Gratitude journal",
      description: "Write 1-3 specific things you appreciated today.",
      icon: "heart",
      color: "rose",
      frequency: "daily",
      scheduleDays: null,
    },
  },
  {
    id: "time-outdoors",
    title: "Time outdoors",
    category: "mind",
    target: "20 min today or 120 min weekly",
    summary:
      "Outdoor time can support mood, stress recovery, and a sense of reset.",
    whyItHelps: [
      "It pairs naturally with walking, breaks, or quiet reflection.",
      "A weekly target keeps the habit flexible during busy days.",
    ],
    research: [
      {
        label: "Scientific Reports nature study",
        href: "https://www.nature.com/articles/s41598-019-44097-3",
        note: "At least 120 minutes weekly in nature was associated with better health and wellbeing.",
      },
      {
        label: "Nature-based activity review",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8498096/",
        note: "Outdoor nature-based activities were associated with mental health benefits.",
      },
    ],
    caveat:
      "Consider weather, sun exposure, air quality, mobility, and personal safety.",
    input: {
      title: "Time outdoors",
      description:
        "Spend 20 minutes outside or add to your weekly outdoor time.",
      icon: "circle",
      color: "amber",
      frequency: "daily",
      scheduleDays: null,
    },
  },
  {
    id: "phone-away-bedtime",
    title: "Phone away at bedtime",
    category: "recovery",
    target: "No phone in bed",
    summary:
      "Keeping the phone away from bed reduces stimulation, notifications, light exposure, and time drift.",
    whyItHelps: [
      "It creates a clear boundary around sleep.",
      "The habit is simple to track: the phone was away, or it was not.",
    ],
    research: [
      {
        label: "2024 sleep and media review",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11077410/",
        note: "Electronic media use was associated with worse sleep quality and more sleep problems.",
      },
      {
        label: "Sleep Foundation summary",
        href: "https://www.sleepfoundation.org/bedroom-environment/technology-in-the-bedroom",
        note: "Technology can affect sleep through light, alertness, and interruptions.",
      },
    ],
    caveat:
      "Some people need phones for alarms, safety, accessibility, or calming audio. Adapt the rule.",
    input: {
      title: "Phone away at bedtime",
      description: "Keep your phone out of bed for the night.",
      icon: "target",
      color: "blue",
      frequency: "daily",
      scheduleDays: null,
    },
  },
  {
    id: "fruit-or-vegetable",
    title: "Fruit or vegetable",
    category: "nutrition",
    target: "Add 1 serving",
    summary:
      "This is a concrete, positive nutrition habit that adds fiber, micronutrients, and food volume.",
    whyItHelps: [
      "Adding one serving is less brittle than trying to overhaul a diet.",
      "Higher fruit and vegetable intake is consistently linked with better long-term health.",
    ],
    research: [
      {
        label: "CDC fruits and vegetables",
        href: "https://www.cdc.gov/healthy-weight-growth/healthy-eating/fruits-vegetables.html",
        note: "Fruits and vegetables provide vitamins, minerals, and fiber.",
      },
      {
        label: "Circulation cohort and meta-analysis",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8084888/",
        note: "Benefits increased up to about five servings per day in a large analysis.",
      },
    ],
    caveat:
      "Account for allergies, GI conditions, food access, and medical diets. Whole fruit is usually preferable to juice.",
    input: {
      title: "Fruit or vegetable",
      description: "Eat at least one fruit or vegetable serving.",
      icon: "heart",
      color: "teal",
      frequency: "daily",
      scheduleDays: null,
    },
  },
  {
    id: "read-10-minutes",
    title: "Read for 10 minutes",
    category: "focus",
    target: "10+ min or 5+ pages",
    summary:
      "Reading supports focused attention, reflection, learning, and mental decompression.",
    whyItHelps: [
      "A short target makes reading easier to start on tired days.",
      "Books, articles, and audiobooks can all count if they serve the same goal.",
    ],
    research: [
      {
        label: "Reading-for-pleasure review",
        href: "https://journals.sagepub.com/doi/10.1177/17579139251371961",
        note: "Reading interventions can support relaxation, perspective-taking, and connectedness.",
      },
      {
        label: "Book reading cohort study",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5105607/",
        note: "Book reading was associated with survival in an observational cohort.",
      },
    ],
    caveat:
      "Avoid turning this into mandatory self-improvement. Use audio or short text when energy is low.",
    input: {
      title: "Read for 10 minutes",
      description: "Read for at least 10 minutes or 5 pages.",
      icon: "book",
      color: "violet",
      frequency: "daily",
      scheduleDays: null,
    },
  },
  {
    id: "plan-tomorrow",
    title: "Plan tomorrow",
    category: "focus",
    target: "Write tomorrow's top 3",
    summary:
      "A short evening plan can reduce open loops and make the next morning easier to start.",
    whyItHelps: [
      "The useful version is specific and brief, not a full planning session.",
      "Writing down three items creates a clear stopping point.",
    ],
    research: [
      {
        label: "Bedtime to-do list study",
        href: "https://pubmed.ncbi.nlm.nih.gov/29058942/",
        note: "A specific to-do list before bed helped participants fall asleep faster than writing completed activities.",
      },
      {
        label: "Baylor study summary",
        href: "https://news.web.baylor.edu/news/story/2018/can-writing-your-dos-help-you-doze-baylor-study-suggests-jotting-down-tasks-can",
        note: "The study used overnight polysomnography to measure sleep onset.",
      },
    ],
    caveat:
      "If planning becomes rumination, cap it at five minutes and only three items.",
    input: {
      title: "Plan tomorrow",
      description: "Write tomorrow's top 3 tasks before bed.",
      icon: "target",
      color: "amber",
      frequency: "daily",
      scheduleDays: null,
    },
  },
]
