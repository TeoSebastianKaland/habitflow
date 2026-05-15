import { Card } from "@/components/ui/card"

export function StatisticsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Statistics</h1>
      <Card className="mt-6 p-6">
        <p className="text-sm text-muted-foreground">
          Weekly and monthly habit insights will render here.
        </p>
      </Card>
    </main>
  )
}
