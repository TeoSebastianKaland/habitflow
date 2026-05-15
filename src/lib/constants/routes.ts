export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  statistics: "/statistics",
  settings: "/settings",
  habitDetails: (habitId: string) => `/habits/${habitId}`,
} as const
