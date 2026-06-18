import { Loader2 } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** Small glyph shown in the badge above the title. */
  icon?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** "destructive" tints the badge + confirm button for irreversible actions. */
  tone?: "default" | "destructive"
  isPending?: boolean
  onConfirm: () => void
}

/**
 * A styled, accessible replacement for window.confirm — same intent (an
 * action that needs a yes/no), but on-brand and never OS-localized.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  isPending = false,
  onConfirm,
}: ConfirmDialogProps) {
  const destructive = tone === "destructive"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-stat">
        <DialogHeader className="gap-2">
          {icon ? (
            <span
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-full",
                destructive
                  ? "bg-destructive/10 text-destructive"
                  : "bg-working-soft text-working-deep",
              )}
              aria-hidden="true"
            >
              {icon}
            </span>
          ) : null}
          <DialogTitle className="text-[17px]">{title}</DialogTitle>
          {description ? (
            <DialogDescription className="text-[13px] leading-relaxed">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              className="sm:min-w-[88px]"
            >
              {cancelLabel}
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant={destructive ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={isPending}
            className="sm:min-w-[88px]"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
