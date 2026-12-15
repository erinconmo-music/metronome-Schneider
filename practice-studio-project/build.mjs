import {preparePiano} from "./tools/prepare-piano.mjs";
import { prepareLVAssets } from "./tools/prepare-lv-assets.mjs";
import { buildOnline } from "./tools/build-online.mjs";
import { mkdir, cp, rm, readFile, writeFile, readdir } from "node:fs/promises";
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
await prepareLVAssets();
await preparePiano();
await buildOnline();
const { version } = JSON.parse(await readFile("package.json", "utf8"));
// Keep each release on one module graph even if a browser cached the last UI.
for (const file of await readdir("dist")) {
  if (!file.endsWith(".mjs") && !["index.html","account.html"].includes(file)) continue;
  const path = "dist/" + file;
  let content = await readFile(path, "utf8");
  if (file.endsWith(".mjs")) {
    content = content.replace(
      /(from\s*["'])(\.[^"']+\.m?js)(["'])/g,
      `$1$2?v=${version}$3`,
    );
    content = content.replace(
      /(["'])(\.\/[^"'?]+\.(?:mjs|html))(["'])/g,
      `$1$2?v=${version}$3`,
    );
  } else
    content = content.replace(
      /((?:src|href)="[^"?]+\.(?:mjs|css))"/g,
      `$1?v=${version}"`,
    );
  await writeFile(path, content);
}
await writeFile("dist/trial.html", await readFile("dist/index.html", "utf8"));
console.log("Static app built in dist/ (Full evaluation and trial.html)");
