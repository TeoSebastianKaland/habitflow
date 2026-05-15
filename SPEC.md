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

# Core Features

## 1. Authentication
Features:

- Sign up
- Login
- Logout
- Protected routes

Recommended:
- Firebase Auth or Supabase Auth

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
Recommended:

### Option 1
Supabase

### Option 2
Firebase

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
