import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { AuthMessage } from "@/components/ui/auth-message"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const authSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
})

export type AuthFormValues = z.infer<typeof authSchema>

type AuthFormProps = {
  submitLabel: string
  isConfigured: boolean
  successMessage?: string
  onSubmit: (values: AuthFormValues) => Promise<void>
}

export function AuthForm({
  submitLabel,
  isConfigured,
  successMessage,
  onSubmit,
}: AuthFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function handleValidSubmit(values: AuthFormValues) {
    setFormError(null)
    setFormSuccess(null)

    try {
      await onSubmit(values)
      if (successMessage) {
        setFormSuccess(successMessage)
      }
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Authentication failed. Try again.",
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
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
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

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          disabled={isSubmitting}
          placeholder="Minimum 6 characters"
          {...register("password")}
        />
        {errors.password ? (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        ) : null}
      </div>

      <Button
        className="w-full"
        type="submit"
        disabled={!isConfigured || isSubmitting}
      >
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {submitLabel}
      </Button>
    </form>
  )
}
