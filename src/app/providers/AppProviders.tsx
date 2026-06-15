import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { type ReactNode, useState } from "react"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/app/providers/ThemeProvider"
import { SupabaseErrorBoundary } from "@/components/ui/supabase-error-boundary"
import { AuthProvider } from "@/features/auth"

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  )

  return (
    <ThemeProvider>
      <SupabaseErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            {children}
            <Toaster position="bottom-right" richColors />
          </AuthProvider>
        </QueryClientProvider>
      </SupabaseErrorBoundary>
    </ThemeProvider>
  )
}
