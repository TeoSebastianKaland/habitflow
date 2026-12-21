import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Flame } from "lucide-react";
import { C, FONT } from "../theme";

// Brand open: a flame mark draws in, the HabitFlow wordmark snaps in, tagline
// fades up. Clean warm paper, nothing else.
export const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const markPop = spring({ frame, fps, config: { damping: 12, mass: 0.7 } });
  const markScale = interpolate(markPop, [0, 1], [0.2, 1]);

  const wordIn = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  const wordY = interpolate(wordIn, [0, 1], [60, 0]);

  const tagO = interpolate(frame, [26, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // gentle exit drift
  const exit = interpolate(frame, [55, 75], [0, -40], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitO = interpolate(frame, [60, 75], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: C.paper,
        fontFamily: FONT,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(60% 45% at 50% 45%, rgba(255,255,255,0.7) 0%, rgba(243,241,234,0) 70%)",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `translateY(${exit}px)`,
          opacity: exitO,
        }}
      >
        <div
          style={{
            width: 200,
            height: 200,
            borderRadius: 56,
            background: `linear-gradient(160deg, ${C.working} 0%, ${C.workingDeep} 100%)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${markScale}) rotate(${interpolate(
              markPop,
              [0, 1],
              [-25, 0],
            )}deg)`,
            boxShadow: "0 30px 60px -20px rgba(194,65,12,0.55)",
          }}
        >
          <Flame size={108} color="#fff" strokeWidth={2.2} />
        </div>

        <div
          style={{
            marginTop: 56,
            fontSize: 132,
            fontWeight: 800,
            letterSpacing: -4,
            color: C.ink,
            transform: `translateY(${wordY}px)`,
            opacity: wordIn,
          }}
        >
          Habit<span style={{ color: C.working }}>Flow</span>
        </div>

        <div
          style={{
            marginTop: 14,
            fontSize: 38,
            fontWeight: 600,
            letterSpacing: 1,
            color: C.inkSoft,
            opacity: tagO,
          }}
        >
          Show up. Every day.
        </div>
      </div>
    </AbsoluteFill>
  );
};
