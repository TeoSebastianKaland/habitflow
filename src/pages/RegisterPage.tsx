import { useNavigate } from "react-router-dom"
import { AuthForm, type AuthFormValues } from "@/features/auth/components/AuthForm"
import { AuthShell } from "@/features/auth/components/AuthShell"
import { useAuth } from "@/features/auth"
import { routes } from "@/lib/constants/routes"

export function RegisterPage() {
  const { isConfigured, signUp } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(values: AuthFormValues) {
    const nextSession = await signUp(values.email, values.password)

    if (nextSession) {
      navigate(routes.dashboard, { replace: true })
    }
  }

  return (
    <AuthShell
      title="Create account"
      description="Start tracking habits with a lightweight daily flow."
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerLinkTo={routes.login}
    >
      <AuthForm
        submitLabel="Create account"
        isConfigured={isConfigured}
        successMessage="Account created. Check your email if confirmation is enabled."
        onSubmit={handleSubmit}
      />
    </AuthShell>
  )
}
