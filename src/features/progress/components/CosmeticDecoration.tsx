import { motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"
import type { CosmeticId } from "@/features/progress/rewards"

/*
  The visual layer of an equipped cosmetic — an absolutely-positioned overlay
  that wraps any rounded-full surface (the level-badge pill, or the larger
  showcase medallion). It assumes a `relative` parent and never intercepts taps.

  Transform/opacity/blur only, matching the app's motion language; every loop
  collapses to a static state under reduced motion. `hero` scales the glow up
  for the showcase preview.
*/

export function CosmeticDecoration({
  cosmetic,
  hero = false,
}: {
  cosmetic: CosmeticId | null | undefined
  hero?: boolean
}) {
  const reduce = useReducedMotion()
  if (!cosmetic) return null

  const glowInset = hero ? "-inset-3" : "-inset-1"
  const glowBlur = hero ? "blur-xl" : "blur-md"
  const ringInset = hero ? "-inset-1" : "-inset-[2px]"

  if (cosmetic === "ring-ember") {
    return (
      <span className="pointer-events-none absolute inset-0">
        <motion.span
          aria-hidden
          className={cn("absolute rounded-full bg-working/30", glowInset, glowBlur, "-z-10")}
          // Opacity-only pulse. Animating `scale` here forced WebKit to
          // re-rasterize the blurred layer every frame (paint + layout), which
          // showed up as continuous idle compositing on the iOS build. Opacity
          // composites the already-rasterized blur, so it stays GPU-only.
          animate={reduce ? { opacity: 0.55 } : { opacity: [0.4, 0.72, 0.4] }}
          transition={reduce ? undefined : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <span className={cn("absolute rounded-full ring-2 ring-working/60", ringInset)} />
      </span>
    )
  }

  if (cosmetic === "frame-gilded") {
    return (
      <span className="pointer-events-none absolute inset-0">
        {/* burnished double frame */}
        <span className={cn("absolute rounded-full ring-2 ring-working-deep/70", ringInset)} />
        <span className="absolute -inset-[1px] rounded-full ring-1 ring-inset ring-working/45" />
        {/* slow sheen sweep, clipped to the frame */}
        {!reduce ? (
          <span className="absolute inset-0 overflow-hidden rounded-full">
            <motion.span
              className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
              initial={{ x: "-200%" }}
              animate={{ x: "340%" }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                repeatDelay: 1.4,
                ease: "easeInOut",
              }}
            />
          </span>
        ) : null}
      </span>
    )
  }

  // ring-plum — the Legendary aura: a steady plum corona. Colour only, no
  // motion (the flickering sparks were intentionally removed).
  return (
    <span className="pointer-events-none absolute inset-0">
      <span
        aria-hidden
        className={cn("absolute rounded-full bg-reward/30", glowInset, glowBlur, "-z-10")}
      />
      <span className={cn("absolute rounded-full ring-2 ring-reward/60", ringInset)} />
    </span>
  )
}
