import { Audio, Composition, staticFile } from "remotion";
import { MyComposition } from "./Composition";
import { BridgeShort } from "./videos/alexander/Bridge";
import { Subtitles } from "./videos/alexander/Subtitles";

/** Voiceover starts at frame 0; subtitles are driven by vo-timing.json. */
const AlexanderWithVoice: React.FC = () => (
  <>
    <BridgeShort />
    <Audio src={staticFile("alexander/vo.wav")} />
    <Subtitles />
  </>
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="AlexanderShort"
        component={AlexanderWithVoice}
        durationInFrames={2076}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
