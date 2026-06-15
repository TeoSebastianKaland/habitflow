import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { HabitCard } from "./HabitCard"
import type { ProtectedStreak } from "@/features/habits/progression"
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

const mockStreak: ProtectedStreak = {
  current: 5,
  best: 10,
  recordToBeat: 10,
  isRecord: false,
  deltaToRecord: -5,
  isAtRisk: false,
  freezeTokens: 1,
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
      />,
    )

    expect(screen.getByText("Test Habit")).toBeInTheDocument()
    expect(screen.getByText("Test Description")).toBeInTheDocument()
  })

  it("renders the chase indicator (distance to record)", () => {
    render(
      <HabitCard
        habit={mockHabit}
        isCompleted={false}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={() => {}}
      />,
    )

    expect(screen.getByText("−5d")).toBeInTheDocument()
    expect(screen.getByText("to record")).toBeInTheDocument()
  })

  it("calls onCompletionToggle when the completion button is clicked", () => {
    const onToggle = vi.fn()
    render(
      <HabitCard
        habit={mockHabit}
        isCompleted={false}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={onToggle}
      />,
    )

    fireEvent.click(screen.getByLabelText("Mark Test Habit complete"))
    expect(onToggle).toHaveBeenCalledWith(mockHabit, false, ["habit-1"])
  })

  it("exposes an undo action when completed", () => {
    render(
      <HabitCard
        habit={mockHabit}
        isCompleted={true}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={() => {}}
      />,
    )

    expect(
      screen.getByLabelText("Undo completion for Test Habit"),
    ).toBeInTheDocument()
  })

  it("shows 'Archived' and hides the toggle when archived", () => {
    render(
      <HabitCard
        habit={{ ...mockHabit, archived: true }}
        isCompleted={false}
        streak={mockStreak}
        isBusy={false}
        onCompletionToggle={() => {}}
      />,
    )

    expect(screen.getByText("Archived")).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: /Mark .* complete/ }),
    ).not.toBeInTheDocument()
  })
})
