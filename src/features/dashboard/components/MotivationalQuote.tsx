import { useState } from "react"
import { Sparkles } from "lucide-react"
import { Card } from "@/components/ui/card"

const MOTIVATIONAL_QUOTES = [
  "Small steps become strong routines.",
  "Win today, then let tomorrow build on it.",
  "Consistency does the heavy lifting.",
  "One focused action is enough to keep momentum.",
  "Make the next good choice simple.",
  "Progress grows when you show up again.",
  "A steady day still counts.",
  "Keep the promise small and complete it.",
  "Your routine is built one check-in at a time.",
  "Start where you are and finish one thing.",
]

function getRandomQuote() {
  const quoteIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)

  return MOTIVATIONAL_QUOTES[quoteIndex]
}

export function MotivationalQuote() {
  const [quote] = useState(getRandomQuote)

  return (
    <Card className="border-primary/20 bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <div
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-medium text-primary">Daily motivation</p>
          <blockquote className="mt-1 text-lg font-semibold leading-snug">
            {quote}
          </blockquote>
        </div>
      </div>
    </Card>
  )
}
