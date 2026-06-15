import { useState } from "react"

const MOTIVATIONAL_QUOTES = [
  "Beat yesterday. Nothing else.",
  "Consistency does the heavy lifting.",
  "Show up, log it, move on.",
  "The record only falls if you keep going.",
  "One rep past where you stopped before.",
  "Steady days build unbreakable runs.",
  "Make the next good choice simple.",
  "Discipline is just the streak, defended.",
  "Quiet work, loud results.",
  "Today is a lap. Run it.",
]

function getRandomQuote() {
  return MOTIVATIONAL_QUOTES[
    Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)
  ]
}

/** A single quiet line of intent — no card, lives inside the dashboard hero. */
export function MotivationalQuote() {
  const [quote] = useState(getRandomQuote)

  return (
    <p className="text-sm leading-snug text-muted-foreground">{quote}</p>
  )
}
