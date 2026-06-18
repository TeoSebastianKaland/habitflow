import { useState } from "react"
import { Check, Lock, X } from "lucide-react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/features/auth"
import { getCosmetic } from "@/features/progress/cosmetics"
import { CosmeticShowcase } from "@/features/progress/components/CosmeticShowcase"
import { useEquipCosmetic, useProgressionState } from "@/features/progress/hooks"
import { MILESTONES, type Milestone } from "@/features/progress/rewards"
import { cn } from "@/lib/utils"

/** Every cosmetic on the ladder, in level order. */
const COSMETICS = MILESTONES.filter((milestone) => milestone.kind === "cosmetic")

/**
 * The "My Auras" settings section — the cosmetic counterpart to the diploma
 * cabinet. Earned auras (Ember Ring, Gilded Frame, Plum Halo) show a live
 * preview and open the full showcase, where they can be equipped onto the level
 * badge. Locked ones show their target level, so the row doubles as a teaser.
 */
export function CosmeticCabinet({ currentLevel }: { currentLevel: number }) {
  const { user } = useAuth()
  const progressionQuery = useProgressionState()
  const equipCosmetic = useEquipCosmetic(user?.id)
  const [viewing, setViewing] = useState<Milestone | null>(null)

  const equippedCosmetic = progressionQuery.data?.equippedCosmetic ?? null
  const earnedCount = COSMETICS.filter(
    (milestone) => currentLevel >= milestone.level,
  ).length

  return (
    <section className="rounded-stat bg-surface p-5 shadow-stat">
      <div className="space-y-1">
        <h3 className="text-[17px] font-bold tracking-[-0.3px]">My Auras</h3>
        <p className="text-[13px] text-foreground/50">
          {earnedCount > 0
            ? `${earnedCount} of ${COSMETICS.length} earned. Tap one to preview and equip it.`
            : "Earn auras by leveling up — your Ember Ring arrives at Level 5."}
        </p>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2.5">
        {COSMETICS.map((milestone) => {
          const earned = currentLevel >= milestone.level
          const cosmeticId = milestone.cosmeticId
          if (!cosmeticId) return null
          const spec = getCosmetic(cosmeticId)
          const isEquipped = equippedCosmetic === cosmeticId
          const reward = spec.accent === "reward"

          return (
            <li key={milestone.level}>
              <button
                type="button"
                disabled={!earned}
                onClick={() => setViewing(milestone)}
                title={spec.name}
                aria-label={
                  earned
                    ? `Preview ${spec.name} aura, Level ${milestone.level}${
                        isEquipped ? ", equipped" : ""
                      }`
                    : `${spec.name} aura, locked until Level ${milestone.level}`
                }
                className={cn(
                  "relative flex h-14 w-14 flex-col items-center justify-center rounded-2xl leading-none transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  earned
                    ? reward
                      ? "bg-reward-soft text-reward hover:bg-reward/15 active:scale-95"
                      : "bg-working-soft text-working-deep hover:bg-working/15 active:scale-95"
                    : "cursor-default bg-quiet text-foreground/30",
                )}
              >
                <span className="text-[9px] font-bold uppercase tracking-[1px] opacity-70">
                  Lv
                </span>
                <span className="mt-0.5 text-[17px] font-extrabold tabular-nums">
                  {milestone.level}
                </span>
                {!earned ? (
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface text-foreground/40 shadow-badge">
                    <Lock className="h-2.5 w-2.5" strokeWidth={2.5} />
                  </span>
                ) : isEquipped ? (
                  <span
                    className={cn(
                      "absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full shadow-badge",
                      reward
                        ? "bg-reward text-reward-foreground"
                        : "bg-working text-working-foreground",
                    )}
                    aria-hidden="true"
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>

      <Dialog
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewing(null)
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="border-none bg-transparent p-0 shadow-none"
        >
          {viewing?.cosmeticId ? (
            <>
              <DialogTitle className="sr-only">
                {getCosmetic(viewing.cosmeticId).name}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {getCosmetic(viewing.cosmeticId).blurb}
              </DialogDescription>
              <DialogClose className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-foreground/65 shadow-badge ring-1 ring-black/[0.06] transition hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-working/40">
                <X className="h-[18px] w-[18px]" strokeWidth={2.25} />
                <span className="sr-only">Close</span>
              </DialogClose>
              <CosmeticShowcase
                milestone={viewing}
                isEquipped={equippedCosmetic === viewing.cosmeticId}
                pending={equipCosmetic.isPending}
                onToggleEquip={() =>
                  equipCosmetic.mutate(
                    equippedCosmetic === viewing.cosmeticId
                      ? null
                      : viewing.cosmeticId ?? null,
                  )
                }
              />
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  )
}
