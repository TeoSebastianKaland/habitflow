import { Card } from "@/components/ui/card"
import type { CompletionSummary } from "@/features/statistics/calculations"

type CompletionSummaryListProps = {
  summaries: CompletionSummary[]
}

export function CompletionSummaryList({
  summaries,
}: CompletionSummaryListProps) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {summaries.map((summary) => (
        <Card key={summary.label} className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">{summary.label}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {summary.completed} of {summary.expected} planned completions
              </p>
            </div>
            <p className="text-3xl font-semibold">{summary.percentage}%</p>
          </div>
          <progress
            className="mt-5 h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
            value={summary.percentage}
            max={100}
            aria-label={`${summary.label} completion progress`}
          />
        </Card>
      ))}
    </div>
  )
}
