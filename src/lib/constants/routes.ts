export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
  newHabit: "/habits/new",
  statistics: "/statistics",
  settings: "/settings",
  habitDetails: (habitId: string) => `/habits/${habitId}`,
} as const
