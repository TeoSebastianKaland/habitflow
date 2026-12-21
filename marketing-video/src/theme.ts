// HabitFlow brand tokens — lifted verbatim from src/styles/globals.css and
// src/features/habits/options.ts so the promo matches the real app.
export const C = {
  paper: "#F3F1EA", // warm paper background
  surface: "#FFFFFF", // card
  quiet: "#ECE9E0", // chip / pill fill
  ink: "#211E18", // foreground
  inkSoft: "rgba(33,30,24,0.5)", // muted-foreground
  border: "#E4E2DB",

  working: "#C2410C", // burnt orange — everyday progress
  workingDeep: "#9A3208",
  workingText: "#B23B0B",
  workingSoft: "#F8E4D8",

  reward: "#5E2750", // deep plum — milestones only
  rewardDeep: "#461C3C",
  rewardSoft: "#EEDFEA",

  ringTrack: "#E7E3D9",
  hollow: "#D6D1C5",
} as const;

// Curated habit swatches (Sage / Slate / Clay / Ochre / Plum).
export const habitColors = {
  sage: "#7C9885",
  slate: "#6E89A6",
  clay: "#BD6F76",
  ochre: "#CDA349",
  plum: "#7E5A86",
} as const;

export const FONT =
  '-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const FPS = 30;
