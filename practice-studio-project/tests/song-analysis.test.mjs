import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeSong,
  estimateTempo,
  analyzeHarmony,
} from "../src/song-analysis.mjs";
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
function progression() {
  const segments = [
      ["C", [48, 60, 64, 67]],
      ["F", [41, 53, 57, 60]],
      ["G", [43, 55, 59, 62]],
      ["Am", [45, 57, 60, 64]],
    ],
    seconds = 4,
    samples = new Float32Array(rate * seconds * segments.length);
  for (let block = 0; block < segments.length; block++)
    for (let i = 0; i < rate * seconds; i++) {
      const envelope = Math.min(
        1,
        i / (rate * 0.05),
        (rate * seconds - i) / (rate * 0.05),
      );
      for (const midi of segments[block][1])
        samples[block * rate * seconds + i] +=
          0.12 *
          envelope *
          Math.sin((2 * Math.PI * (440 * 2 ** ((midi - 69) / 12)) * i) / rate);
    }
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
test("harmonic segments preserve C F G Am and do not emit a chord every beat", () => {
  const { chords, key } = analyzeHarmony(progression(), rate);
  assert.deepEqual(
    chords.map((x) => x.chord.split("/")[0]),
    ["C", "F", "G", "Am"],
  );
  assert.ok(chords.every((x) => x.end - x.start >= 2));
  assert.equal(key, "C");
});
test("silence and stationary noise produce unknown tempo and harmony rather than defaults", () => {
  let seed = 8;
  const noise = Float32Array.from({ length: rate * 12 }, () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 4294967296 - 0.5) * 0.12;
  });
  for (const samples of [new Float32Array(rate * 12), noise]) {
    const result = analyzeSong(samples, rate);
    assert.equal(result.bpm, null);
    assert.deepEqual(result.chords, []);
    assert.equal(result.key, null);
  }
});
test("analysis validates bounds and reports progress", () => {
  assert.throws(() => analyzeSong([], rate));
  assert.throws(() => analyzeSong(new Float32Array(10), 48000));
  const progress = [];
  const result = analyzeSong(pulses(120, 8), rate, (x) => progress.push(x));
  assert.equal(progress.at(-1).percent, 100);
  assert.equal(result.estimated, true);
  assert.ok(result.beats.length > 5);
});

test("bass-aware inversion is reported without inventing a key from one chord", () => {
  const samples = Float32Array.from({ length: rate * 5 }, (_, i) =>
    [40, 60, 64, 67].reduce(
      (sum, midi, j) =>
        sum +
        (j ? 0.12 : 0.35) *
          Math.sin((2 * Math.PI * (440 * 2 ** ((midi - 69) / 12)) * i) / rate),
      0,
    ),
  );
  const result = analyzeHarmony(samples, rate);
  assert.equal(result.chords.length, 1);
  assert.equal(result.chords[0].chord, "C/E");
  assert.equal(result.key, null);
});

test("non-finite samples cannot become invented notes or chords", () => {
  const result = analyzeSong(new Float32Array(rate * 4).fill(Infinity), rate);
  assert.equal(result.bpm, null);
  assert.deepEqual(result.chords, []);
  assert.equal(result.key, null);
});
