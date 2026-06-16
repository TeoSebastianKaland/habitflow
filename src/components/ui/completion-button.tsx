import { AnimatePresence, motion } from "framer-motion"
import { drawIn, snappy } from "@/lib/motion"
import { cn } from "@/lib/utils"

type CompletionButtonProps = {
  checked: boolean
  onToggle: () => void
  label: string
  disabled?: boolean
  size?: "default" | "sm"
}

const sizes = {
  default: { box: "h-10 w-10", icon: "h-[18px] w-[18px]" },
  sm: { box: "h-6 w-6", icon: "h-3.5 w-3.5" },
} as const

/**
 * One-tap completion. Checked = solid burnt-orange disc + white check.
 * Unchecked = hollow 2px ring (no fill, no glyph). The visual flips from the
 * parent's optimistic state, so the check draws in the instant you tap.
 */
export function CompletionButton({
  checked,
  onToggle,
  label,
  disabled = false,
  size = "default",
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
        "flex shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60",
        s.box,
        checked
          ? "bg-working text-working-foreground"
          : "border-2 border-hollow bg-transparent",
      )}
    >
      <AnimatePresence initial={false}>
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
        ) : null}
      </AnimatePresence>
    </motion.button>
  )
}
