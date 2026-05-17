export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
  chooseHabits: "/habits/choose",
  newHabit: "/habits/new",
  statistics: "/statistics",
  settings: "/settings",
  habitDetails: (habitId: string) => `/habits/${habitId}`,
} as const
