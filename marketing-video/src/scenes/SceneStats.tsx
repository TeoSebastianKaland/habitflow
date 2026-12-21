import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TrendingUp } from "lucide-react";
import { C } from "../theme";
import { SceneShell } from "../components/SceneShell";

// Statistics: a weekly completion bar chart growing up from the baseline plus
// the headline consistency number counting toward 92%.
const BARS = [0.5, 0.7, 0.4, 0.9, 0.6, 1.0, 0.8];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export const SceneStats: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });

  const pct = Math.round(
    interpolate(frame, [10, 46], [0, 92], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <SceneShell
      kicker="Insights"
      title={"Watch your\nconsistency"}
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
        {/* consistency headline */}
        <div
          style={{
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 36,
            padding: "30px 34px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 1px 2px rgba(20,20,25,.04), 0 12px 30px rgba(20,20,25,.05)",
          }}
        >
          <div>
            <div style={{ fontSize: 24, color: C.inkSoft, fontWeight: 600 }}>
              30-day consistency
            </div>
            <div
              style={{
                fontSize: 86,
                fontWeight: 800,
                color: C.ink,
                lineHeight: 1.05,
                letterSpacing: -2,
              }}
            >
              {pct}%
            </div>
          </div>
          <div
            style={{
              width: 86,
              height: 86,
              borderRadius: 26,
              background: C.workingSoft,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TrendingUp size={48} color={C.working} strokeWidth={2.4} />
          </div>
        </div>

        {/* weekly bar chart */}
        <div
          style={{
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 36,
            padding: "32px 34px 28px",
            boxShadow: "0 1px 2px rgba(20,20,25,.04), 0 12px 30px rgba(20,20,25,.05)",
            flex: 1,
          }}
        >
          <div style={{ fontSize: 26, fontWeight: 700, color: C.ink }}>
            This week
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 18,
              height: 320,
              marginTop: 28,
            }}
          >
            {BARS.map((target, i) => {
              const grow = spring({
                frame: frame - 12 - i * 4,
                fps,
                config: { damping: 16 },
              });
              const h = interpolate(grow, [0, 1], [0, target]) * 300;
              const isPeak = target === 1.0;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: Math.max(8, h),
                      borderRadius: 14,
                      background: isPeak ? C.working : C.workingSoft,
                    }}
                  />
                  <span style={{ fontSize: 22, color: C.inkSoft, fontWeight: 600 }}>
                    {DAYS[i]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
