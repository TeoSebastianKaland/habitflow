import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MotionConfig } from "framer-motion"
import { type ReactNode, useState } from "react"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/app/providers/ThemeProvider"
import { CelebrationProvider } from "@/components/ui/celebration"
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
      {/* reducedMotion="user" disables transform/layout animation when the OS
          asks, while keeping opacity/colour confirmations — our reduced
          variant for every non-essential animation. */}
      <MotionConfig reducedMotion="user">
        <SupabaseErrorBoundary>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <CelebrationProvider>
                {children}
                {/* On mobile sonner drops toasts full-width at the bottom,
                    where they'd cover the fixed tab bar and block nav taps.
                    Lift them clear of it (bar ≈ safe-area + 4.25rem tall).
                    mobileOffset only applies ≤600px, so desktop is unchanged. */}
                <Toaster
                  position="bottom-right"
                  richColors
                  mobileOffset={{
                    bottom: "calc(env(safe-area-inset-bottom) + 4.75rem)",
                    left: "1rem",
                    right: "1rem",
                  }}
                />
              </CelebrationProvider>
            </AuthProvider>
          </QueryClientProvider>
        </SupabaseErrorBoundary>
      </MotionConfig>
    </ThemeProvider>
  )
}
