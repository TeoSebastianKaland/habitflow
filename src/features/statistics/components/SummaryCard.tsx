import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type SummaryCardProps = {
  label: string
  value: string
  detail: string
  className?: string
}

export function SummaryCard({
  className,
  detail,
  label,
  value,
}: SummaryCardProps) {
  return (
    <Card className={cn("p-3.5", className)}>
      <p className="font-mono text-[11px] uppercase tracking-label text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 font-display text-3xl font-semibold leading-none tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
        {detail}
      </p>
    </Card>
  )
}
