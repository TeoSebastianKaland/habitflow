import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { AuthMessage } from "@/components/ui/auth-message"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const passwordResetRequestSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
})

type PasswordResetRequestValues = z.infer<typeof passwordResetRequestSchema>

type PasswordResetRequestFormProps = {
  isConfigured: boolean
  defaultEmail?: string
  onSubmit: (email: string) => Promise<void>
}

export function PasswordResetRequestForm({
  isConfigured,
  defaultEmail = "",
  onSubmit,
}: PasswordResetRequestFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<PasswordResetRequestValues>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: {
      email: defaultEmail,
    },
  })

  async function handleValidSubmit(values: PasswordResetRequestValues) {
    setFormError(null)
    setFormSuccess(null)

    try {
      await onSubmit(values.email)
      setFormSuccess("Password reset link sent. Check your email.")
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to send password reset email. Try again.",
      )
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(handleValidSubmit)}>
      {!isConfigured ? (
        <AuthMessage>
          Supabase is not configured. Add VITE_SUPABASE_URL and
          VITE_SUPABASE_ANON_KEY to your environment.
        </AuthMessage>
      ) : null}

      {formError ? <AuthMessage tone="error">{formError}</AuthMessage> : null}
      {formSuccess ? (
        <AuthMessage tone="success">{formSuccess}</AuthMessage>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="reset-email">Email</Label>
        <Input
          id="reset-email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          disabled={isSubmitting}
          placeholder="you@example.com"
          {...register("email")}
        />
        {errors.email ? (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        ) : null}
      </div>

      <Button
        className="w-full"
        type="submit"
        disabled={!isConfigured || isSubmitting}
      >
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Send reset link
      </Button>
    </form>
  )
}
