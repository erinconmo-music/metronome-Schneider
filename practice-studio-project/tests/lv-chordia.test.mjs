import test from "node:test";
import assert from "node:assert/strict";
import {
  fromHarte,
  normalizeLVChords,
  estimateKeyFromChords,
  activeChordIndex,
  preserveCorrections,
} from "../src/lv-chord-adapter.mjs";
import { prepareAnalysisPCM } from "../src/analysis-pcm.mjs";
import { analysisData } from "../src/validation.mjs";
test("LV adapter retains inversions, extensions and unknown without inventing altered dominants", () => {
  for (const [raw, chord] of [
    ["C:maj/3", "C/E"],
    ["C:min/b3", "Cm/Eb"],
    ["D:maj/5", "D/A"],
    ["C:maj/b7", "C/Bb"],
    ["F#:min/2", "F#m/G#"],
    ["C:hdim7", "Cm7b5"],
    ["C:13", "C13"],
    ["C:sus4(b7)", "C7sus4"],
    ["N", "N"],
    ["C:7(b9)", "N"],
  ])
    assert.equal(fromHarte(raw), chord, raw);
});
test("LV keeps sub-beat timings, clips final DSP frame and joins only identical adjacent labels", () => {
  const c = normalizeLVChords(
    [
      [0, 0.27, "C:maj"],
      [0.27, 0.53, "C:maj"],
      [0.53, 0.61, "C:maj/3"],
      [0.61, 1.1, "N"],
    ],
    1,
  );
  assert.deepEqual(
    c.map((c) => [c.start, c.end, c.chord]),
    [
      [0, 0.53, "C"],
      [0.53, 0.61, "C/E"],
      [0.61, 1, "N"],
    ],
  );
  assert.ok(c.every((c) => c.confidence === null));
  assert.equal(activeChordIndex(c, 0.535), 1);
  assert.equal(activeChordIndex(c, 1), -1);
});
test("malformed model rows cannot inject labels or invalid times", () => {
  const c = normalizeLVChords(
    [
      [NaN, 1, "C:maj"],
      [0, -1, "C:maj"],
      [0, 1, "<script>"],
      [0.5, 2, "G:maj"],
      [3, 4, "C:maj"],
    ],
    2,
  );
  assert.deepEqual(
    c.map((c) => c.chord),
    ["N"],
  );
});
test("key derives from duration-weighted LV output and remains unknown for a single chord", () => {
  const c = normalizeLVChords(
    [
      [0, 4, "C:maj"],
      [4, 8, "F:maj"],
      [8, 12, "G:maj"],
      [12, 16, "A:min"],
    ],
    16,
  );
  assert.equal(estimateKeyFromChords(c).key, "C");
  assert.equal(estimateKeyFromChords(c.slice(0, 1)).key, null);
});
test("manual corrections survive reanalysis and persistence without fake confidence", () => {
  const old = {
    chords: [
      {
        start: 0,
        end: 1,
        chord: "C7(b9)",
        originalChord: "C7",
        label: "C:7",
        edited: true,
        confidence: null,
      },
    ],
  };
  const merged = preserveCorrections(old, { chords: [], bpm: 90 });
  assert.equal(merged.chords, old.chords);
  assert.equal(merged.bpm, 90);
  assert.equal(merged.correctionsPreserved, true);
  const saved = analysisData(
    { ...merged, source: "lv-chordia-v1", status: "ready" },
    1,
  );
  assert.equal(saved.source, "lv-chordia-v1");
  assert.equal(saved.chords[0].originalChord, "C7");
  assert.equal(saved.chords[0].edited, true);
  assert.equal(saved.chords[0].confidence, null);
});
test("analysis downmixes channels, validates samples and uses exact 22050Hz output length", async () => {
  const buffer = {
    sampleRate: 22050,
    length: 2,
    numberOfChannels: 2,
    getChannelData: (i) => new Float32Array(i ? [1, -1] : [0.5, 0.5]),
  };
  assert.deepEqual([...(await prepareAnalysisPCM(buffer))], [0.75, -0.25]);
  await assert.rejects(() =>
    prepareAnalysisPCM({
      ...buffer,
      getChannelData: () => new Float32Array([Infinity, 0]),
    }),
  );
  let args, rate;
  class Offline {
    constructor(...values) {
      args = values;
    }
    createBufferSource() {
      return { connect() {}, start() {} };
    }
    createBuffer(_c, _n, r) {
      rate = r;
      return { copyToChannel() {} };
    }
    async startRendering() {
      return { getChannelData: () => new Float32Array(args[1]) };
    }
  }
  await prepareAnalysisPCM(
    {
      ...buffer,
      sampleRate: 48000,
      length: 48000,
      getChannelData: () => new Float32Array(48000),
    },
    Offline,
  );
  assert.deepEqual(args, [1, 22050, 22050]);
  assert.equal(rate, 48000);
});
