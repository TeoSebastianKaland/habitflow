# HabitFlow

A habit tracker where a planned rest day doesn't break your streak.

<p>
  <img src="docs/dashboard.png" width="240" alt="Today's habits">
  <img src="docs/habit.png" width="240" alt="Workout planned Monday to Saturday, with a 30-day streak and empty Sundays">
  <img src="docs/statistics.png" width="240" alt="Statistics">
</p>

<sub>Screenshots use example data.</sub>

## Why I built it

I tried other habit apps, but they annoyed me. I train six days a week and rest on the seventh, and the apps reset my streak because of the rest day. I hadn't missed anything. It was the plan.

I was already interested in habits from a psychology project at school. I looked at whether going to bed and getting up at the same time every day gives better sleep and more energy. That made me think more about my own habits, and I wanted an app to track them.

HabitFlow was my first app project. I built it for myself in May and June 2026.

## What it does

- **Habits** every day, or only on the weekdays you choose
- **Streaks** that follow your plan, with your all-time best
- **Morning and night routines** made up of several smaller habits
- **Reminders** on the iPhone, one time per habit
- **XP, levels and diplomas** for showing up
- **Statistics** with a 30-day heatmap, a weekday chart and your habits ranked by streak
- **Accounts** with sign-up, login and password reset (the email links open in the browser)

It runs in the browser and as an iPhone app.

## How the streak works

The logic is in [`progression.ts`](src/features/habits/progression.ts). It goes through only the days the habit was planned for. If you train Monday to Saturday, Sunday is never looked at, so it can't break anything.

Three details matter:

- If you haven't done today's habit yet, the streak doesn't drop to zero in the morning. The day isn't over.
- Seven planned days in a row earn a freeze token. If you miss a day, the token is spent and the streak survives. You can save up two.
- If you do a habit on a day off, it doesn't add to the streak, but it doesn't harm it either.

## The feature I removed

I built an AI planner that suggested habits, and then I took it out again. A proper AI would have cost money for every request, and the app was only for me. If I want help choosing habits, I can ask Claude directly. Removing it, together with the habit catalog around it, deleted about 2,700 lines.

## What I learned

This project taught me system design and the infrastructure around an app: login, a database, and rules that make sure users only see their own data. I built it with AI tools. Since then I have learned much more about working with them, especially setting up loops and teams of agents. I used that later in TeoShot X, my screenshot app for the Mac.

I used HabitFlow a lot in the beginning, but not any more. Without a paid Apple developer account, I had to connect my phone to the Mac and install the app again every week.

## Built with

React, TypeScript, Vite, Tailwind CSS, TanStack Query, Zustand and Supabase (Postgres with row level security). Capacitor turns the web app into an iPhone app. Tests run with Vitest.

## Run it

You need Node 22 or newer and a [Supabase](https://supabase.com) project.

```sh
npm install
cp .env.example .env   # add your Supabase URL and anon key
npm run dev
```

Run the files in `supabase/migrations` on your Supabase project, in order, to create the tables.

For the iPhone app you also need a Mac with Xcode. Choose your own team under Signing & Capabilities, and change the bundle ID to one of your own.

```sh
npm run build
npx cap sync ios
npx cap open ios
```

Tests: `npm test`
