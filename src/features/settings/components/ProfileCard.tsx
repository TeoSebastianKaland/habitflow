import type { User } from "@supabase/supabase-js"

type ProfileCardProps = {
  user: User | null
}

function getInitial(email: string | undefined) {
  return email?.trim().charAt(0).toUpperCase() || "?"
}

function getMemberSince(createdAt: string | undefined) {
  if (!createdAt) return null
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return null
  // Pinned to en-US so the month stays English regardless of system locale.
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date)
}

export function ProfileCard({ user }: ProfileCardProps) {
  const email = user?.email ?? "No email available"
  const memberSince = getMemberSince(user?.created_at)

  return (
    <div className="flex items-center gap-4 rounded-stat bg-surface p-5 shadow-stat">
      <span
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-working-soft text-[22px] font-bold text-working-deep"
        aria-hidden="true"
      >
        {getInitial(user?.email)}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold tracking-[-0.2px]">
          {email}
        </p>
        {memberSince ? (
          <p className="mt-0.5 text-[13px] text-foreground/50">
            Member since {memberSince}
          </p>
        ) : null}
      </div>
    </div>
  )
}
