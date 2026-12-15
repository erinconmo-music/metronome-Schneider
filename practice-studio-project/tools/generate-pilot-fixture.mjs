// Original synthetic QA signal, not a recording or a published-song benchmark.
import { mkdir, writeFile } from "node:fs/promises";
import { wav } from "../src/core.mjs";
const rate = 48000,
  seconds = 48;
const progression = [
  ["C", [48, 60, 64, 67]],
  ["F", [41, 53, 57, 60]],
  ["G7", [43, 55, 59, 62, 65]],
  ["Am7", [45, 57, 60, 64, 67]],
  ["Dm7", [38, 50, 53, 57, 60]],
  ["G7", [43, 55, 59, 62, 65]],
  ["C/E", [40, 60, 64, 67]],
  ["Cmaj7", [48, 60, 64, 67, 71]],
];
const samples = new Float32Array(rate * seconds);
for (let i = 0; i < samples.length; i++) {
  const t = i / rate,
    segment = Math.floor(t / 6),
    local = t % 6,
    env = Math.min(1, local / 0.025, (6 - local) / 0.06),
    pulse = t % (60 / 90);
  for (const [j, midi] of progression[segment][1].entries()) {
    const f = 440 * 2 ** ((midi - 69) / 12),
      a = j ? 0.06 : 0.12;
    samples[i] +=
      a *
      env *
      (Math.sin(2 * Math.PI * f * t) +
        0.18 * Math.sin(4 * Math.PI * f * t) +
        0.07 * Math.sin(6 * Math.PI * f * t)) *
      (0.6 + 0.4 * Math.exp(-pulse * 8));
  }
  samples[i] +=
    0.12 * Math.exp(-pulse * 90) * Math.sin(2 * Math.PI * 150 * pulse);
}
const blob = wav({
  numberOfChannels: 1,
  sampleRate: rate,
  length: samples.length,
  getChannelData: () => samples,
});
await mkdir(".data", { recursive: true });
await writeFile(
  ".data/LV-pilot-original-48k.wav",
  Buffer.from(await blob.arrayBuffer()),
);
await writeFile(
  ".data/LV-pilot-reference.json",
  JSON.stringify(
    {
      kind: "original synthetic QA, not accuracy benchmark",
      bpm: 90,
      duration: seconds,
      expected: progression.map(([chord], i) => ({
        start: i * 6,
        end: (i + 1) * 6,
        chord,
      })),
    },
    null,
    2,
  ),
);
console.log("Original 48 kHz / 48 s fixture generated in .data/");
