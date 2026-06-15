import { Card } from "@/components/ui/card"

export function HabitSkeleton() {
  return (
    <Card className="flex items-center gap-3 p-3.5">
      <div className="h-10 w-10 animate-pulse rounded-md bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/4 animate-pulse rounded bg-muted" />
      </div>
      <div className="space-y-1.5 text-right">
        <div className="ml-auto h-6 w-8 animate-pulse rounded bg-muted" />
        <div className="ml-auto h-2.5 w-16 animate-pulse rounded bg-muted" />
      </div>
    </Card>
  )
}

export function HabitListSkeleton() {
  return (
    <div className="grid gap-3">
      {[1, 2, 3].map((i) => (
        <HabitSkeleton key={i} />
      ))}
    </div>
  )
}
