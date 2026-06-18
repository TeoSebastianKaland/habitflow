import { useMemo, useState } from "react"
import { X } from "lucide-react"
import { ProgressDial } from "@/components/ui/progress-dial"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/features/auth"
import {
  completionsToNextLevel,
  type LevelProgress,
} from "@/features/habits/progression"
import {
  useClaimReward,
  useEquipCosmetic,
  useProgressionState,
  useRewardClaims,
} from "@/features/progress/hooks"
import { getRankTitle, type Milestone } from "@/features/progress/rewards"
import { Diploma } from "@/features/progress/components/Diploma"
import { CosmeticShowcase } from "@/features/progress/components/CosmeticShowcase"
import { RewardLadder } from "@/features/progress/components/RewardLadder"

function MetaStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-[14px] font-bold tabular-nums tracking-[-0.3px]">
        {value}
      </span>
      <span className="text-[12.5px] text-foreground/45">{label}</span>
    </div>
  )
}

export function LevelPanel({
  progress,
  completionCount,
}: {
  progress: LevelProgress
  completionCount: number
}) {
  const { user } = useAuth()
  const claimsQuery = useRewardClaims()
  const progressionQuery = useProgressionState()
  const claimReward = useClaimReward(user?.id)
  const equipCosmetic = useEquipCosmetic(user?.id)
  const [viewing, setViewing] = useState<Milestone | null>(null)

  const claimedLevels = useMemo(
    () => new Set(claimsQuery.data ?? []),
    [claimsQuery.data],
  )
  const equippedCosmetic = progressionQuery.data?.equippedCosmetic ?? null
  const rank = getRankTitle(progress.level)
  const toNext = completionsToNextLevel(progress)

  function handleClaim(milestone: Milestone) {
    claimReward.mutate(milestone.level, {
      onSuccess: () => setViewing(milestone),
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center gap-4">
          <ProgressDial
            ratio={progress.ratio}
            strokeWidth={8}
            className="h-[88px] w-[88px] shrink-0"
            ariaLabel={`Level ${progress.level}`}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.4px] text-foreground/45">
              Lv
            </span>
            <span className="-mt-0.5 text-[24px] font-extrabold leading-none tabular-nums text-working-deep">
              {progress.level}
            </span>
          </ProgressDial>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.5px] text-reward">
              {rank}
            </p>
            <p className="mt-0.5 text-[18px] font-bold leading-tight tracking-[-0.4px]">
              {toNext} completion{toNext === 1 ? "" : "s"} to Level{" "}
              {progress.level + 1}
            </p>
            <p className="mt-1 text-[12.5px] tabular-nums text-foreground/45">
              {progress.intoLevel} / {progress.levelSpan} XP this level
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5 border-t border-foreground/[0.06] pt-3">
          <MetaStat label="total XP" value={progress.xp.toLocaleString()} />
          <MetaStat
            label="completions"
            value={completionCount.toLocaleString()}
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.5px] text-foreground/45">
          Rewards
        </p>
        <RewardLadder
          currentLevel={progress.level}
          claimedLevels={claimedLevels}
          claimingLevel={claimReward.isPending ? claimReward.variables ?? null : null}
          onClaim={handleClaim}
          onView={setViewing}
        />
      </div>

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
          {viewing ? (
            <>
              <DialogTitle className="sr-only">
                {viewing.name} {viewing.kind === "cosmetic" ? "cosmetic" : "diploma"}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {viewing.tagline}
              </DialogDescription>
              <DialogClose className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-foreground/65 shadow-badge ring-1 ring-black/[0.06] transition hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-working/40">
                <X className="h-[18px] w-[18px]" strokeWidth={2.25} />
                <span className="sr-only">Close</span>
              </DialogClose>
              {viewing.kind === "cosmetic" && viewing.cosmeticId ? (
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
              ) : (
                <Diploma
                  milestone={viewing}
                  claimedAt={
                    claimedLevels.has(viewing.level)
                      ? new Date().toISOString()
                      : null
                  }
                  holderName={user?.email?.split("@")[0] ?? null}
                />
              )}
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
