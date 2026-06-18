import { motion, useReducedMotion, type Variants } from "framer-motion"
import { Award, Quote, Sparkles, Star } from "lucide-react"
import { format } from "date-fns"
import { gentle, snappy } from "@/lib/motion"
import type { Milestone } from "@/features/progress/rewards"

/*
  A milestone certificate — the re-viewable "trophy" for a level-up. It is the
  most ornamental surface in the app, but it stays true to HabitFlow's warm-
  paper identity: a light cream/parchment ground with ink lettering and burnt-
  orange foil (the working accent) reserved for the seal, frame corners, and
  flourishes — colour only where it's earned. Layers: a faint sunburst + glow
  behind an orange wax-seal medallion carrying the level number, an embossed
  ceremonial frame, a one-shot sheen sweep, idle sparkles, and an engraved
  motivational quote. Entrance is an orchestrated stagger; everything is
  transform/opacity only and collapses to a static card under reduced motion.
*/

const SPARKLES = [
  { top: "14%", left: "12%", size: 14, delay: 0.2 },
  { top: "20%", right: "14%", size: 11, delay: 0.55 },
  { top: "46%", left: "8%", size: 10, delay: 0.9 },
  { bottom: "30%", right: "11%", size: 13, delay: 0.4 },
] as const

export function Diploma({
  milestone,
  claimedAt,
  holderName,
}: {
  milestone: Milestone
  claimedAt?: string | null
  holderName?: string | null
}) {
  const reduceMotion = useReducedMotion()
  const dateLabel = format(
    claimedAt ? new Date(claimedAt) : new Date(),
    "MMMM d, yyyy",
  )
  const serial = `No. ${String(milestone.level).padStart(3, "0")}`

  // Build variants that simply skip the offset when motion is reduced.
  const settle = (hidden: Record<string, number>, transition: object) =>
    ({
      hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, ...hidden },
      show: { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, transition },
    }) as Variants

  const container: Variants = {
    hidden: {},
    show: {
      transition: reduceMotion
        ? {}
        : { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  }
  const item = settle({ y: 12 }, gentle)
  const seal = settle({ scale: 0.4, rotate: -14 }, snappy)

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="relative isolate overflow-hidden rounded-hero px-7 py-9 text-center ring-1 ring-working/15 shadow-hero"
      style={{
        background:
          "radial-gradient(120% 80% at 50% -10%, rgb(var(--working-soft) / 0.55) 0%, transparent 56%), linear-gradient(180deg, rgb(var(--surface)) 0%, rgb(var(--background)) 100%)",
      }}
    >
      {/* embossed ceremonial frame */}
      <span className="pointer-events-none absolute inset-[10px] rounded-[calc(theme(borderRadius.hero)-8px)] border border-foreground/[0.08]" />
      <span className="pointer-events-none absolute inset-[14px] rounded-[calc(theme(borderRadius.hero)-10px)] border border-foreground/[0.05]" />

      {/* corner flourishes (orange foil) */}
      <span className="pointer-events-none absolute left-4 top-4 h-6 w-6 rounded-tl-lg border-l-2 border-t-2 border-working/45" />
      <span className="pointer-events-none absolute right-4 top-4 h-6 w-6 rounded-tr-lg border-r-2 border-t-2 border-working/45" />
      <span className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 rounded-bl-lg border-b-2 border-l-2 border-working/45" />
      <span className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 rounded-br-lg border-b-2 border-r-2 border-working/45" />

      {/* idle sparkles */}
      {SPARKLES.map((s, i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute text-working/35"
          style={{
            top: "top" in s ? s.top : undefined,
            bottom: "bottom" in s ? s.bottom : undefined,
            left: "left" in s ? s.left : undefined,
            right: "right" in s ? s.right : undefined,
          }}
          initial={{ opacity: reduceMotion ? 0.4 : 0, scale: 0.6 }}
          animate={
            reduceMotion
              ? { opacity: 0.4, scale: 1 }
              : { opacity: [0, 0.9, 0.2, 0.9], scale: [0.6, 1, 0.85, 1] }
          }
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 3.2,
                  delay: s.delay,
                  repeat: Infinity,
                  repeatType: "loop",
                  ease: "easeInOut",
                }
          }
        >
          <Sparkles style={{ width: s.size, height: s.size }} />
        </motion.span>
      ))}

      {/* eyebrow */}
      <motion.div
        variants={item}
        className="relative flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[2.5px] text-working-text/80"
      >
        <span className="h-px w-7 bg-working/30" />
        Certificate of Consistency
        <span className="h-px w-7 bg-working/30" />
      </motion.div>

      {/* medallion */}
      <motion.div variants={seal} className="relative mx-auto mt-6 h-28 w-28">
        {/* sunburst */}
        <motion.div
          aria-hidden
          className="absolute left-1/2 top-1/2 -z-10 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2"
          style={{
            backgroundImage:
              "repeating-conic-gradient(from 0deg, rgb(var(--working) / 0.14) 0deg 5deg, transparent 5deg 13deg)",
            WebkitMaskImage:
              "radial-gradient(closest-side, black 35%, transparent 72%)",
            maskImage:
              "radial-gradient(closest-side, black 35%, transparent 72%)",
          }}
          initial={{ opacity: 0, scale: 0.6, rotate: 0 }}
          animate={
            reduceMotion
              ? { opacity: 0.7, scale: 1 }
              : { opacity: 0.8, scale: 1, rotate: 360 }
          }
          transition={
            reduceMotion
              ? undefined
              : {
                  opacity: { duration: 0.6 },
                  scale: { ...snappy },
                  rotate: { duration: 60, repeat: Infinity, ease: "linear" },
                }
          }
        />
        {/* glow */}
        <span className="absolute left-1/2 top-1/2 -z-10 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-working/20 blur-2xl" />

        {/* ribbon tails */}
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          className="absolute left-1/2 top-[58px] -z-10 h-24 w-24 -translate-x-1/2"
        >
          <path d="M30 8 L30 62 L50 50 L50 8 Z" className="fill-working-deep" />
          <path d="M70 8 L70 62 L50 50 L50 8 Z" className="fill-working" />
        </svg>

        {/* disc */}
        <div className="absolute inset-0 rounded-full bg-working p-[3px] shadow-stat ring-1 ring-working-deep/30">
          <div className="flex h-full w-full flex-col items-center justify-center rounded-full border-2 border-working-foreground/35 bg-gradient-to-b from-working to-working-deep text-working-foreground">
            <Star className="h-3.5 w-3.5 fill-working-foreground/90" strokeWidth={0} />
            <span className="-mt-0.5 text-[34px] font-extrabold leading-none tabular-nums tracking-[-1px]">
              {milestone.level}
            </span>
            <span className="text-[8.5px] font-bold uppercase tracking-[2px] text-working-foreground/75">
              Level
            </span>
          </div>
        </div>

        {/* one-shot sheen sweep */}
        {!reduceMotion ? (
          <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
            <motion.span
              className="absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
              initial={{ x: "-160%" }}
              animate={{ x: "260%" }}
              transition={{ delay: 0.5, duration: 0.9, ease: "easeInOut" }}
            />
          </span>
        ) : null}
      </motion.div>

      {/* title */}
      <motion.p
        variants={item}
        className="relative mt-6 text-[28px] font-bold tracking-[-0.6px] text-foreground"
      >
        {milestone.name}
      </motion.p>
      <motion.div
        variants={item}
        className="relative mt-2 inline-flex items-center gap-1.5 rounded-full bg-working/12 px-3 py-1 text-[11.5px] font-bold uppercase tracking-[1.5px] text-working-text"
      >
        <Award className="h-3.5 w-3.5" strokeWidth={2.25} />
        Level {milestone.level} Diploma
      </motion.div>

      <motion.p
        variants={item}
        className="relative mx-auto mt-4 max-w-[34ch] text-[13.5px] leading-relaxed text-foreground/60"
      >
        {milestone.tagline}
      </motion.p>

      {/* engraved motivational quote */}
      {milestone.quote ? (
        <motion.figure
          variants={item}
          className="relative mx-auto mt-6 max-w-[36ch]"
        >
          <Quote
            aria-hidden
            className="mx-auto mb-2 h-5 w-5 text-working/65"
            strokeWidth={2}
          />
          <blockquote className="text-[15.5px] font-medium italic leading-relaxed text-foreground/80">
            “{milestone.quote.text}”
          </blockquote>
          <figcaption className="mt-2.5 text-[11px] font-semibold uppercase tracking-[1.5px] text-foreground/45">
            — {milestone.quote.author}
          </figcaption>
        </motion.figure>
      ) : null}

      {/* ornamental divider */}
      <motion.div
        variants={item}
        className="relative mx-auto mt-6 flex w-3/4 items-center justify-center gap-2"
      >
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-working/30" />
        <span className="h-1.5 w-1.5 rotate-45 bg-working/40" />
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-working/30" />
      </motion.div>

      {/* footer / signature */}
      <motion.div
        variants={item}
        className="relative mt-4 flex items-end justify-between gap-3 text-left"
      >
        <div className="min-w-0">
          {holderName ? (
            <p className="truncate font-[cursive] text-[18px] italic leading-tight text-working-deep">
              {holderName}
            </p>
          ) : null}
          <p className="mt-0.5 text-[11px] uppercase tracking-[1px] text-foreground/40">
            Awarded to
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[12px] font-semibold tabular-nums text-foreground/55">
            {dateLabel}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums tracking-[1px] text-working-text/55">
            {serial} · HabitFlow
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}
