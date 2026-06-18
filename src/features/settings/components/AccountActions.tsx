import { Loader2, LogOut, Trash2 } from "lucide-react"
import { useState } from "react"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

type AccountActionsProps = {
  isSigningOut: boolean
  onSignOut: () => void
}

/**
 * The account-actions zone — session- and account-ending controls grouped
 * away from the identity card so they read as deliberate, not incidental.
 * Log out is everyday; Delete account is irreversible and routed through a
 * destructive ConfirmDialog.
 */
export function AccountActions({ isSigningOut, onSignOut }: AccountActionsProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setIsDeleting(true)
    try {
      // TODO: wire to Supabase account deletion (RPC / edge function) once the
      // server-side flow exists. UI + confirmation are in place; this is a stub.
      await new Promise((resolve) => setTimeout(resolve, 600))
    } finally {
      setIsDeleting(false)
      setConfirmDelete(false)
    }
  }

  return (
    <div className="rounded-stat bg-surface p-2 shadow-stat">
      <button
        type="button"
        onClick={onSignOut}
        disabled={isSigningOut}
        className="flex w-full items-center gap-3 rounded-list px-3 py-3 text-left text-[15px] font-semibold transition-colors hover:bg-quiet/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      >
        {isSigningOut ? (
          <Loader2 className="h-[18px] w-[18px] shrink-0 animate-spin text-foreground/50" />
        ) : (
          <LogOut className="h-[18px] w-[18px] shrink-0 text-foreground/50" />
        )}
        Log out
      </button>

      <button
        type="button"
        onClick={() => setConfirmDelete(true)}
        className="flex w-full items-center gap-3 rounded-list px-3 py-3 text-left text-[15px] font-semibold text-destructive transition-colors hover:bg-destructive/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
      >
        <Trash2 className="h-[18px] w-[18px] shrink-0" />
        Delete account
      </button>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        tone="destructive"
        icon={<Trash2 className="h-5 w-5" />}
        title="Delete your account?"
        description="This permanently erases your habits, streaks, and progress. This action cannot be undone."
        confirmLabel="Delete account"
        isPending={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
