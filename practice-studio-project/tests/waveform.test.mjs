import { test } from "node:test";
import assert from "node:assert/strict";
import { Waveform } from "../src/waveform.mjs";
import { canAddSong, isTrialPath } from "../src/edition.mjs";
test("wave navigation clamps coordinates, centers zoom and follows transport", () => {
  const wave = new Waveform({
    getBoundingClientRect: () => ({ left: 10, width: 100 }),
  });
  wave.duration = 120;
  wave.setZoom(4, 60);
  assert.equal(wave.start, 45);
  assert.equal(wave.at(-200), 45);
  assert.equal(wave.at(1000), 75);
  const view = wave.range(119);
  assert.equal(view.start, 90);
  assert.equal(view.span, 30);
  wave.setZoom(1, 119);
  assert.equal(wave.start, 0);
  assert.equal(wave.at(60), 60);
  wave.load(null);
  assert.equal(wave.duration, 0);
});
test("trial route and one-song import policy are explicit; Full preserves multiple songs", () => {
  assert.equal(isTrialPath("/practice-studio/trial.html"), true);
  assert.equal(isTrialPath("/practice-studio/index.html"), false);
  assert.equal(canAddSong(0, true), true);
  assert.equal(canAddSong(1, true), false);
  assert.equal(canAddSong(100, false), true);
});
