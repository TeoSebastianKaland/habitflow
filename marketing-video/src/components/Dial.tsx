import React from "react";
import { C } from "../theme";

// Progress ring — groove track + rounded-cap sweep, matching ProgressDial.
const R = 42;
const CIRC = 2 * Math.PI * R;

export const Dial: React.FC<{
  ratio: number; // 0..1
  size: number;
  strokeWidth?: number;
  complete?: boolean; // day complete -> plum (reward)
  children?: React.ReactNode;
}> = ({ ratio, size, strokeWidth = 9, complete = false, children }) => {
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg
        viewBox="0 0 100 100"
        style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}
      >
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke={C.ringTrack}
          strokeWidth={strokeWidth}
        />
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          strokeLinecap="round"
          stroke={complete ? C.reward : C.working}
          strokeWidth={strokeWidth}
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - clamped)}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
};
