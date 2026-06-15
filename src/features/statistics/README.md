# Statistics Feature

This feature provides visualizations and insights into user habit performance over time.

## Data Processing

- `calculations.ts`: Main logic for building statistical views from raw habit and completion data.
  - `buildCompletionSummary`: Calculates percentage completion for a range.
  - `buildDailyTrend`: Generates data for trend charts.
  - `buildCompletionHeatmap`: Prepares data for the 30-day pulse heatmap.
  - `buildWeekdayRhythm`: Analyzes performance by day of the week.
  - `buildHabitConsistency`: Ranks habits by their completion rate.

## Components

- `StatsHeroPanel.tsx`: Top-level summary showing weekly/monthly progress and trend.
- `CompletionHeatmap.tsx`: 30-day "pulse" grid.
- `WeekdayRhythmChart.tsx`: Bar chart showing performance by weekday.
- `HabitSpotlightList.tsx`: List of the most consistent habits.
- `SummaryCard.tsx`: Simple metric cards for streaks and totals.

## Usage

The `StatisticsPage` orchestrates the data fetching (using hooks from `features/habits`) and passes the data to the calculation functions before rendering the components.
