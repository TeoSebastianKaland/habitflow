import {
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react"
import type { Session } from "@supabase/supabase-js"
import {
  AuthContext,
  type AuthContextValue,
} from "@/features/auth/auth-context"
import { isSupabaseConfigured, supabase } from "@/lib/api/supabase"

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false)
      return
    }

    let isMounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return

      setSession(data.session)
      setIsLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setIsLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      isLoading,
      isConfigured: isSupabaseConfigured,
      signIn: async (email, password) => {
        if (!supabase) {
          throw new Error("Supabase environment variables are missing.")
        }

        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        return data.session
      },
      signUp: async (email, password) => {
        if (!supabase) {
          throw new Error("Supabase environment variables are missing.")
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        })

        if (error) throw error

        return data.session
      },
      resetPassword: async (email) => {
        if (!supabase) {
          throw new Error("Supabase environment variables are missing.")
        }

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })

        if (error) throw error
      },
      updatePassword: async (password) => {
        if (!supabase) {
          throw new Error("Supabase environment variables are missing.")
        }

        const { error } = await supabase.auth.updateUser({ password })

        if (error) throw error
      },
      signOut: async () => {
        if (!supabase) return

        const { error } = await supabase.auth.signOut()

        if (error) throw error
      },
    }),
    [isLoading, session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
