export {
  AIHabitBuilder,
  AIHabitBuilder as AiHabitBuilder,
  type AIHabitSuggestion,
} from "@/features/recommendations/components/AiHabitBuilder"
export { HabitRecommendationCard } from "@/features/recommendations/components/HabitRecommendationCard"
export {
  aiHabitQuestions,
  buildAiHabitSuggestions,
  createEmptyAiHabitAnswers,
  hasEnoughAiHabitContext,
  type AiHabitAnswers,
  type AiHabitQuestion,
  type AiHabitQuestionId,
  type AiHabitSuggestion,
} from "@/features/recommendations/aiHabitPlanner"
export {
  createRecommendationPlan,
  scoreHabitRecommendations,
  type RecommendationEngineOptions,
  type RecommendationExperience,
  type RecommendationGoal,
  type RecommendationPlan,
  type RecommendationProfile,
  type RecommendationTimeBudget,
  type RoutineRecommendation,
  type ScoredHabitRecommendation,
} from "@/features/recommendations/engine"
export {
  categoryLabels,
  recommendedHabits,
  type HabitRecommendation,
  type HabitRecommendationCategory,
} from "@/features/recommendations/recommendedHabits"
