import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, FONT } from "../theme";

// Bold typographic caption that sits beside the phone. A short kicker word in
// the working accent, then a big ink headline. Words rise in on a spring.
export const Caption: React.FC<{
  kicker: string;
  title: string;
  accent?: string;
}> = ({ kicker, title, accent = C.working }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rise = spring({ frame, fps, config: { damping: 200 } });
  const y = interpolate(rise, [0, 1], [40, 0]);
  const kickerO = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        fontFamily: FONT,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        opacity: rise,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: kickerO,
        }}
      >
        <div style={{ width: 54, height: 4, borderRadius: 2, background: accent }} />
        <span
          style={{
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: accent,
          }}
        >
          {kicker}
        </span>
      </div>
      <span
        style={{
          fontSize: 96,
          lineHeight: 1.02,
          fontWeight: 800,
          letterSpacing: -2,
          color: C.ink,
          maxWidth: 760,
        }}
      >
        {title}
      </span>
    </div>
  );
};
