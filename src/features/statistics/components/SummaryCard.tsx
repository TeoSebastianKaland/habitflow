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
    <Card className={cn("p-2.5", className)}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
      <p className="mt-0.5 text-[10px] text-muted-foreground leading-normal">{detail}</p>
    </Card>
  )
}
