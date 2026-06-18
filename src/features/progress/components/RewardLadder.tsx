import { Award, BadgeCheck, Lock, Palette, Sparkles } from "lucide-react"
import {
  MILESTONES,
  isClaimable,
  type Milestone,
  type RewardKind,
} from "@/features/progress/rewards"
import { getCosmetic } from "@/features/progress/cosmetics"
import { cn } from "@/lib/utils"

const KIND_ICON: Record<RewardKind, typeof Award> = {
  title: BadgeCheck,
  diploma: Award,
  cosmetic: Palette,
}

const KIND_LABEL: Record<RewardKind, string> = {
  title: "Rank title",
  diploma: "Diploma",
  cosmetic: "Cosmetic",
}

/** Sublabel under the milestone name — cosmetics name the actual aura. */
function rewardSublabel(milestone: Milestone): string {
  if (milestone.kind === "cosmetic" && milestone.cosmeticId) {
    const spec = getCosmetic(milestone.cosmeticId)
    return `${spec.name} · ${spec.rarity}`
  }
  return KIND_LABEL[milestone.kind]
}

type RowState = "locked" | "auto" | "claimable" | "claimed"

function rowState(
  milestone: Milestone,
  currentLevel: number,
  claimed: boolean,
): RowState {
  if (currentLevel < milestone.level) return "locked"
  if (!isClaimable(milestone)) return "auto"
  return claimed ? "claimed" : "claimable"
}

export function RewardLadder({
  currentLevel,
  claimedLevels,
  claimingLevel,
  onClaim,
  onView,
}: {
  currentLevel: number
  claimedLevels: Set<number>
  claimingLevel: number | null
  onClaim: (milestone: Milestone) => void
  onView: (milestone: Milestone) => void
}) {
  return (
    <ul className="flex flex-col gap-1.5">
      {MILESTONES.map((milestone) => {
        const state = rowState(
          milestone,
          currentLevel,
          claimedLevels.has(milestone.level),
        )
        const locked = state === "locked"
        const Icon = KIND_ICON[milestone.kind]

        return (
          <li
            key={milestone.level}
            className={cn(
              "flex items-center gap-3 rounded-list px-3 py-2.5",
              locked ? "bg-quiet/60" : "bg-quiet",
            )}
          >
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                locked
                  ? "bg-surface text-foreground/30"
                  : "bg-reward-soft text-reward",
              )}
            >
              {locked ? (
                <Lock className="h-4 w-4" strokeWidth={2} />
              ) : (
                <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "truncate text-[14px] font-semibold",
                  locked ? "text-foreground/40" : "text-foreground",
                )}
              >
                {milestone.name}
              </p>
              <p className="truncate text-[12px] text-foreground/45">
                Lv {milestone.level} · {rewardSublabel(milestone)}
              </p>
            </div>

            {state === "locked" ? (
              <span className="shrink-0 text-[12px] font-semibold tabular-nums text-foreground/35">
                Lv {milestone.level}
              </span>
            ) : null}

            {state === "auto" ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-reward">
                <Sparkles className="h-3.5 w-3.5" /> Earned
              </span>
            ) : null}

            {state === "claimable" ? (
              <button
                type="button"
                onClick={() => onClaim(milestone)}
                disabled={claimingLevel === milestone.level}
                className="shrink-0 rounded-full bg-reward px-3.5 py-1.5 text-[12.5px] font-semibold text-reward-foreground transition active:scale-[0.97] disabled:opacity-60"
              >
                {claimingLevel === milestone.level ? "Claiming…" : "Claim"}
              </button>
            ) : null}

            {state === "claimed" ? (
              <button
                type="button"
                onClick={() => onView(milestone)}
                className="shrink-0 rounded-full bg-reward-soft px-3.5 py-1.5 text-[12.5px] font-semibold text-reward transition active:scale-[0.97]"
              >
                View
              </button>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
