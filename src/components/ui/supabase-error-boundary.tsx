import { Component, type ErrorInfo, type ReactNode } from "react"
import { AlertTriangle, RefreshCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getSupabaseStatus } from "@/lib/api/supabase"

type Props = {
  children: ReactNode
}

type State = {
  hasError: boolean
  error: Error | null
}

export class SupabaseErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Supabase Error Boundary caught an error:", error, errorInfo)
  }

  // Config gate: env vars are read at startup, so re-checking them needs a
  // reload.
  private handleReload = () => {
    window.location.reload()
  }

  // Generic render error: just clear the boundary and re-render. Most page
  // errors are now caught by the per-route boundary, so this is a last resort
  // that recovers transient failures without nuking the whole session.
  private handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  public render() {
    const status = getSupabaseStatus()

    if (!status.isConfigured) {
      return (
        <div className="flex min-h-screen items-center justify-center p-4">
          <Card className="max-w-md p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mb-2 text-xl font-bold">Configuration Missing</h1>
            <p className="mb-6 text-sm text-muted-foreground">
              Supabase environment variables are missing. Please check your{" "}
              <code className="rounded bg-muted px-1">.env</code> file.
            </p>
            <div className="mb-6 space-y-2 text-left text-xs">
              <div className="flex items-center justify-between border-b pb-1">
                <span>VITE_SUPABASE_URL</span>
                <span
                  className={
                    status.hasUrl
                      ? "text-primary"
                      : "text-destructive font-bold"
                  }
                >
                  {status.hasUrl ? "Found" : "Missing"}
                </span>
              </div>
              <div className="flex items-center justify-between border-b pb-1">
                <span>VITE_SUPABASE_ANON_KEY</span>
                <span
                  className={
                    status.hasAnonKey
                      ? "text-primary"
                      : "text-destructive font-bold"
                  }
                >
                  {status.hasAnonKey ? "Found" : "Missing"}
                </span>
              </div>
            </div>
            <Button onClick={this.handleReload} className="w-full">
              <RefreshCcw className="mr-2 h-4 w-4" />
              Check again
            </Button>
          </Card>
        </div>
      )
    }

    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center p-4">
          <Card className="max-w-md p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mb-2 text-xl font-bold">Something went wrong</h1>
            <p className="mb-6 text-sm text-muted-foreground">
              We encountered an unexpected error while connecting to the
              backend.
            </p>
            <Button onClick={this.handleReset} className="w-full">
              <RefreshCcw className="mr-2 h-4 w-4" />
              Try again
            </Button>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}
