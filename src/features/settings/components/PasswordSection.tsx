import { ChevronDown, Loader2, Mail } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { PasswordUpdateForm } from "@/features/auth/components/PasswordUpdateForm"
import { cn } from "@/lib/utils"

type PasswordSectionProps = {
  email: string | undefined
  resetPassword: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
}

/**
 * Collapsed by default so the form doesn't dominate the page — the row expands
 * in place to reveal the full change flow, with an email reset-link fallback.
 */
export function PasswordSection({
  email,
  resetPassword,
  updatePassword,
}: PasswordSectionProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSendingReset, setIsSendingReset] = useState(false)

  async function handleSendResetEmail() {
    if (!email) {
      toast.error("No account email is available for password reset.")
      return
    }

    setIsSendingReset(true)

    try {
      await resetPassword(email)
      toast.success("Password reset link sent. Check your email.")
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to send password reset email.",
      )
    } finally {
      setIsSendingReset(false)
    }
  }

  return (
    <section className="rounded-stat bg-surface p-5 shadow-stat">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="password-panel"
        className="flex w-full items-center justify-between gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="space-y-1">
          <span className="block text-[17px] font-bold tracking-[-0.3px]">
            Password
          </span>
          <span className="block text-[13px] text-foreground/50">
            {isOpen
              ? "Set a new password for your account."
              : "Change your password"}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 text-foreground/40 transition-transform",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div id="password-panel">
          <div className="mt-4">
            <PasswordUpdateForm onSubmit={updatePassword} />
          </div>

          <div className="mt-5 border-t border-foreground/[0.07] pt-4">
            <p className="text-[13px] text-foreground/50">
              Prefer to do it by email? We can send a secure reset link to{" "}
              {email ?? "your account email"}.
            </p>

            <Button
              type="button"
              variant="secondary"
              onClick={handleSendResetEmail}
              disabled={isSendingReset}
              className="mt-3"
            >
              {isSendingReset ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
              Send reset link
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
