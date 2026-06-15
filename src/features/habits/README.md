# Habits Feature

The core feature of HabitFlow, managing habit definitions, scheduling, and daily completions.

## Core Logic

- `api.ts`: Supabase integration for CRUD operations on habits and completions.
- `engine.ts`: Business logic for calculating expected and completed periods.
- `schedule.ts`: Logic for determining if a habit is scheduled for a specific date.
- `streaks.ts`: Logic for calculating current and longest streaks.
- `date.ts`: Date utility functions specialized for habit tracking (date keys).

## Components

- `HabitsPanel.tsx`: Main container for habit lists on the dashboard.
- `HabitCard.tsx`: Individual habit item with completion toggle.
- `HabitForm.tsx`: Form for creating and editing habits.
- `HabitDialog.tsx`: Dialog wrapper for the habit form.

## Data Flow

1. Habits are fetched from Supabase using TanStack Query.
2. Completions are fetched for a specific date or date range.
3. The `engine` calculates streaks and availability based on the habit's frequency and schedule.
4. Optimistic updates are used in `useHabits.ts` for a responsive user experience.
