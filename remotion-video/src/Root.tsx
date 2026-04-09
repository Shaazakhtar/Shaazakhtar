import { Composition } from "remotion";
import { AIVideoPromo } from "./AIVideoPromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AIVideoPromo"
        component={AIVideoPromo}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};

// Required for Remotion to detect the root
import React from "react";
