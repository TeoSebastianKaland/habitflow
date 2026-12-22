# Application Architecture

# Overview

HabitFlow follows a modern frontend-focused architecture using React, TypeScript, and a backend-as-a-service provider.

The architecture prioritizes:

- Scalability
- Maintainability
- Reusability
- Type safety
- Fast development

---

# Recommended Stack

## Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui

---

## Backend
- Supabase

---

# Recommended Folder Structure

```txt
src/
│
├── app/
│   ├── providers/
│   ├── router/
│   └── layouts/
│
├── components/
│   ├── ui/
│   ├── habits/
│   ├── dashboard/
│   └── charts/
│
├── features/
│   ├── auth/
│   ├── habits/
│   ├── dashboard/
│   ├── progress/        # XP, levels, streaks, rewards, cosmetics
│   ├── statistics/
│   └── settings/
│
├── hooks/
│
├── lib/
│   ├── api/
│   ├── utils/
│   └── constants/
│
├── services/
│
├── store/
│
├── types/
│
├── pages/
│
└── styles/
```

---

# Architectural Principles

## 1. Feature-Based Structure

Business logic should live inside feature folders.

Example:

```txt
features/habits/
```

Contains:

- API logic
- Components
- Hooks
- Types
- State

---

## 2. Reusable UI Components

Generic UI components should live in:

```txt
components/ui/
```

Examples:

- Button
- Card
- Modal
- Dialog
- Input

---

## 3. Separation of Concerns

Keep:

- UI
- Business logic
- State
- API logic

separated.

---

## 4. Derived State Over Stored State

Prefer computing values from existing data over persisting them. XP, levels, and
streaks are all derived from `habit_completions` on the client. The database
stores only what genuinely cannot be re-derived — the highest level already
celebrated (so a level-up fires once) and which rewards were explicitly claimed.

This keeps the schema small, avoids drift between a stored total and the
completions it should reflect, and means an undo can never corrupt progression.

---

# State Management

## Global State
Use Zustand for:

- Auth state
- UI state
- Theme state

---

## Server State
Use TanStack Query for:

- Fetching habits
- Updating completions
- Caching
- Synchronization

---

# Database Design

## Users Table

```sql
users
- id
- email
- created_at
```

---

## Habits Table

```sql
habits
- id
- user_id
- title
- description
- color
- icon
- frequency            -- 'daily' | 'weekly'
- schedule_days        -- int[] of weekdays (0-6) for custom daily cadence
- parent_habit_id      -- self-ref; non-null = item inside a routine
- routine_type         -- 'morning' | 'night' (routine parents only)
- position             -- ordering within a routine
- archived
- created_at
- updated_at
```

---

## Habit Completions Table

```sql
habit_completions
- id
- habit_id
- completed_on         -- date key; unique per (habit_id, completed_on)
- completed_at         -- timestamp of the toggle
- created_at
```

---

## Progression Tables

The progression/gamification layer keeps XP, level, and streaks **derived on the
client** from `habit_completions`. Only state that cannot be re-derived is
persisted:

```sql
progression_state          -- one row per user
- user_id (pk)
- last_seen_level          -- monotonic high-water mark; drives once-only level-ups
- equipped_cosmetic        -- currently equipped cosmetic id, or null
- updated_at

reward_claims              -- one row per explicitly collected milestone
- id
- user_id
- level                    -- milestone level claimed; unique per (user_id, level)
- claimed_at
```

All tables enforce per-user Row Level Security (`auth.uid() = user_id`);
completion policies are scoped through the parent habit.

---

# Authentication Flow

1. User signs in
2. Session stored securely
3. Protected routes enabled
4. API requests authenticated

---

# Routing

Recommended routes:

```txt
/
 /login
 /register
 /dashboard
 /habits/:id
 /statistics
 /settings
```

---

# Styling Strategy

Use:

- Tailwind utility classes
- Consistent spacing system
- Design tokens
- Dark mode variables

Avoid:

- Inline styles
- Hardcoded colors
- Deep CSS nesting

---

# Component Rules

## Components should:
- Be small
- Be reusable
- Be typed
- Have single responsibility

---

## Avoid:
- Massive components
- Prop drilling
- Duplicate logic

---

# Error Handling

Handle:

- Network errors
- Auth failures
- Validation errors
- Empty states

All user-facing errors should have clean UI feedback.

---

# Performance Strategy

Use:

- Lazy loading
- Route splitting
- Memoization where needed
- Optimistic updates

---

# Security Strategy

- Validate all input
- Protect API routes
- Enforce DB permissions
- Sanitize user content

---

# Future Scalability

Architecture should support future additions:

- Notifications
- AI recommendations
- Mobile apps
- Social features
- Realtime sync
