import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Star, Zap } from "lucide-react";
import { C } from "../theme";
import { SceneShell } from "../components/SceneShell";
import { Dial } from "../components/Dial";

// XP & levels: the level ring fills past the threshold and ticks 4 -> 5, with a
// "+10 XP" pop and a "X to level up" hint. Calm, reward-for-showing-up framing.
export const SceneLevel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });

  // ring fills 0.45 -> 1.0, crosses at frame ~40 and the level bumps
  const fill = interpolate(frame, [12, 42], [0.45, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const leveled = frame >= 42;
  const level = leveled ? 5 : 4;
  const ratio = leveled ? interpolate(frame, [42, 56], [0, 0.18], { extrapolateRight: "clamp" }) : fill;

  const bump = spring({ frame: frame - 42, fps, config: { damping: 10, mass: 0.6 } });
  const bumpScale = leveled ? interpolate(bump, [0, 1], [1.35, 1]) : 1;

  const xpO = interpolate(frame, [16, 24, 36, 44], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const xpY = interpolate(frame, [16, 44], [0, -70]);

  return (
    <SceneShell
      kicker="Level up"
      title={"Earn XP\nas you go"}
      accent={C.working}
      phoneEnter={enter}
    >
      <div
        style={{
          padding: "30px 34px",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div
          style={{
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 40,
            padding: "46px 30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            position: "relative",
            boxShadow: "0 1px 2px rgba(20,20,25,.04), 0 12px 30px rgba(20,20,25,.05)",
          }}
        >
          {/* floating +10 XP */}
          <div
            style={{
              position: "absolute",
              top: 60,
              right: 56,
              fontSize: 34,
              fontWeight: 800,
              color: C.working,
              display: "flex",
              alignItems: "center",
              gap: 8,
              opacity: xpO,
              transform: `translateY(${xpY}px)`,
            }}
          >
            <Zap size={30} color={C.working} fill={C.working} /> +10 XP
          </div>

          <div style={{ transform: `scale(${bumpScale})` }}>
            <Dial ratio={ratio} size={240} strokeWidth={9}>
              <span style={{ fontSize: 30, color: C.inkSoft, fontWeight: 600 }}>
                Level
              </span>
              <span
                style={{
                  fontSize: 120,
                  fontWeight: 800,
                  color: C.workingDeep,
                  lineHeight: 1,
                }}
              >
                {level}
              </span>
            </Dial>
          </div>

          <div
            style={{
              marginTop: 26,
              fontSize: 26,
              fontWeight: 600,
              color: C.inkSoft,
            }}
          >
            {leveled ? (
              <span style={{ color: C.working, fontWeight: 800 }}>
                Level up! Newcomer → First Steps
              </span>
            ) : (
              "3 more check-offs to level up"
            )}
          </div>
        </div>

        {/* rank chips */}
        <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
          {["Newcomer", "First Steps", "Consistent"].map((rank, i) => {
            const active = leveled ? i === 1 : i === 0;
            return (
              <div
                key={rank}
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  padding: "12px 22px",
                  borderRadius: 999,
                  color: active ? "#fff" : C.inkSoft,
                  background: active ? C.working : C.quiet,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {active && <Star size={20} color="#fff" fill="#fff" />}
                {rank}
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
