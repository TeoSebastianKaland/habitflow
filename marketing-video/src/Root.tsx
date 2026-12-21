import React from "react";
import { Composition } from "remotion";
import { HabitFlowPromo, PROMO_DURATION } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HabitFlowPromo"
      component={HabitFlowPromo}
      durationInFrames={PROMO_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
