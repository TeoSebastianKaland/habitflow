import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Flame, Snowflake, Trophy } from "lucide-react";
import { C } from "../theme";
import { SceneShell } from "../components/SceneShell";

// Protected streaks: a big flame count ticking up, the all-time record beside
// it, and the freeze tokens that keep a run alive through an off day.
export const SceneStreak: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });

  const count = Math.round(
    interpolate(frame, [10, 48], [1, 28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const pop = spring({ frame: frame - 8, fps, config: { damping: 9, mass: 0.6 } });
  const flameScale = interpolate(pop, [0, 1], [0.4, 1]);

  return (
    <SceneShell
      kicker="Streaks"
      title={"Build an\nunbroken run"}
      phoneEnter={enter}
    >
      <div
        style={{
          padding: "30px 34px",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {/* hero streak card */}
        <div
          style={{
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 40,
            padding: "44px 30px 40px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            boxShadow: "0 1px 2px rgba(20,20,25,.04), 0 12px 30px rgba(20,20,25,.05)",
          }}
        >
          <div
            style={{
              width: 150,
              height: 150,
              borderRadius: "50%",
              background: C.workingSoft,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${flameScale})`,
            }}
          >
            <Flame size={96} color={C.working} strokeWidth={2.2} fill={C.working} />
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 128,
              fontWeight: 800,
              color: C.workingText,
              lineHeight: 1,
              letterSpacing: -3,
            }}
          >
            {count}
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, color: C.inkSoft, marginTop: 4 }}>
            day current streak
          </div>
        </div>

        {/* record + freeze tokens */}
        <div style={{ display: "flex", gap: 22 }}>
          <StatTile
            icon={<Trophy size={40} color={C.reward} strokeWidth={2.2} />}
            value="31"
            label="all-time record"
            tint={C.rewardSoft}
          />
          <StatTile
            icon={
              <div style={{ display: "flex", gap: 6 }}>
                <Snowflake size={40} color="#6E89A6" strokeWidth={2.2} />
                <Snowflake size={40} color="#6E89A6" strokeWidth={2.2} />
              </div>
            }
            value="2"
            label="freeze tokens"
            tint="#E8EEF3"
          />
        </div>
      </div>
    </SceneShell>
  );
};

const StatTile: React.FC<{
  icon: React.ReactNode;
  value: string;
  label: string;
  tint: string;
}> = ({ icon, value, label, tint }) => (
  <div
    style={{
      flex: 1,
      background: C.surface,
      border: `1px solid ${C.border}`,
      borderRadius: 30,
      padding: "26px 24px",
      boxShadow: "0 1px 2px rgba(20,20,25,.04)",
    }}
  >
    <div
      style={{
        width: 70,
        height: 70,
        borderRadius: 20,
        background: tint,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon}
    </div>
    <div style={{ fontSize: 52, fontWeight: 800, color: C.ink, marginTop: 16 }}>
      {value}
    </div>
    <div style={{ fontSize: 21, color: C.inkSoft, fontWeight: 600 }}>{label}</div>
  </div>
);
