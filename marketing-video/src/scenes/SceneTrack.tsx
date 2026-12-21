import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Dumbbell, BookOpen, Droplet, Brain } from "lucide-react";
import { C } from "../theme";
import { habitColors } from "../theme";
import { SceneShell } from "../components/SceneShell";
import { Dial } from "../components/Dial";
import { HabitRow } from "../components/HabitRow";

const HABITS = [
  { Icon: Dumbbell, title: "Morning workout", meta: "Daily", swatch: habitColors.clay, at: 12 },
  { Icon: Droplet, title: "Drink water", meta: "Daily", swatch: habitColors.slate, at: 24 },
  { Icon: BookOpen, title: "Read 20 pages", meta: "Daily", swatch: habitColors.ochre, at: 36 },
  { Icon: Brain, title: "Deep focus", meta: "Daily", swatch: habitColors.sage, at: 48 },
];

export const SceneTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });

  const completed = HABITS.filter((h) => frame >= h.at).length;
  const total = HABITS.length;
  // smooth ratio that eases toward the completed count
  const ratio = HABITS.reduce((acc, h) => {
    const p = interpolate(frame, [h.at, h.at + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return acc + p / total;
  }, 0);
  const allDone = completed === total;

  return (
    <SceneShell kicker="Track" title={"Check off\nyour day"} phoneEnter={enter}>
      <div style={{ padding: "26px 34px", height: "100%" }}>
        {/* header card with progress dial */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 36,
            padding: "30px 32px",
            boxShadow: "0 1px 2px rgba(20,20,25,.04), 0 12px 30px rgba(20,20,25,.05)",
          }}
        >
          <Dial ratio={ratio} size={132} strokeWidth={10} complete={allDone}>
            <span
              style={{
                fontSize: 44,
                fontWeight: 800,
                color: allDone ? C.reward : C.ink,
                lineHeight: 1,
              }}
            >
              {completed}
              <span style={{ fontSize: 26, color: C.inkSoft }}>/{total}</span>
            </span>
          </Dial>
          <div>
            <div style={{ fontSize: 24, color: C.inkSoft, fontWeight: 600 }}>
              Good morning
            </div>
            <div
              style={{
                fontSize: 40,
                fontWeight: 800,
                color: C.ink,
                letterSpacing: -0.6,
                marginTop: 2,
              }}
            >
              {allDone ? "Day complete" : "Almost there"}
            </div>
            <div
              style={{
                marginTop: 12,
                display: "inline-block",
                fontSize: 20,
                fontWeight: 600,
                color: allDone ? C.reward : C.workingText,
                background: allDone ? C.rewardSoft : C.workingSoft,
                padding: "7px 16px",
                borderRadius: 999,
              }}
            >
              {allDone ? "All done" : `${total - completed} to go`}
            </div>
          </div>
        </div>

        {/* habit list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 22 }}>
          {HABITS.map((h) => {
            const done = interpolate(frame, [h.at, h.at + 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <HabitRow
                key={h.title}
                Icon={h.Icon}
                title={h.title}
                meta={h.meta}
                swatch={h.swatch}
                done={done}
              />
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
