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
    <Card className="min-h-24 border-primary/20 bg-card p-4 sm:min-h-28 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-base font-semibold text-primary sm:text-lg">
            Daily motivation
          </p>
          <blockquote className="mt-2 text-base font-semibold leading-snug tracking-normal sm:mt-3 sm:text-xl">
            {quote}
          </blockquote>
        </div>
        <div
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary sm:flex"
          aria-hidden="true"
        >
          <Sparkles className="h-5 w-5" />
        </div>
      </div>
    </Card>
  )
}
