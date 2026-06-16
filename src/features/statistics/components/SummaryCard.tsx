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
    <Card className={cn("rounded-stat border-0 p-4 shadow-stat", className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.4px] text-foreground/50">
        {label}
      </p>
      <p className="mt-1.5 text-[25px] font-bold leading-none tabular-nums tracking-[-0.8px]">
        {value}
      </p>
      <p className="mt-1.5 text-[12px] text-foreground/50">{detail}</p>
    </Card>
  )
}
