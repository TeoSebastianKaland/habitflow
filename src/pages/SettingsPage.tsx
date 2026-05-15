import { Card } from "@/components/ui/card"

export function SettingsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Settings</h1>
      <Card className="mt-6 p-6">
        <p className="text-sm text-muted-foreground">
          Profile, theme, and account settings will render here.
        </p>
      </Card>
    </main>
  )
}
