import { useNavigate } from "react-router-dom"
import { AuthShell } from "@/features/auth/components/AuthShell"
import { PasswordResetRequestForm } from "@/features/auth/components/PasswordResetRequestForm"
import { PasswordUpdateForm } from "@/features/auth/components/PasswordUpdateForm"
import { useAuth } from "@/features/auth"
import { routes } from "@/lib/constants/routes"

export function ResetPasswordPage() {
  const { isConfigured, resetPassword, session, updatePassword, user } =
    useAuth()
  const navigate = useNavigate()
  const hasResetSession = Boolean(session)

  async function handlePasswordUpdated() {
    window.setTimeout(() => {
      navigate(routes.dashboard, { replace: true })
    }, 800)
  }

  return (
    <AuthShell
      title={hasResetSession ? "Set new password" : "Reset password"}
      description={
        hasResetSession
          ? "Choose a new password to finish securing your account."
          : "Enter your account email and we'll send a secure reset link."
      }
      footerText={hasResetSession ? "Ready to continue?" : "Remember it?"}
      footerLinkText={hasResetSession ? "Go to dashboard" : "Sign in"}
      footerLinkTo={hasResetSession ? routes.dashboard : routes.login}
    >
      {hasResetSession ? (
        <PasswordUpdateForm
          onSubmit={updatePassword}
          onSuccess={handlePasswordUpdated}
        />
      ) : (
        <PasswordResetRequestForm
          isConfigured={isConfigured}
          defaultEmail={user?.email}
          onSubmit={resetPassword}
        />
      )}
    </AuthShell>
  )
}
