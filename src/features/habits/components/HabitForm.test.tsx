import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { HabitForm } from "./HabitForm"

describe("HabitForm", () => {
  it("shows validation error for empty title", async () => {
    const onSubmit = vi.fn()
    render(
      <HabitForm
        submitLabel="Create"
        isSubmitting={false}
        onSubmit={onSubmit}
      />
    )
    
    const submitButton = screen.getByRole("button", { name: "Create" })
    fireEvent.click(submitButton)
    
    expect(await screen.findByText("Name the habit.")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("calls onSubmit with correct values when form is valid", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(
      <HabitForm
        submitLabel="Create"
        isSubmitting={false}
        onSubmit={onSubmit}
      />
    )
    
    const titleInput = screen.getByLabelText("Title")
    fireEvent.change(titleInput, { target: { value: "New Habit" } })
    
    const descriptionInput = screen.getByLabelText("Description")
    fireEvent.change(descriptionInput, { target: { value: "New Description" } })
    
    const submitButton = screen.getByRole("button", { name: "Create" })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
        title: "New Habit",
        description: "New Description",
        routineType: null,
      }))
    })
  })

  it("requires at least one day for custom schedule", async () => {
    render(
      <HabitForm
        submitLabel="Create"
        isSubmitting={false}
        onSubmit={vi.fn()}
      />
    )
    
    const specificDaysButton = screen.getByRole("button", { name: "Specific days" })
    fireEvent.click(specificDaysButton)
    
    const submitButton = screen.getByRole("button", { name: "Create" })
    fireEvent.click(submitButton)
    
    expect(await screen.findByText("Choose at least one day.")).toBeInTheDocument()
  })

  it("requires at least one routine habit for morning routine", async () => {
    render(
      <HabitForm
        submitLabel="Create"
        isSubmitting={false}
        onSubmit={vi.fn()}
      />
    )
    
    const morningRoutineButton = screen.getByRole("button", { name: "Morning routine" })
    fireEvent.click(morningRoutineButton)
    
    // Default morning routine has one empty item, let's remove it if possible or just clear it
    const removeButton = screen.queryByLabelText("Remove routine habit")
    if (removeButton) {
        // Form prevents removing the last one, so we should test empty title
        const routineInput = screen.getByPlaceholderText("Brush teeth")
        fireEvent.change(routineInput, { target: { value: "" } })
    }

    const submitButton = screen.getByRole("button", { name: "Create" })
    fireEvent.click(submitButton)
    
    expect(await screen.findByText("Name this routine habit.")).toBeInTheDocument()
  })
})
