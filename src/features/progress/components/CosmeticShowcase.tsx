import { motion, useReducedMotion, type Variants } from "framer-motion"
import { Check, Sparkles } from "lucide-react"
import { gentle, snappy } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { getCosmetic } from "@/features/progress/cosmetics"
import type { Milestone } from "@/features/progress/rewards"
import { CosmeticDecoration } from "@/features/progress/components/CosmeticDecoration"

/*
  The re-viewable reward surface for a *cosmetic* milestone — the counterpart to
  Diploma. Where a diploma is a certificate, a cosmetic is a thing you wear, so
  the centrepiece is a live preview of the level badge wearing the aura, plus an
  Equip toggle. Accent (working vs reward) follows the cosmetic's rarity family.
*/

function CosmeticBadgePreview({
  level,
  cosmeticId,
}: {
  level: number
  cosmeticId: NonNullable<Milestone["cosmeticId"]>
}) {
  return (
    <div className="relative h-28 w-28">
      <CosmeticDecoration cosmetic={cosmeticId} hero />
      <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-surface shadow-badge ring-1 ring-ring-track">
        <span className="text-[10px] font-semibold uppercase tracking-[0.5px] text-foreground/45">
          Lv
        </span>
        <span className="-mt-0.5 text-[36px] font-extrabold leading-none tabular-nums tracking-[-1px] text-working-deep">
          {level}
        </span>
      </div>
    </div>
  )
}

export function CosmeticShowcase({
  milestone,
  isEquipped,
  onToggleEquip,
  pending,
}: {
  milestone: Milestone
  isEquipped: boolean
  onToggleEquip: () => void
  pending: boolean
}) {
  const reduce = useReducedMotion()
  if (!milestone.cosmeticId) return null
  const spec = getCosmetic(milestone.cosmeticId)
  const accent = spec.accent // "working" | "reward"

  const settle = (hidden: Record<string, number>, transition: object) =>
    ({
      hidden: reduce ? { opacity: 1 } : { opacity: 0, ...hidden },
      show: { opacity: 1, x: 0, y: 0, scale: 1, transition },
    }) as Variants

  const container: Variants = {
    hidden: {},
    show: {
      transition: reduce ? {} : { staggerChildren: 0.07, delayChildren: 0.04 },
    },
  }
  const item = settle({ y: 12 }, gentle)
  const medallion = settle({ scale: 0.6 }, snappy)

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className={cn(
        "relative isolate overflow-hidden rounded-hero px-7 py-9 text-center shadow-hero ring-1",
        accent === "reward" ? "ring-reward/30" : "ring-working/30",
      )}
      style={{
        background:
          accent === "reward"
            ? "radial-gradient(120% 80% at 50% -10%, rgb(var(--reward-soft)) 0%, rgb(var(--reward-soft)) 55%, rgb(var(--reward) / 0.16) 100%)"
            : "radial-gradient(120% 80% at 50% -10%, rgb(var(--working-soft)) 0%, rgb(var(--working-soft)) 55%, rgb(var(--working) / 0.16) 100%)",
      }}
    >
      {/* eyebrow */}
      <motion.div
        variants={item}
        className={cn(
          "relative flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[2.5px]",
          accent === "reward" ? "text-reward/70" : "text-working-deep/70",
        )}
      >
        <span
          className={cn(
            "h-px w-7",
            accent === "reward" ? "bg-reward/30" : "bg-working/30",
          )}
        />
        Cosmetic Unlocked
        <span
          className={cn(
            "h-px w-7",
            accent === "reward" ? "bg-reward/30" : "bg-working/30",
          )}
        />
      </motion.div>

      {/* live badge preview */}
      <motion.div variants={medallion} className="relative mx-auto mt-8 w-fit">
        <CosmeticBadgePreview level={milestone.level} cosmeticId={milestone.cosmeticId} />
      </motion.div>

      {/* name + rarity */}
      <motion.p
        variants={item}
        className={cn(
          "relative mt-8 text-[26px] font-bold tracking-[-0.6px]",
          accent === "reward" ? "text-reward-deep" : "text-working-deep",
        )}
      >
        {spec.name}
      </motion.p>
      <motion.div
        variants={item}
        className={cn(
          "relative mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[1.5px]",
          accent === "reward" ? "bg-reward/10 text-reward" : "bg-working/10 text-working-text",
        )}
      >
        <Sparkles className="h-3.5 w-3.5" strokeWidth={2.25} />
        {spec.rarity} · Level {milestone.level}
      </motion.div>

      <motion.p
        variants={item}
        className="relative mx-auto mt-4 max-w-[34ch] text-[13.5px] leading-relaxed text-foreground/60"
      >
        {spec.blurb}
      </motion.p>

      {/* equip toggle — the payoff: wear it on your badge */}
      <motion.div variants={item} className="relative mt-7">
        <button
          type="button"
          onClick={onToggleEquip}
          disabled={pending}
          aria-pressed={isEquipped}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-semibold transition active:scale-[0.97] disabled:opacity-60",
            isEquipped
              ? accent === "reward"
                ? "bg-reward-soft text-reward"
                : "bg-working-soft text-working-text"
              : accent === "reward"
                ? "bg-reward text-reward-foreground"
                : "bg-working text-working-foreground",
          )}
        >
          {isEquipped ? <Check className="h-4 w-4" strokeWidth={2.5} /> : null}
          {pending ? "Saving…" : isEquipped ? "Equipped" : "Equip aura"}
        </button>
        <p className="mt-2 text-[11.5px] text-foreground/40">
          {isEquipped ? "Worn on your level badge · tap to remove" : "Wear it on your level badge"}
        </p>
      </motion.div>
    </motion.div>
  )
}
