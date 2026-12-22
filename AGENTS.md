# AGENTS.md

# Project Identity

Project name: HabitFlow

HabitFlow is a modern habit tracking application focused on simplicity, consistency, and daily habit building.

The app allows users to:
- create habits
- track daily completion
- build streaks
- view progress statistics
- stay consistent over time

---

# Product Philosophy

The application should feel:

- minimal
- modern
- motivating
- calm
- fast
- distraction-free

The experience should encourage consistency without overwhelming the user.

---

# Tech Stack

## Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui

## Backend
- Supabase

## State Management
- Zustand

## Server State
- TanStack Query

## Animations
- Framer Motion

---

# Engineering Rules

## General Rules
- Use TypeScript everywhere
- Use functional React components only
- Keep components small and reusable
- Prefer composition over inheritance
- Avoid duplicate code
- Use clean architecture principles

---

## Styling Rules
- Use Tailwind CSS only
- Avoid inline styles
- Avoid custom CSS unless necessary
- Support dark mode
- Mobile-first responsive design

---

## Component Rules
- Components should have a single responsibility
- Keep components under 200 lines when possible
- Extract reusable logic into hooks
- Keep UI components generic

---

## Folder Structure

Follow the architecture defined in:

- docs/ARCHITECTURE.md
- docs/SPEC.md

Do not create random folders or inconsistent structures.

---

# UX Rules

The app should:
- feel fast
- minimize clicks
- avoid clutter
- provide clear feedback
- have smooth interactions

Users should be able to complete daily habits quickly.

---

# Accessibility Rules

Support:
- keyboard navigation
- accessible contrast
- proper button labels
- screen reader compatibility

---

# Performance Rules

Prioritize:
- fast loading
- optimistic updates
- minimal rerenders
- lazy loading where appropriate

---

# Development Workflow

Before implementing major features:

1. Read docs/SPEC.md
2. Read docs/ARCHITECTURE.md
3. Follow docs/TASKS.md priorities

---

# Code Quality

Always:
- use proper TypeScript typing
- avoid any types unless necessary
- handle loading states
- handle error states
- validate user input

---

# Design Inspiration

UI inspiration:
- Linear
- Apple Health
- Notion
- Streaks App
- Calm

---

# Progression Layer

`src/features/progress/` holds the gamification layer: XP, levels, protected
streaks, milestone rewards, diplomas, and cosmetics. Rules when touching it:

- **Derive, don't store.** XP/level/streaks are computed from
  `habit_completions`. Only persist what cannot be re-derived (see
  `docs/ARCHITECTURE.md` › Progression Tables).
- **Calm, not manipulative.** Reward showing up; never punish absence. No loss,
  decay, or streak-shaming.
- **Palette discipline.** Keep stat surfaces neutral; reserve colour for
  progress and milestones (the `working` / `reward` token families only).

---

# Current Priority

Current focus:
1. MVP implementation
2. Authentication
3. Habit CRUD
4. Daily tracking
5. Streak calculations
6. Statistics dashboard

Avoid premature optimization or overengineering.
