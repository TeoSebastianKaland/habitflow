import { useNavigate, useLocation } from "react-router-dom"
import { AuthForm, type AuthFormValues } from "@/features/auth/components/AuthForm"
import { AuthShell } from "@/features/auth/components/AuthShell"
import { useAuth } from "@/features/auth"
import { routes } from "@/lib/constants/routes"

export function LoginPage() {
  const { isConfigured, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? routes.dashboard

  async function handleSubmit(values: AuthFormValues) {
    await signIn(values.email, values.password)
    navigate(from, { replace: true })
  }

  return (
    <AuthShell
      title="Sign in"
      description="Open your dashboard and keep today's habits moving."
      footerText="New to HabitFlow?"
      footerLinkText="Create an account"
      footerLinkTo={routes.register}
    >
      <AuthForm
        submitLabel="Sign in"
        isConfigured={isConfigured}
        onSubmit={handleSubmit}
      />
    </AuthShell>
  )
}
