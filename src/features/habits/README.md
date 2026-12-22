# Habits Feature

The core feature of HabitFlow, managing habit definitions, scheduling, and daily completions.

## Core Logic

- `api.ts`: Supabase integration for CRUD operations on habits and completions.
- `engine.ts`: Business logic for calculating expected and completed periods.
- `schedule.ts`: Logic for determining if a habit is scheduled for a specific date.
- `progression.ts`: Freeze-protected streaks (current and all-time best), XP and levels.
- `src/lib/date.ts` (shared): Date utility functions for habit tracking (date keys).

## Components

- `HabitsPanel.tsx`: Main container for habit lists on the dashboard.
- `HabitCard.tsx`: Individual habit item with completion toggle.
- `HabitForm.tsx`: Form for creating and editing habits.
- `HabitDialog.tsx`: Dialog wrapper for the habit form.

## Data Flow

1. Habits are fetched from Supabase using TanStack Query.
2. Completions are fetched for a specific date or date range.
3. `engine.ts` works out which periods are expected and completed, and `progression.ts` turns them into streaks, freeze tokens and XP, based on the habit's frequency and schedule.
4. Optimistic updates are used in `useHabits.ts` for a responsive user experience.
