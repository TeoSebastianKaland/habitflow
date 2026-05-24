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
        label: "CDC adult activity guidelines",
        href: "https://www.cdc.gov/physical-activity-basics/guidelines/adults.html",
        note: "Adults are advised to get regular moderate aerobic activity.",
      },
      {
        label: "WHO physical activity fact sheet",
        href: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
        note: "Walking contributes to recommended weekly physical activity.",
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
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "drink-water",
    title: "Drink water",
    category: "nutrition",
    target: "1 glass in the morning",
    summary:
      "Starting with water is a low-friction hydration habit, especially when it replaces sugary drinks.",
    whyItHelps: [
      "Water supports normal body function and daily hydration.",
      "Choosing water instead of sweet drinks can reduce added sugar intake.",
    ],
    research: [
      {
        label: "CDC water and healthier drinks",
        href: "https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html",
        note: "Plain water is recommended as a healthier drink choice.",
      },
      {
        label: "American Heart Association added sugars",
        href: "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sugar/added-sugars",
        note: "Sugary drinks are a major source of added sugars.",
      },
    ],
    caveat:
      "Fluid needs vary. Follow medical guidance if you have kidney, heart, or fluid-restriction advice.",
    input: {
      title: "Drink water",
      description: "Drink a glass of water, ideally early in the day.",
      icon: "heart",
      color: "blue",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "consistent-sleep",
    title: "Consistent sleep",
    category: "recovery",
    target: "7+ hours nightly",
    summary:
      "Regular sleep supports mood, attention, recovery, and daily energy.",
    whyItHelps: [
      "Most adults need at least seven hours of good-quality sleep.",
      "A steady sleep routine reduces friction around bedtime and waking.",
    ],
    research: [
      {
        label: "AASM and SRS sleep consensus",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/",
        note: "Adults should sleep seven or more hours per night regularly.",
      },
      {
        label: "ODPHP sleep guidance",
        href: "https://odphp.health.gov/myhealthfinder/healthy-living/mental-health-and-relationships/get-enough-sleep",
        note: "Good sleep is tied to mental and physical health.",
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
      routineType: null,
      routineItems: [],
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
      routineType: null,
      routineItems: [],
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
        label: "CDC adult activity guidelines",
        href: "https://www.cdc.gov/physical-activity-basics/guidelines/adults.html",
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
      routineType: null,
      routineItems: [],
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
        label: "NCCIH mindfulness overview",
        href: "https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety",
        note: "Mindfulness may help stress, anxiety, depression, and sleep in some contexts.",
      },
      {
        label: "JAMA Internal Medicine review",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4142584/",
        note: "Meditation programs showed moderate evidence for anxiety, depression, and pain.",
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
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "screen-free-wind-down",
    title: "Screen-free wind down",
    category: "recovery",
    target: "30 min before bed",
    summary:
      "A screen-free buffer before bed reduces stimulation, notifications, and bedtime drift.",
    whyItHelps: [
      "A clear cutoff makes the transition to sleep easier to repeat.",
      "It can reduce late scrolling, light exposure, and notification interruptions.",
    ],
    research: [
      {
        label: "CDC sleep basics",
        href: "https://www.cdc.gov/sleep/about/index.html",
        note: "CDC sleep guidance includes removing electronic devices from the bedroom.",
      },
      {
        label: "Electronic media and sleep review",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11077410/",
        note: "Electronic media use is associated with worse sleep quality and more sleep problems.",
      },
    ],
    caveat:
      "Some people need phones for alarms, safety, accessibility, or calming audio. Adapt the rule.",
    input: {
      title: "Screen-free wind down",
      description: "Avoid screens for the last 30 minutes before bed.",
      icon: "target",
      color: "blue",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "single-task-focus",
    title: "Single-task focus",
    category: "focus",
    target: "1 focused task",
    summary:
      "Choose one task, silence avoidable distractions, and work only on that task.",
    whyItHelps: [
      "Task switching creates cognitive costs that can slow work and increase errors.",
      "A single clear target makes starting easier and finishing more likely.",
    ],
    research: [
      {
        label: "APA multitasking research",
        href: "https://www.apa.org/research/action/multitask",
        note: "Switching between tasks can carry measurable time and attention costs.",
      },
      {
        label: "Stanford media multitasking study",
        href: "https://news.stanford.edu/stories/2009/08/multitask-research-study-082409",
        note: "Heavy media multitaskers showed poorer performance on attention tasks.",
      },
    ],
    caveat:
      "Use short blocks if your work requires interruptions, caregiving, or reactive responsibilities.",
    input: {
      title: "Single-task focus",
      description: "Pick one task and work on it without switching.",
      icon: "target",
      color: "amber",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "cardio-workout",
    title: "Cardio workout",
    category: "movement",
    target: "20-30 min",
    summary:
      "A dedicated cardio session helps build heart and lung fitness beyond casual movement.",
    whyItHelps: [
      "It helps contribute to the weekly aerobic activity target.",
      "Cycling, jogging, swimming, classes, or brisk intervals can all count.",
    ],
    research: [
      {
        label: "WHO physical activity fact sheet",
        href: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
        note: "Adults benefit from regular moderate or vigorous aerobic activity.",
      },
      {
        label: "AHA activity recommendations",
        href: "https://www.heart.org/en/healthy-living/fitness/fitness-basics/aha-recs-for-physical-activity-in-adults",
        note: "The AHA recommends regular aerobic activity for adults.",
      },
    ],
    caveat:
      "Build intensity gradually. Medical conditions, chest pain, or unusual breathlessness need professional advice.",
    input: {
      title: "Cardio workout",
      description: "Do a 20-30 minute cardio session.",
      icon: "activity",
      color: "rose",
      frequency: "daily",
      scheduleDays: [2, 5],
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "caffeine-cutoff",
    title: "Caffeine cutoff",
    category: "recovery",
    target: "After lunch",
    summary:
      "Setting a caffeine cutoff protects sleep pressure and makes bedtime easier.",
    whyItHelps: [
      "Caffeine can delay sleep and reduce sleep quality, especially later in the day.",
      "A cutoff is simple to track and easy to personalize.",
    ],
    research: [
      {
        label: "CDC sleep basics",
        href: "https://www.cdc.gov/sleep/about/index.html",
        note: "CDC sleep tips include avoiding large meals, caffeine, and alcohol before bedtime.",
      },
      {
        label: "Harvard Nutrition Source sleep",
        href: "https://nutritionsource.hsph.harvard.edu/sleep/",
        note: "Caffeine can interfere with sleep when consumed too late.",
      },
    ],
    caveat:
      "Caffeine sensitivity varies. Headaches can happen if you cut back abruptly.",
    input: {
      title: "Caffeine cutoff",
      description: "Avoid caffeine after your chosen cutoff time.",
      icon: "circle",
      color: "violet",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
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
        label: "Gratitude meta-analysis",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10393216/",
        note: "Gratitude interventions showed modest improvements in mental health outcomes.",
      },
      {
        label: "2023 gratitude review",
        href: "https://link.springer.com/article/10.1007/s41042-023-00086-6",
        note: "Expressed gratitude interventions showed small but significant wellbeing gains.",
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
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "stretch-mobility",
    title: "Stretch or mobility",
    category: "movement",
    target: "5-10 min",
    summary:
      "A short mobility routine can keep joints moving and make recovery days feel active.",
    whyItHelps: [
      "Flexibility work can support range of motion and body awareness.",
      "It is a low-barrier habit for busy days or after long sitting.",
    ],
    research: [
      {
        label: "AHA flexibility guidance",
        href: "https://www.heart.org/en/healthy-living/fitness/fitness-basics/flexibility-exercise-stretching",
        note: "Flexibility exercise helps maintain range of motion.",
      },
      {
        label: "NCCIH yoga overview",
        href: "https://www.nccih.nih.gov/health/yoga-effectiveness-and-safety",
        note: "Yoga may support stress management, sleep, and healthy behavior patterns.",
      },
    ],
    caveat:
      "Avoid forcing range of motion. Pain, numbness, or injury needs a gentler plan.",
    input: {
      title: "Stretch or mobility",
      description: "Do 5-10 minutes of stretching or mobility work.",
      icon: "activity",
      color: "violet",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "break-up-sitting",
    title: "Break up sitting",
    category: "movement",
    target: "Move each hour",
    summary:
      "Brief standing or walking breaks reduce uninterrupted sedentary time during long workdays.",
    whyItHelps: [
      "Guidelines recommend sitting less and replacing sedentary time with movement.",
      "Even light movement can make a desk day feel less draining.",
    ],
    research: [
      {
        label: "WHO physical activity fact sheet",
        href: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
        note: "WHO recommends reducing sedentary time and replacing it with physical activity.",
      },
      {
        label: "HHS physical activity guidelines",
        href: "https://health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines",
        note: "Moving more and sitting less has health benefits.",
      },
    ],
    caveat:
      "Adapt break timing around deep work, meetings, pain, mobility, and accessibility needs.",
    input: {
      title: "Break up sitting",
      description:
        "Stand, stretch, or walk briefly during long sitting blocks.",
      icon: "activity",
      color: "teal",
      frequency: "daily",
      scheduleDays: [1, 2, 3, 4, 5],
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "social-check-in",
    title: "Social check-in",
    category: "mind",
    target: "Message or call someone",
    summary:
      "A small check-in keeps relationships active without turning connection into a big task.",
    whyItHelps: [
      "Social connection is linked with better health and wellbeing.",
      "Brief, specific contact is easier to repeat than vague plans to socialize more.",
    ],
    research: [
      {
        label: "CDC social connection risks",
        href: "https://www.cdc.gov/social-connectedness/risk-factors/index.html",
        note: "Loneliness and social isolation are linked with health risks.",
      },
      {
        label: "U.S. Surgeon General advisory",
        href: "https://www.hhs.gov/sites/default/files/surgeon-general-social-connection-advisory.pdf",
        note: "The advisory frames social connection as important for health.",
      },
    ],
    caveat:
      "Choose safe, supportive contacts. Connection should not mean tolerating harmful relationships.",
    input: {
      title: "Social check-in",
      description: "Send a thoughtful message or call someone you care about.",
      icon: "heart",
      color: "rose",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "protein-with-meal",
    title: "Protein with a meal",
    category: "nutrition",
    target: "1 protein source",
    summary:
      "Adding a healthy protein source can support satiety, recovery, and muscle maintenance.",
    whyItHelps: [
      "Protein supports tissue repair and pairs well with strength or cardio habits.",
      "Beans, lentils, tofu, yogurt, eggs, fish, poultry, nuts, and seeds can all count.",
    ],
    research: [
      {
        label: "Dietary Guidelines for Americans",
        href: "https://www.dietaryguidelines.gov/",
        note: "Healthy dietary patterns include varied protein foods.",
      },
      {
        label: "AHA healthy proteins",
        href: "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/nutrition-basics/meat-poultry-and-fish-picking-healthy-proteins",
        note: "The AHA describes healthier protein choices.",
      },
    ],
    caveat:
      "Protein needs vary by body size, training, kidney disease, and medical diets.",
    input: {
      title: "Protein with a meal",
      description: "Include a healthy protein source with one meal.",
      icon: "heart",
      color: "amber",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "timed-focus-block",
    title: "Timed focus block",
    category: "focus",
    target: "25 min + short break",
    summary:
      "A focused interval creates a clean start and gives your brain a planned stopping point.",
    whyItHelps: [
      "Structured work intervals can reduce avoidance and keep attention bounded.",
      "Short breaks may help fatigue and vigor during demanding work.",
    ],
    research: [
      {
        label: "Micro-break meta-analysis",
        href: "https://pubmed.ncbi.nlm.nih.gov/36044424/",
        note: "Micro-breaks were linked with better vigor and lower fatigue.",
      },
      {
        label: "Pomodoro scoping review",
        href: "https://bmcmededuc.biomedcentral.com/articles/10.1186/s12909-025-08001-0",
        note: "Structured interval methods are commonly studied for focus and learning contexts.",
      },
    ],
    caveat:
      "Use longer or shorter intervals if your work needs flow, collaboration, or accessibility adjustments.",
    input: {
      title: "Timed focus block",
      description: "Complete one focused work block with a short break.",
      icon: "target",
      color: "blue",
      frequency: "daily",
      scheduleDays: [1, 2, 3, 4, 5],
      routineType: null,
      routineItems: [],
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
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "plan-top-three",
    title: "Plan top 3",
    category: "focus",
    target: "3 priorities",
    summary:
      "Writing three priorities creates a simple direction for the day without building a full task system.",
    whyItHelps: [
      "Implementation intentions help connect intentions to concrete actions.",
      "A short list reduces open loops and makes it easier to start.",
    ],
    research: [
      {
        label: "Implementation intentions review",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4500900/",
        note: "If-then planning can improve goal achievement.",
      },
      {
        label: "MCII meta-analysis",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892/",
        note: "Mental contrasting with implementation intentions supported behavior change.",
      },
    ],
    caveat:
      "If planning becomes rumination, cap it at five minutes and only three items.",
    input: {
      title: "Plan top 3",
      description: "Write today's top three priorities.",
      icon: "target",
      color: "amber",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "time-outdoors",
    title: "Time outdoors",
    category: "mind",
    target: "20 min today",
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
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "morning-light",
    title: "Morning light",
    category: "recovery",
    target: "5-15 min",
    summary:
      "Morning light helps anchor the sleep-wake rhythm and can pair naturally with a short walk.",
    whyItHelps: [
      "Light exposure is one of the strongest signals for circadian timing.",
      "Doing it early makes the habit easier to remember and stack with morning routines.",
    ],
    research: [
      {
        label: "Stanford bright light therapy",
        href: "https://stanfordhealthcare.org/medical-conditions/sleep/advanced-sleep-phase-syndrome/treatments/bright-light-therapy.html",
        note: "Bright light is used to shift and support circadian timing.",
      },
      {
        label: "Harvard sleep behavior guidance",
        href: "https://sleep.hms.harvard.edu/education-training/public-education/sleep-and-health-education-64",
        note: "Regular sleep timing and light exposure support healthy sleep habits.",
      },
    ],
    caveat:
      "Protect skin and eyes. Light therapy devices need caution with eye disease or bipolar disorder.",
    input: {
      title: "Morning light",
      description: "Get outdoor light soon after waking.",
      icon: "circle",
      color: "amber",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "spaced-review",
    title: "Spaced review",
    category: "focus",
    target: "5-15 min",
    summary:
      "Reviewing important material over spaced intervals improves long-term memory more than cramming.",
    whyItHelps: [
      "Spacing turns learning into a repeatable habit instead of an occasional sprint.",
      "Short sessions are enough when the review is focused.",
    ],
    research: [
      {
        label: "Cepeda spacing meta-analysis",
        href: "https://www.evullab.org/pdf/CepedaPashlerVulWixtedRohrer-PB-2006.pdf",
        note: "Distributed practice improved verbal recall across many studies.",
      },
      {
        label: "Nature Reviews Psychology",
        href: "https://www.nature.com/articles/s44159-022-00089-1",
        note: "Spacing is a robust strategy for durable learning.",
      },
    ],
    caveat:
      "Keep sessions short and active. Passive rereading can feel productive without much retention.",
    input: {
      title: "Spaced review",
      description: "Review important material for 5-15 minutes.",
      icon: "book",
      color: "blue",
      frequency: "daily",
      scheduleDays: [1, 2, 3, 4, 5],
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "whole-grain-swap",
    title: "Whole-grain swap",
    category: "nutrition",
    target: "1 refined grain swap",
    summary:
      "Swapping one refined grain for a whole-grain option is a simple way to improve diet quality.",
    whyItHelps: [
      "Whole grains add fiber and are emphasized in major dietary guidance.",
      "A swap keeps the meal familiar while improving the default choice.",
    ],
    research: [
      {
        label: "Dietary Guidelines for Americans",
        href: "https://www.dietaryguidelines.gov/",
        note: "Healthy dietary patterns emphasize whole grains.",
      },
      {
        label: "Dietary Guidelines 2020-2025 PDF",
        href: "https://www.dietaryguidelines.gov/sites/default/files/2020-12/Dietary_Guidelines_for_Americans_2020-2025.pdf",
        note: "At least half of grain intake is recommended to be whole grains.",
      },
    ],
    caveat:
      "Choose options that fit allergies, GI tolerance, cultural foods, and medical nutrition advice.",
    input: {
      title: "Whole-grain swap",
      description: "Swap one refined grain for a whole-grain option.",
      icon: "heart",
      color: "teal",
      frequency: "daily",
      scheduleDays: null,
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "active-recall",
    title: "Active recall",
    category: "focus",
    target: "Quiz yourself",
    summary:
      "Closing the notes and answering from memory makes study sessions more effective.",
    whyItHelps: [
      "Retrieval practice strengthens memory more than passive rereading.",
      "It gives fast feedback about what you actually know.",
    ],
    research: [
      {
        label: "Roediger and Karpicke review",
        href: "https://pubmed.ncbi.nlm.nih.gov/26151629/",
        note: "Retrieval practice is a reliable way to improve long-term learning.",
      },
      {
        label: "Retrieval practice review",
        href: "https://link.springer.com/article/10.1007/s10648-021-09595-9",
        note: "Research supports testing as a learning strategy across contexts.",
      },
    ],
    caveat:
      "Use low-stakes questions. The goal is learning signal, not self-judgment.",
    input: {
      title: "Active recall",
      description: "Quiz yourself from memory during a study session.",
      icon: "book",
      color: "violet",
      frequency: "daily",
      scheduleDays: [1, 2, 3, 4, 5],
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "balance-practice",
    title: "Balance practice",
    category: "movement",
    target: "2-3x per week",
    summary:
      "Simple balance drills support stability, coordination, and long-term functional fitness.",
    whyItHelps: [
      "Balance work is especially useful for fall prevention and everyday movement confidence.",
      "Short drills fit well after walking, stretching, or strength sessions.",
    ],
    research: [
      {
        label: "CDC older adult guidelines",
        href: "https://www.cdc.gov/physical-activity-basics/guidelines/older-adults.html",
        note: "Older adults benefit from activities that improve balance.",
      },
      {
        label: "AHA activity recommendations",
        href: "https://www.heart.org/en/healthy-living/fitness/fitness-basics/aha-recs-for-physical-activity-in-adults",
        note: "Balance and flexibility are useful parts of an activity routine.",
      },
    ],
    caveat:
      "Practice near support if needed. Dizziness, falls, or neurological symptoms need medical guidance.",
    input: {
      title: "Balance practice",
      description: "Practice balance drills such as single-leg stands.",
      icon: "activity",
      color: "blue",
      frequency: "daily",
      scheduleDays: [1, 3, 5],
      routineType: null,
      routineItems: [],
    },
  },
  {
    id: "help-someone",
    title: "Help someone",
    category: "mind",
    target: "1 small helpful act",
    summary:
      "Small prosocial acts can strengthen connection and give the day a clear outward-facing win.",
    whyItHelps: [
      "Helping behavior and volunteering are linked with wellbeing and social connection.",
      "Keeping the act small makes it easier to repeat without overcommitting.",
    ],
    research: [
      {
        label: "Volunteering and health review",
        href: "https://bmcpublichealth.biomedcentral.com/articles/10.1186/1471-2458-13-773",
        note: "Volunteering was associated with several wellbeing outcomes in a systematic review.",
      },
      {
        label: "NIA social engagement",
        href: "https://www.nia.nih.gov/health/brain-health/cognitive-health-and-older-adults",
        note: "Social and cognitive engagement are part of healthy aging guidance.",
      },
    ],
    caveat:
      "Keep boundaries. Helping should not replace rest or become pressure to solve everything.",
    input: {
      title: "Help someone",
      description: "Do one small helpful act for another person.",
      icon: "heart",
      color: "rose",
      frequency: "daily",
      scheduleDays: [1, 3, 5],
      routineType: null,
      routineItems: [],
    },
  },
]
