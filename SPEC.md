# Product Specification

## Product Name
HabitFlow

---

# Product Description

HabitFlow is a habit tracking application where users can create custom habits and track whether they completed them each day.

The experience should be simple, motivating, and optimized for daily use.

---

# Target Users

## Primary Users
People who want to:

- Build better routines
- Improve consistency
- Track personal growth
- Stay accountable

---

# User Stories

## Authentication
As a user, I want to:

- Create an account
- Sign in securely
- Recover my password
- Stay logged in

---

## Habit Creation
As a user, I want to:

- Create a new habit
- Give it a title
- Add an optional description
- Choose an icon
- Choose a color
- Set frequency

---

## Habit Tracking
As a user, I want to:

- Check off habits daily
- Undo completed habits
- See today's progress instantly

---

## Streak Tracking
As a user, I want to:

- See my current streak
- See my longest streak
- Stay motivated by consistency

---

## Statistics
As a user, I want to:

- View completion history
- See weekly progress
- See monthly performance
- Track completion percentage

---

## Progression & Motivation
As a user, I want to:

- Earn XP and level up as I complete habits
- Keep a protected streak that survives the occasional missed day
- See my all-time best streak (my "record") next to my current run
- Unlock rank titles, diplomas, and cosmetics at milestones
- Be celebrated for showing up — never punished for an off day

---

# Core Features

## 1. Authentication
Features:

- Sign up
- Login
- Logout
- Protected routes

- Supabase Auth

---

## 2. Habit CRUD
Users can:

- Create habits
- Edit habits
- Delete habits
- Archive habits

Habit fields:

```ts
type Habit = {
  id: string
  title: string
  description?: string
  icon?: string
  color?: string
  frequency: "daily" | "weekly"
  createdAt: string
}
```

---

## 3. Daily Completion System

Users can toggle completion status.

Example:

```ts
type HabitCompletion = {
  id: string
  habitId: string
  completedAt: string
}
```

---

## 4. Dashboard

Dashboard should show:

- Today's habits
- Completed count
- Progress percentage
- Current streaks

---

## 5. Statistics

Statistics page should include:

- Weekly completion chart
- Monthly completion chart
- Habit consistency
- Streak overview

---

## 6. Progression & Gamification

A motivation layer that sits on top of the core tracker. It is deliberately
**calm and non-punitive** — the guiding stance is *"reward showing up, never
punish absence."* Nothing here can decay, demote, or be lost.

### XP & Levels
- Every completion is worth a fixed amount of XP (currently `10`).
- XP is **derived** from the all-time completion count — it is never stored and
  only ever grows.
- Level is `floor(sqrt(xp / 50))`, so reaching level *L* costs `5·L²`
  completions. Early levels are dense (quick early wins); later ones stretch out.
- The dashboard shows the current level, progress to the next level, and
  "X more check-offs to level up."

### Protected Streaks ("Record Line")
- Each habit's **all-time best** streak is the permanent record; the **current
  run** is the live challenger chasing it.
- **Freeze tokens**: the user banks 1 token per 7 consecutive completed days
  (capped at 2). A missed day spends a token and the run survives, instead of
  resetting to zero.
- Today's habit, not yet done, is "pending" — a gentle nudge, never a break.
- Weekly habits fall back to a plain streak model.

### Milestone Reward Ladder
- Milestones at levels **2, 3, 5, 7, 10, 15, 20**, each granting one of:
  - a **rank title** (Newcomer → First Steps → … → Unstoppable), awarded
    automatically;
  - a **diploma** — a collectible certificate engraved with a motivational
    quote, explicitly claimed by the user;
  - a **cosmetic** — an equippable aura on the level badge (Ember Ring, Gilded
    Frame, Plum Halo) shown across the dashboard.
- Streak milestones at **7, 30, 100, 365 days** trigger a celebration.

### Celebrations
- A level-up fires **exactly once** per level crossed (tracked by a monotonic
  high-water mark) — a later un-complete can never re-fire it or lower a level.
- New users are baselined silently; levels earned before this feature existed
  are not retroactively celebrated.
- Milestone level-ups get a full centered reward overlay (confetti + claim CTA);
  ordinary level-ups get a subtle toast — never both.

---

# Pages

## Public
- Landing Page
- Login
- Register

## Private
- Dashboard
- Habit Details
- Statistics
- Settings

---

# UI Requirements

## Design Style
- Minimal
- Modern
- Mobile-first
- Smooth animations
- Dark mode support

---

## UX Rules

The app should:

- Require minimal clicks
- Feel instant and responsive
- Avoid clutter
- Encourage consistency

---

# Technical Requirements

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

# State Management

Recommended:
- Zustand

---

# Data Fetching

Recommended:
- TanStack Query

---

# Animations

Recommended:
- Framer Motion

---

# Performance Requirements

- Fast page loads
- Optimistic UI updates
- Mobile optimized
- Lighthouse score above 90

---

# Accessibility

The app should support:

- Keyboard navigation
- Screen readers
- Accessible color contrast
- Focus states

---

# Security

- Auth-protected routes
- Input validation
- Secure database rules
- Rate limiting where necessary
