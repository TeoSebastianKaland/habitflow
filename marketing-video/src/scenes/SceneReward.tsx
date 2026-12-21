import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Award } from "lucide-react";
import { C, FONT, habitColors } from "../theme";

// Milestone payoff: confetti bursts and a plum diploma certificate scales in —
// the reward layer ("reward showing up, never punish absence").
const CONFETTI = new Array(70).fill(0).map((_, i) => i);
const PALETTE = [
  C.working,
  C.reward,
  habitColors.ochre,
  habitColors.sage,
  habitColors.clay,
];

export const SceneReward: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const cardPop = spring({ frame: frame - 6, fps, config: { damping: 12, mass: 0.8 } });
  const cardScale = interpolate(cardPop, [0, 1], [0.5, 1]);

  return (
    <AbsoluteFill
      style={{
        background: C.reward,
        fontFamily: FONT,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(70% 55% at 50% 42%, rgba(255,255,255,0.18) 0%, rgba(94,39,80,0) 70%)",
        }}
      />

      {/* confetti */}
      {CONFETTI.map((i) => {
        const x = random(`x-${i}`) * width;
        const delay = random(`d-${i}`) * 8;
        const fall = interpolate(frame - delay, [0, 80], [-120, height + 120]);
        const drift = Math.sin((frame - delay) / 8 + i) * 40;
        const rot = (frame - delay) * (random(`r-${i}`) * 10 - 5);
        const size = 14 + random(`s-${i}`) * 18;
        const color = PALETTE[Math.floor(random(`c-${i}`) * PALETTE.length)];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + drift,
              top: fall,
              width: size,
              height: size * 1.4,
              background: color,
              borderRadius: 3,
              transform: `rotate(${rot}deg)`,
              opacity: 0.95,
            }}
          />
        );
      })}

      {/* diploma certificate */}
      <div
        style={{
          width: 760,
          background: "#FBF7F0",
          borderRadius: 40,
          padding: "70px 64px 64px",
          textAlign: "center",
          transform: `scale(${cardScale})`,
          boxShadow: "0 50px 100px -30px rgba(0,0,0,0.5)",
          border: `2px solid ${C.rewardSoft}`,
          position: "relative",
        }}
      >
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: "50%",
            background: `linear-gradient(160deg, ${C.reward}, ${C.rewardDeep})`,
            margin: "0 auto 30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 20px 40px -12px rgba(94,39,80,0.5)",
          }}
        >
          <Award size={86} color="#fff" strokeWidth={2} />
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: C.reward,
          }}
        >
          Milestone unlocked
        </div>
        <div
          style={{
            fontSize: 76,
            fontWeight: 800,
            color: C.ink,
            letterSpacing: -2,
            marginTop: 14,
          }}
        >
          Unstoppable
        </div>
        <div
          style={{
            fontSize: 28,
            color: C.inkSoft,
            fontWeight: 500,
            marginTop: 18,
            lineHeight: 1.4,
            fontStyle: "italic",
          }}
        >
          “Every day you showed up — and it added up.”
        </div>
        <div
          style={{
            marginTop: 34,
            display: "inline-block",
            fontSize: 26,
            fontWeight: 700,
            color: "#fff",
            background: C.reward,
            padding: "16px 44px",
            borderRadius: 999,
          }}
        >
          Claim diploma
        </div>
      </div>
    </AbsoluteFill>
  );
};
