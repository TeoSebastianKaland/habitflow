import { useMemo, useState } from "react"
import { Lock, X } from "lucide-react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/features/auth"
import { Diploma } from "@/features/progress/components/Diploma"
import { useRewardClaims } from "@/features/progress/hooks"
import { MILESTONES, type Milestone } from "@/features/progress/rewards"
import { cn } from "@/lib/utils"

/** Every diploma on the ladder, in level order. */
const DIPLOMAS = MILESTONES.filter((milestone) => milestone.kind === "diploma")

/**
 * The "My Diplomas" settings section — a read-only trophy cabinet. Diplomas the
 * user has reached are tappable and open the full certificate; ones still ahead
 * show locked with their target level, so the collection doubles as a teaser for
 * what's next. The full claim/celebrate flow still lives in the level panel.
 */
export function DiplomaCabinet({ currentLevel }: { currentLevel: number }) {
  const { user } = useAuth()
  const claimsQuery = useRewardClaims()
  const [viewing, setViewing] = useState<Milestone | null>(null)

  const claimedLevels = useMemo(
    () => new Set(claimsQuery.data ?? []),
    [claimsQuery.data],
  )
  const holderName = user?.email?.split("@")[0] ?? null
  const earnedCount = DIPLOMAS.filter(
    (milestone) => currentLevel >= milestone.level,
  ).length

  return (
    <section className="rounded-stat bg-surface p-5 shadow-stat">
      <div className="space-y-1">
        <h3 className="text-[17px] font-bold tracking-[-0.3px]">My Diplomas</h3>
        <p className="text-[13px] text-foreground/50">
          {earnedCount > 0
            ? `${earnedCount} of ${DIPLOMAS.length} earned. Tap one to view your certificate.`
            : "Earn diplomas by leveling up — your first arrives at Level 3."}
        </p>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2.5">
        {DIPLOMAS.map((milestone) => {
          const earned = currentLevel >= milestone.level

          return (
            <li key={milestone.level}>
              <button
                type="button"
                disabled={!earned}
                onClick={() => setViewing(milestone)}
                title={milestone.name}
                aria-label={
                  earned
                    ? `View ${milestone.name} diploma, Level ${milestone.level}`
                    : `${milestone.name} diploma, locked until Level ${milestone.level}`
                }
                className={cn(
                  "relative flex h-14 w-14 flex-col items-center justify-center rounded-2xl leading-none transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  earned
                    ? "bg-reward-soft text-reward hover:bg-reward/15 active:scale-95"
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
          {viewing ? (
            <>
              <DialogTitle className="sr-only">
                {viewing.name} diploma
              </DialogTitle>
              <DialogDescription className="sr-only">
                {viewing.tagline}
              </DialogDescription>
              <DialogClose className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-foreground/65 shadow-badge ring-1 ring-black/[0.06] transition hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-working/40">
                <X className="h-[18px] w-[18px]" strokeWidth={2.25} />
                <span className="sr-only">Close</span>
              </DialogClose>
              <Diploma
                milestone={viewing}
                claimedAt={
                  claimedLevels.has(viewing.level)
                    ? new Date().toISOString()
                    : null
                }
                holderName={holderName}
              />
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  )
}
