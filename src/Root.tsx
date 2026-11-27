import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { BridgeShort } from "./videos/alexander/Bridge";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="AlexanderShort"
        component={BridgeShort}
        durationInFrames={1834}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
