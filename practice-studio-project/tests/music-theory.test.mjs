import test from "node:test";
import assert from "node:assert/strict";
import {
  chordNotes,
  chordName,
  scaleChords,
  noteName,
  CHORD_TYPES,
} from "../src/music-theory.mjs";
test("chord voicings preserve pitch classes, ascending notes and inversion bass across all roots and types", () => {
  for (let root = 0; root < 12; root++)
    for (const [id, t] of Object.entries(CHORD_TYPES))
      for (let inv = 0; inv < t.intervals.length; inv++) {
        const n = chordNotes(root, id, inv);
        assert.equal(n.length, t.intervals.length);
        assert.ok(n.every((x, i) => !i || x > n[i - 1]));
        assert.deepEqual(
          [...new Set(n.map((x) => x % 12))].sort((a, b) => a - b),
          [...new Set(t.intervals.map((x) => (root + x) % 12))].sort(
            (a, b) => a - b,
          ),
        );
      }
  assert.deepEqual(chordNotes(0, "maj7", 1), [52, 55, 59, 60]);
  assert.equal(chordName(0, "maj7", 1), "Cmaj7/E");
  assert.equal(noteName(60), "C4");
  assert.throws(() => chordNotes(12));
  assert.throws(() => chordNotes(0, "fake"));
  assert.throws(() => chordNotes(0, "major", 3));
});
test("diatonic libraries match C major and A natural minor", () => {
  assert.deepEqual(
    scaleChords(0).map((c) => chordName(c.root, c.type)),
    ["C", "Dm", "Em", "F", "G", "Am", "Bdim"],
  );
  assert.deepEqual(
    scaleChords(9, true).map((c) => chordName(c.root, c.type)),
    ["Am", "Bdim", "C", "Dm", "Em", "F", "G"],
  );
});
