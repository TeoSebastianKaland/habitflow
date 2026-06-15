import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { HabitCard } from "./HabitCard"
import type { Habit } from "@/types/habit"

const mockHabit: Habit = {
  id: "habit-1",
  userId: "user-1",
  title: "Test Habit",
  description: "Test Description",
  icon: "circle",
  color: "teal",
  frequency: "daily",
  scheduleDays: null,
  routineType: null,
  position: 0,
  archived: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  parentHabitId: null,
}

const mockStreak = {
  current: 5,
  longest: 10,
}

describe("HabitCard", () => {
  it("renders habit title and description", () => {
    render(
      <HabitCard
        habit={mockHabit}
        isCompleted={false}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={() => {}}
      />
    )
    
    expect(screen.getByText("Test Habit")).toBeInTheDocument()
    expect(screen.getByText("Test Description")).toBeInTheDocument()
  })

  it("renders current streak", () => {
    render(
      <HabitCard
        habit={mockHabit}
        isCompleted={false}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={() => {}}
      />
    )
    
    expect(screen.getByText("5d")).toBeInTheDocument()
    expect(screen.getByText("(max 10d)")).toBeInTheDocument()
  })

  it("calls onCompletionToggle when toggle button is clicked", () => {
    const onToggle = vi.fn()
    render(
      <HabitCard
        habit={mockHabit}
        isCompleted={false}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={onToggle}
      />
    )
    
    const toggleButton = screen.getByLabelText("Mark Test Habit complete")
    fireEvent.click(toggleButton)
    
    expect(onToggle).toHaveBeenCalledWith(mockHabit, false, ["habit-1"])
  })

  it("shows 'Done' badge when completed", () => {
    render(
      <HabitCard
        habit={mockHabit}
        isCompleted={true}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={() => {}}
      />
    )
    
    expect(screen.getByText("Done")).toBeInTheDocument()
    expect(screen.getByLabelText("Undo completion for Test Habit")).toBeInTheDocument()
  })

  it("shows 'Archived' badge and disables toggle when archived", () => {
    const archivedHabit = { ...mockHabit, archived: true }
    render(
      <HabitCard
        habit={archivedHabit}
        isCompleted={false}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={() => {}}
      />
    )
    
    expect(screen.getByText("Archived")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Mark .* complete/ })).not.toBeInTheDocument()
  })
})
