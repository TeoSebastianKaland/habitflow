export function HabitListSkeleton() {
  return (
    <div className="overflow-hidden rounded-list bg-surface shadow-list">
      <div className="divide-y divide-foreground/[0.07]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3.5 px-4 py-3.5">
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-quiet" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/5 animate-pulse rounded bg-quiet" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-quiet" />
            </div>
            <div className="h-4 w-8 animate-pulse rounded bg-quiet" />
          </div>
        ))}
      </div>
    </div>
  )
}
