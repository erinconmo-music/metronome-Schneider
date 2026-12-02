import { mkdir, cp, rm, readFile, writeFile } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await mkdir("dist/vendor", { recursive: true });
await cp("src", "dist", { recursive: true });
const vendor = "node_modules/@soundtouchjs/audio-worklet/";
for (const f of [
  "SoundTouchNode.js",
  "constants.js",
  "soundtouch-processor.js",
])
  await cp(vendor + ".dist/" + f, "dist/vendor/" + f);
await cp(vendor + "LICENSE", "dist/vendor/LICENSE.txt");
await writeFile(
  "dist/vendor/NOTICE.txt",
  "SoundTouchJS 2.1.1 — MPL-2.0. Unmodified files. Source: https://github.com/cutterbl/SoundTouchJS . Dependencies: @soundtouchjs/core, @soundtouchjs/worklet-base and @soundtouchjs/interpolation-strategy-lanczos, 2.1.1. See LICENSE.txt.\n",
);
await writeFile("dist/trial.html", await readFile("src/index.html", "utf8"));
console.log("Static app built in dist/ (Full evaluation and trial.html)");
