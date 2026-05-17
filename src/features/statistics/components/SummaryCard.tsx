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
    <Card className={cn("p-4", className)}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </Card>
  )
}
