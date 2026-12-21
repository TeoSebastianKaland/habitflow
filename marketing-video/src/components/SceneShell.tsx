import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, FONT } from "../theme";
import { Caption } from "./Caption";
import { PhoneFrame } from "./PhoneFrame";

// Shared layout: paper canvas, caption up top, phone hero below (slightly
// cropped at the bottom for a dynamic feel). Phone slides + springs up on entry.
export const SceneShell: React.FC<{
  kicker: string;
  title: string;
  accent?: string;
  phoneEnter?: number; // 0..1 progress driving slide-in
  children: React.ReactNode; // app UI inside the phone
}> = ({ kicker, title, accent, phoneEnter = 1, children }) => {
  const frame = useCurrentFrame();
  const phoneY = interpolate(phoneEnter, [0, 1], [120, 0]);
  const phoneO = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: C.paper, fontFamily: FONT }}>
      <Grain />
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 90,
          right: 90,
        }}
      >
        <Caption kicker={kicker} title={title} accent={accent} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 520,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(${phoneY}px) scale(0.99)`,
          opacity: phoneO,
        }}
      >
        <PhoneFrame>{children}</PhoneFrame>
      </div>
    </AbsoluteFill>
  );
};

// Soft warm vignette to give the flat paper depth.
const Grain: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(120% 80% at 50% 0%, rgba(255,255,255,0.55) 0%, rgba(243,241,234,0) 55%), radial-gradient(140% 90% at 50% 110%, rgba(120,90,60,0.10) 0%, rgba(243,241,234,0) 50%)",
      pointerEvents: "none",
    }}
  />
);
