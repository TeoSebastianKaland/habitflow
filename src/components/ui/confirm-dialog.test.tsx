import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ConfirmDialog } from "./confirm-dialog"

describe("ConfirmDialog", () => {
  it("shows the title and description when open", () => {
    render(
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        title="Delete habit?"
        description="This cannot be undone."
        onConfirm={() => {}}
      />,
    )

    expect(screen.getByText("Delete habit?")).toBeInTheDocument()
    expect(screen.getByText("This cannot be undone.")).toBeInTheDocument()
  })

  it("fires onConfirm when the confirm button is clicked", async () => {
    const onConfirm = vi.fn()
    render(
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        title="Delete habit?"
        description="This cannot be undone."
        confirmLabel="Delete"
        onConfirm={onConfirm}
      />,
    )

    await userEvent.click(screen.getByRole("button", { name: "Delete" }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it("requests close via onOpenChange when cancelled", async () => {
    const onOpenChange = vi.fn()
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Delete habit?"
        description="This cannot be undone."
        cancelLabel="Keep"
        onConfirm={() => {}}
      />,
    )

    await userEvent.click(screen.getByRole("button", { name: "Keep" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("disables both actions while pending", () => {
    render(
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        title="Delete habit?"
        description="This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Keep"
        isPending
        onConfirm={() => {}}
      />,
    )

    expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Keep" })).toBeDisabled()
  })
})
