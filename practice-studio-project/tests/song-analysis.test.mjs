import test from "node:test";
import assert from "node:assert/strict";
import { estimateTempo } from "../src/song-analysis.mjs";
const rate = 11025;
function pulses(bpm, seconds = 24, offset = 0.17) {
  const samples = new Float32Array(Math.ceil(rate * seconds));
  for (let t = offset; t < seconds; t += 60 / bpm)
    for (
      let i = 0;
      i < rate * 0.06 && Math.round(t * rate) + i < samples.length;
      i++
    )
      samples[Math.round(t * rate) + i] +=
        0.8 *
        Math.exp(-i / (rate * 0.012)) *
        Math.sin((2 * Math.PI * 150 * i) / rate);
  return samples;
}
test("tempo estimates distinguish 90, 120 and 150 BPM and recover an off-grid start", () => {
  for (const bpm of [90, 120, 150]) {
    const result = estimateTempo(pulses(bpm), rate);
    assert.ok(result.bpm, `${bpm}: ${JSON.stringify(result)}`);
    assert.ok(Math.abs(result.bpm - bpm) < 1, `${bpm} received ${result.bpm}`);
    assert.ok(
      Math.abs(result.offset - 0.17) < 0.05,
      `${bpm} offset ${result.offset}`,
    );
    assert.ok(result.confidence > 0.7);
    assert.ok(result.alternatives.some((x) => Math.abs(x.bpm - bpm / 2) < 1));
  }
});
test("quiet eighth-note offbeats do not automatically double the main pulse", () => {
  const samples = pulses(90),
    quiet = pulses(180);
  for (let i = 0; i < samples.length; i++) samples[i] += quiet[i] * 0.15;
  const result = estimateTempo(samples, rate);
  assert.ok(Math.abs(result.bpm - 90) < 1, `${result.bpm}`);
});
test("tempo remains bounded for long music without dropping sparse onset intervals", () => {
  const result = estimateTempo(pulses(120, 720), rate);
  assert.ok(Math.abs(result.bpm - 120) < 1, `${result.bpm}`);
});
test("silence and stationary noise produce unknown tempo rather than defaults", () => {
  let seed = 8;
  const noise = Float32Array.from({ length: rate * 12 }, () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 4294967296 - 0.5) * 0.12;
  });
  for (const samples of [new Float32Array(rate * 12), noise])
    assert.equal(estimateTempo(samples, rate).bpm, null);
});
