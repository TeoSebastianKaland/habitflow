import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { SceneIntro } from "./scenes/SceneIntro";
import { SceneTrack } from "./scenes/SceneTrack";
import { SceneStreak } from "./scenes/SceneStreak";
import { SceneLevel } from "./scenes/SceneLevel";
import { SceneStats } from "./scenes/SceneStats";
import { SceneReward } from "./scenes/SceneReward";
import { SceneOutro } from "./scenes/SceneOutro";

// 15s @ 30fps = 450 frames. Fast cuts, each scene self-animates from local 0.
const SCENES: Array<{ comp: React.FC; dur: number }> = [
  { comp: SceneIntro, dur: 82 },
  { comp: SceneTrack, dur: 78 },
  { comp: SceneStreak, dur: 72 },
  { comp: SceneLevel, dur: 72 },
  { comp: SceneStats, dur: 72 },
  { comp: SceneReward, dur: 58 },
  { comp: SceneOutro, dur: 46 },
];

// Quick fade at the head/tail of each clip so cuts feel snappy but not jarring.
const Clip: React.FC<{ dur: number; children: React.ReactNode }> = ({
  dur,
  children,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 5, dur - 5, dur],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const HabitFlowPromo: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#F3F1EA" }}>
      {SCENES.map(({ comp: Comp, dur }, i) => {
        const start = from;
        // overlap clips by 5 frames so the fades cross-dissolve
        from += dur - 5;
        return (
          <Sequence key={i} from={start} durationInFrames={dur}>
            <Clip dur={dur}>
              <Comp />
            </Clip>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// total duration accounting for the 5-frame overlaps
export const PROMO_DURATION =
  SCENES.reduce((a, s) => a + s.dur, 0) - (SCENES.length - 1) * 5;
