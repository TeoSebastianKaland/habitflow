import { AnimatePresence, motion } from "framer-motion"
import { drawIn, snappy } from "@/lib/motion"
import { cn } from "@/lib/utils"

type CompletionButtonProps = {
  checked: boolean
  onToggle: () => void
  label: string
  disabled?: boolean
  size?: "default" | "sm"
  /** Tailwind classes for the unchecked (idle) border/text — usually habit colour. */
  idleClassName?: string
}

const sizes = {
  default: { box: "h-10 w-10 rounded-md", icon: "h-5 w-5", dot: "h-2 w-2" },
  sm: { box: "h-6 w-6 rounded", icon: "h-3.5 w-3.5", dot: "h-1.5 w-1.5" },
} as const

/**
 * One-tap completion. The visual flips from the parent's optimistic state, so
 * the checkmark draws in the instant you tap — before the network resolves.
 * whileTap gives compositor-thread press feedback; the check uses pathLength
 * (one-shot, never looped).
 */
export function CompletionButton({
  checked,
  onToggle,
  label,
  disabled = false,
  size = "default",
  idleClassName,
}: CompletionButtonProps) {
  const s = sizes[size]

  return (
    <motion.button
      type="button"
      disabled={disabled}
      aria-pressed={checked}
      aria-label={label}
      onClick={onToggle}
      whileTap={{ scale: 0.9 }}
      transition={snappy}
      className={cn(
        "flex shrink-0 items-center justify-center border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
        s.box,
        checked
          ? "border-pace bg-pace text-pace-foreground"
          : (idleClassName ?? "border-border text-muted-foreground"),
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {checked ? (
          <motion.svg
            key="check"
            viewBox="0 0 24 24"
            fill="none"
            className={s.icon}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
          >
            <motion.path
              d="M5 12.5l4.2 4.2L19 7"
              stroke="currentColor"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={drawIn}
            />
          </motion.svg>
        ) : (
          <motion.span
            key="dot"
            className={cn("rounded-full bg-current", s.dot)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  )
}
