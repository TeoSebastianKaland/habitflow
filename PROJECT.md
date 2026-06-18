# Project Overview

## Project Name
HabitFlow

## Vision
HabitFlow is a modern habit tracking application designed to help users build consistency through simple daily actions, streak tracking, and clean progress visualization.

The app should feel lightweight, fast, motivating, and distraction-free.

The goal is to create a habit tracker that users actually enjoy opening every day.

---

# Core Philosophy

The product should focus on:

- Simplicity over complexity
- Daily consistency over perfection
- Fast interactions
- Minimal friction
- Beautiful and calming UI
- Mobile-first experience

---

# Main Features

## Habit Management
Users can:

- Create habits
- Edit habits
- Delete habits
- Archive habits
- Set habit colors/icons
- Set frequency rules

---

## Daily Tracking
Users can:

- Mark habits as completed
- Undo completion
- Track daily consistency
- View today's progress

---

## Streak System
The app should calculate:

- Current streak
- Longest streak
- Completion rate
- Weekly consistency

---

## Statistics & Insights
Users should be able to see:

- Daily completion history
- Weekly progress
- Monthly progress
- Habit consistency trends

---

## Progression & Motivation
A calm gamification layer that rewards consistency without pressure:

- XP and levels earned from completions (derived, never lost)
- Protected streaks with freeze tokens that absorb the occasional missed day
- A "record line" pairing each habit's current run against its all-time best
- Milestone rewards: rank titles, collectible diplomas, and equippable cosmetics
- Once-only level-up celebrations

The stance throughout: **reward showing up, never punish absence.**

---

# Product Goals

## MVP Goals
The first version should include:

- Authentication
- Habit CRUD
- Daily completion tracking
- Streak calculations
- Dashboard
- Responsive design
- Dark mode

---

## Long-Term Goals

Future versions may include:

- Push notifications
- AI habit recommendations
- Social features
- Shared accountability groups
- Widgets
- Apple Health / Google Fit integrations
- Smart reminders

(A gamification / progression system is already implemented — see Main Features.)

---

# Design Principles

The UI should feel:

- Clean
- Calm
- Minimal
- Modern
- Fast
- Native-like

Inspirations:

- Apple Health
- Notion
- Linear
- Streaks App
- Calm

---

# Technical Direction

The application should prioritize:

- Performance
- Maintainability
- Scalability
- Type safety
- Reusable components
- Clean architecture

---

# Success Metrics

The app is successful if users:

- Open it daily
- Maintain streaks consistently
- Can complete habits in under 10 seconds
- Feel motivated instead of overwhelmed

---

# Non-Goals

The app should NOT become:

- A social media platform
- A bloated productivity suite
- A complicated project manager

## On Gamification

HabitFlow *does* include a progression layer (XP, levels, streaks, rewards), but
it is intentionally **calm, not manipulative**. It must never rely on dark
patterns: no loss or decay, no streak-shaming, no fear-of-missing-out pressure,
no manufactured urgency. Progression rewards showing up; it never punishes an
off day. Anything that would make the app feel like a compulsive dopamine loop
is out of scope.
