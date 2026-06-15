import type { Transition } from "framer-motion"

/*
  Split Time motion language.
  Transform/opacity only. Snappy over floaty. Durations 120-250ms for
  micro-interactions. These are the only transitions the app should use —
  if you reach for a one-off duration, add it here with a reason instead.
*/

/** Taps, toggles, dial snap — interruptible, no overshoot wobble. */
export const snappy: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 0.8,
}

/** Cards / list rows entering — a touch softer, still quick. */
export const gentle: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 28,
  mass: 1,
}

/** Fades and exits — deterministic, easeOut. */
export const quickOut: Transition = {
  type: "tween",
  duration: 0.18,
  ease: [0.4, 0, 0.2, 1],
}

/** Checkmark pathLength draw-in (one-shot only — never loop). */
export const drawIn: Transition = {
  type: "tween",
  duration: 0.25,
  ease: [0.65, 0, 0.35, 1],
}

/** Standard small enter/exit for AnimatePresence elements (toasts, badges). */
export const popIn = {
  initial: { opacity: 0, scale: 0.92 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.92 },
  transition: quickOut,
} as const

/** Rising XP / delta float — opacity + y only. */
export const floatUp = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: -10 },
  exit: { opacity: 0, y: -18 },
  transition: { type: "tween", duration: 0.6, ease: [0.4, 0, 0.2, 1] },
} as const
