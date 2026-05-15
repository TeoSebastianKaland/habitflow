import { cn } from "@/lib/utils"

type AuthMessageProps = {
  children: string
  tone?: "error" | "success" | "info"
}

const toneClassName = {
  error: "border-destructive/30 bg-destructive/10 text-destructive",
  success: "border-primary/30 bg-primary/10 text-primary",
  info: "border-border bg-muted text-muted-foreground",
}

export function AuthMessage({ children, tone = "info" }: AuthMessageProps) {
  return (
    <p
      className={cn(
        "rounded-md border px-3 py-2 text-sm",
        toneClassName[tone],
      )}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  )
}
