import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHROME = "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
const OUT = path.join(__dirname, "out", "AIVideoPromo.mp4");

// Skip automatic download — use the existing Chromium binary
const noBrowserDownload = () => ({
  version: "custom",
  onProgress: () => {},
});

console.log("Bundling composition...");
const bundled = await bundle({
  entryPoint: path.join(__dirname, "src", "index.ts"),
  webpackOverride: (config) => config,
});

console.log("Selecting composition...");
const composition = await selectComposition({
  serveUrl: bundled,
  id: "AIVideoPromo",
  inputProps: {},
  browserExecutable: CHROME,
  onBrowserDownload: noBrowserDownload,
  chromeMode: "chrome-for-testing",
});

console.log(`Rendering ${composition.durationInFrames} frames at ${composition.fps} fps...`);
await renderMedia({
  composition,
  serveUrl: bundled,
  codec: "h264",
  outputLocation: OUT,
  browserExecutable: CHROME,
  onBrowserDownload: noBrowserDownload,
  chromeMode: "chrome-for-testing",
  onProgress: ({ progress }) => {
    process.stdout.write(`\rProgress: ${Math.round(progress * 100)}%`);
  },
});

console.log(`\nDone! Video saved to ${OUT}`);
