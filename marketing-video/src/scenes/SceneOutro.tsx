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

// Close: logo lockup and tagline.
export const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoIn = spring({ frame, fps, config: { damping: 14, mass: 0.7 } });
  const logoScale = interpolate(logoIn, [0, 1], [0.6, 1]);

  const tagO = interpolate(frame, [10, 22], [0, 1], {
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
            "radial-gradient(55% 45% at 50% 45%, rgba(255,255,255,0.7) 0%, rgba(243,241,234,0) 70%)",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${logoScale})`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
          }}
        >
          <div
            style={{
              width: 130,
              height: 130,
              borderRadius: 38,
              background: `linear-gradient(160deg, ${C.working} 0%, ${C.workingDeep} 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 24px 50px -18px rgba(194,65,12,0.55)",
            }}
          >
            <Flame size={74} color="#fff" strokeWidth={2.2} />
          </div>
          <div
            style={{
              fontSize: 104,
              fontWeight: 800,
              letterSpacing: -3,
              color: C.ink,
            }}
          >
            Habit<span style={{ color: C.working }}>Flow</span>
          </div>
        </div>

        <div
          style={{
            fontSize: 40,
            fontWeight: 600,
            color: C.inkSoft,
            marginTop: 30,
            opacity: tagO,
          }}
        >
          Reward showing up. Never punish an off day.
        </div>
      </div>
    </AbsoluteFill>
  );
};
