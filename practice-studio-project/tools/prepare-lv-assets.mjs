import { WASM_BASE64, SHA256 } from "../src/vendor/wls-soxr/wasm-base64.mjs";
import { mkdir, readFile, writeFile, cp } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fromHarte } from "../src/lv-chord-adapter.mjs";
import { ARTIFACTS } from "../src/vendor/lv-chordia/artifacts.js";
const cache = new URL("../.data/lv-assets/", import.meta.url);
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
async function asset(file, descriptor) {
  const target = new URL(file, cache);
  try {
    const data = await readFile(target);
    if (digest(data) === descriptor.sha256) return data;
  } catch {}
  const response = await fetch(descriptor.url, {
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok) throw Error(`LV asset ${file}: HTTP ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (digest(data) !== descriptor.sha256)
    throw Error(`LV asset integrity mismatch: ${file}`);
  await mkdir(new URL("./", target), { recursive: true });
  await writeFile(target, data);
  return data;
}
export async function prepareLVAssets() {
  console.log(
    "Preparing verified WorshipStudioLab assets (cached after first build)…",
  );
  await asset("lv_chordia.onnx", ARTIFACTS.model);
  const vocabulary = JSON.parse(await asset("chords.json", ARTIFACTS.chords));
  if (vocabulary.length !== 301 || vocabulary.some(c => c.name !== "N" && fromHarte(c.name) === "N")) throw Error("Incomplete WLS chord vocabulary mapping");
  const manifest = JSON.parse(
    await asset("dsp/manifest.json", ARTIFACTS.dspIndex),
  );
  let cursor = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (cursor < manifest.entries.length) {
        const entry = manifest.entries[cursor++];
        if (!/^plan-\d{2}\.json$/.test(entry.file))
          throw Error("Unexpected LV DSP filename");
        const metadataURL = new URL(entry.file, ARTIFACTS.dspIndex.url).href;
        const metadata = JSON.parse(
          await asset("dsp/" + entry.file, {
            url: metadataURL,
            sha256: entry.metadataSha256,
          }),
        );
        if (!/^plan-\d{2}\.bin$/.test(metadata.dataFile))
          throw Error("Unexpected LV kernel filename");
        await asset("dsp/" + metadata.dataFile, {
          url: new URL(metadata.dataFile, metadataURL).href,
          sha256: entry.sha256,
        });
      }
    }),
  );
  const output = new URL("../dist/vendor/lv-chordia/assets/", import.meta.url);
  await mkdir(output, { recursive: true });
  await cp(cache, output, { recursive: true });
  const wasm = Buffer.from(WASM_BASE64,"base64");
  if(digest(wasm)!==SHA256)throw Error("WorshipStudioLab resampler integrity mismatch");
  await writeFile(new URL("soxr.wasm",output),wasm);
  const source = JSON.parse(await readFile(new URL("../src/vendor/wls-soxr/source.json",import.meta.url),"utf8"));
  const sourceBytes=await asset("soxr-source.tar.gz",source);
  await writeFile(new URL("../dist/vendor/wls-soxr/soxr-source.tar.gz",import.meta.url),sourceBytes);
  await cp(new URL("./rebuild-soxr.mjs",import.meta.url),new URL("../dist/vendor/wls-soxr/rebuild-soxr.mjs",import.meta.url));
  const ortRoot = new URL("../node_modules/onnxruntime-web/", import.meta.url);
  const ortOut = new URL("../dist/vendor/ort/", import.meta.url);
  await mkdir(ortOut, { recursive: true });
  for (const name of [
    "ort.wasm.min.mjs",
    "ort-wasm-simd-threaded.mjs",
    "ort-wasm-simd-threaded.wasm",
  ])
    await cp(new URL("dist/" + name, ortRoot), new URL(name, ortOut));
  await cp(
    new URL("../src/vendor/lv-chordia/source/ort-LICENSE", import.meta.url),
    new URL("LICENSE", ortOut),
  );
  console.log(
    "WorshipStudioLab: verified model, DSP tables and rebuilt resampler are ready.",
  );
}
