import test from "node:test";
import assert from "node:assert/strict";
import {
  detectPitch,
  pitchInfo,
  midiToHz,
  midiLabel,
  VocalRangeTracker,
  fittingTranspositions,
} from "../src/pitch.mjs";
const signal = (hz, rate = 48000, harmonic = false) =>
  Float32Array.from(
    { length: 4096 },
    (_, i) =>
      0.2 * Math.sin((2 * Math.PI * hz * i) / rate) +
      (harmonic ? 0.35 * Math.sin((4 * Math.PI * hz * i) / rate) : 0),
  );
test("pitch estimator follows known fundamentals across a vocal range at 44.1/48 kHz", () => {
  for (const rate of [44100, 48000])
    for (const hz of [55, 65.406, 110, 220, 440, 880, 1046.5, 1760, 2093]) {
      const p = detectPitch(signal(hz, rate), rate);
      assert.ok(p, `${hz} detected`);
      assert.ok(Math.abs(1200 * Math.log2(p.hz / hz)) < 8, `${hz}: ${p.hz}`);
    }
});
test("harmonics do not replace a supported fundamental", () => {
  for (const hz of [110, 220, 330])
    assert.ok(
      Math.abs(detectPitch(signal(hz, 48000, true), 48000).hz - hz) < 2,
    );
});
test("silence, quiet audio, DC and deterministic noise do not become notes", () => {
  let seed = 3;
  const noise = Float32Array.from({ length: 4096 }, () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 4294967296 - 0.5) * 0.5;
  });
  for (const samples of [
    new Float32Array(4096),
    new Float32Array(4096).fill(0.1),
    signal(440).map((v) => v * 0.001),
    noise,
  ])
    assert.equal(detectPitch(samples, 48000), null);
});
test("range records only held notes and resets on silence", () => {
  const tracker = new VocalRangeTracker(350),
    p = detectPitch(signal(220), 48000);
  assert.equal(tracker.update(p, 0), false);
  assert.equal(tracker.update(p, 349), false);
  assert.equal(tracker.low, null);
  assert.equal(tracker.update(p, 350), true);
  assert.equal(tracker.low, 57);
  tracker.update(null, 400);
  tracker.update({ ...p, midi: 80 }, 500);
  assert.equal(tracker.high, 57);
  tracker.update({ ...p, midi: 80 }, 900);
  assert.equal(tracker.high, 80);
  tracker.reset();
  assert.equal(tracker.low, null);
});
test("note conversion and fitting keys respect full melody range", () => {
  assert.equal(pitchInfo(440).note, "A4");
  assert.equal(midiLabel(60), "C4");
  assert.equal(midiToHz(69), 440);
  assert.equal(pitchInfo(-1), null);
  assert.deepEqual(fittingTranspositions(60, 72, 57, 69), [-3]);
  assert.deepEqual(fittingTranspositions(48, 84, 60, 72), []);
  assert.deepEqual(fittingTranspositions(72, 60, 60, 80), []);
});
