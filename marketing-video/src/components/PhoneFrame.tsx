import React from "react";
import { C, FONT } from "../theme";

// Minimal, clean iPhone mockup — rounded titanium rail, no clutter. The screen
// is a paper canvas; children render the app UI inside it.
export const PHONE_W = 540;
export const PHONE_H = 1110;
const BEZEL = 16;
const RADIUS = 84;

export const PhoneFrame: React.FC<{
  children: React.ReactNode;
  statusLabel?: string;
}> = ({ children, statusLabel = "9:41" }) => {
  return (
    <div
      style={{
        width: PHONE_W,
        height: PHONE_H,
        borderRadius: RADIUS,
        padding: BEZEL,
        background: "linear-gradient(150deg, #d9d4cb 0%, #b7b1a6 50%, #cfc9be 100%)",
        boxShadow:
          "0 2px 4px rgba(20,20,25,0.06), 0 50px 90px -30px rgba(40,30,20,0.45), inset 0 0 0 2px rgba(255,255,255,0.35)",
        position: "relative",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: RADIUS - BEZEL,
          background: C.paper,
          overflow: "hidden",
          position: "relative",
          fontFamily: FONT,
        }}
      >
        {/* status bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 46px",
            fontSize: 24,
            fontWeight: 600,
            color: C.ink,
            zIndex: 5,
          }}
        >
          <span style={{ letterSpacing: 0.5 }}>{statusLabel}</span>
          <Signal />
        </div>
        {/* dynamic island */}
        <div
          style={{
            position: "absolute",
            top: 18,
            left: "50%",
            transform: "translateX(-50%)",
            width: 116,
            height: 34,
            borderRadius: 20,
            background: "#0c0a08",
            zIndex: 6,
          }}
        />
        <div style={{ position: "absolute", inset: 0, paddingTop: 64 }}>
          {children}
        </div>
      </div>
    </div>
  );
};

const Signal: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 20 }}>
      {[8, 12, 16, 20].map((h) => (
        <div
          key={h}
          style={{ width: 5, height: h, background: C.ink, borderRadius: 2 }}
        />
      ))}
    </div>
    <div
      style={{
        width: 32,
        height: 16,
        borderRadius: 4,
        border: `2px solid ${C.ink}`,
        position: "relative",
        padding: 2,
      }}
    >
      <div
        style={{
          width: "75%",
          height: "100%",
          background: C.ink,
          borderRadius: 1,
        }}
      />
    </div>
  </div>
);
