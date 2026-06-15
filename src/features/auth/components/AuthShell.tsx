import { type ReactNode } from "react"
import { Link } from "react-router-dom"
import { Card } from "@/components/ui/card"
import { routes } from "@/lib/constants/routes"

type AuthShellProps = {
  title: string
  description: string
  footerText: string
  footerLinkText: string
  footerLinkTo: string
  children: ReactNode
}

export function AuthShell({
  title,
  description,
  footerText,
  footerLinkText,
  footerLinkTo,
  children,
}: AuthShellProps) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <Link
          to={routes.home}
          className="block text-center font-display text-lg font-semibold uppercase tracking-wide"
        >
          HabitFlow
        </Link>
        <Card className="p-5 sm:p-6">
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              {title}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </div>
          <div className="mt-6">{children}</div>
        </Card>
        <p className="text-center text-sm text-muted-foreground">
          {footerText}{" "}
          <Link className="font-medium text-primary" to={footerLinkTo}>
            {footerLinkText}
          </Link>
        </p>
      </div>
    </main>
  )
}
