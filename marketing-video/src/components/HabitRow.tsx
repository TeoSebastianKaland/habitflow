import React from "react";
import { Check } from "lucide-react";
import { C } from "../theme";

// One habit card in the dashboard list: icon chip, title + cadence, and the
// completion circle (hollow -> working-orange fill with a check).
export const HabitRow: React.FC<{
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  title: string;
  meta: string;
  swatch: string;
  done: number; // 0..1 fill of the completion ring
}> = ({ Icon, title, meta, swatch, done }) => {
  const filled = done > 0.5;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 22,
        background: C.surface,
        borderRadius: 30,
        padding: "26px 28px",
        boxShadow: "0 1px 2px rgba(20,40,25,0.05)",
        border: `1px solid ${C.border}`,
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          background: swatch + "22",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={32} color={swatch} strokeWidth={2.2} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 30,
            fontWeight: 700,
            color: C.ink,
            letterSpacing: -0.3,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 21, color: C.inkSoft, marginTop: 4 }}>{meta}</div>
      </div>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          flexShrink: 0,
          background: filled ? C.working : "transparent",
          border: filled ? "none" : `3px solid ${C.hollow}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${0.9 + 0.1 * Math.min(1, done * 1.4)})`,
        }}
      >
        {filled && <Check size={32} color="#fff" strokeWidth={3.4} />}
      </div>
    </div>
  );
};
