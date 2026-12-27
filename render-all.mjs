// Renders every hook in src/copy.ts: node render-all.mjs [hook ...]
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";
const only = process.argv.slice(2);
const browserExecutable = process.env.CHROME || undefined; // unset: Remotion downloads its own
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
for (const composition of await getCompositions(serveUrl, { browserExecutable })) {
  const hook = composition.id.replace("night-shift-", "");
  if (only.length && !only.includes(hook)) continue;
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, audioCodec: "aac", concurrency: 2, outputLocation: `out/${composition.id}.mp4`, browserExecutable });
  console.log("done", composition.id);
}
process.exit(0);
