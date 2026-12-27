import { Composition } from "remotion";
import { NightShift } from "./NightShift";
import { HOOKS } from "./copy";
import t from "./timing.json";

export const Root = () => (
  <>
    {Object.keys(HOOKS).map((hook) => (
      <Composition key={hook} id={`night-shift-${hook}`} component={NightShift} width={1080} height={1920}
        fps={t.fps} durationInFrames={t.total} defaultProps={{ hook }} />
    ))}
  </>
);
