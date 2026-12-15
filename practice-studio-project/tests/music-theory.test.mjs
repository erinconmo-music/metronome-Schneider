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
  assert.deepEqual(chordNotes(0, "maj7", 1), [64, 67, 71, 72]);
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

test('Greek and jazz modes harmonize all keys, retain modal sevenths and spell C minor with flats', async()=>{
 const {SCALE_MODES,scaleNames}=await import('../src/music-theory.mjs');assert.equal(Object.keys(SCALE_MODES).length,21);
 for(let root=0;root<12;root++)for(const mode of Object.keys(SCALE_MODES))for(const harmony of ['triads','sevenths']){
  const chords=scaleChords(root,mode,harmony);assert.equal(chords.length,7);for(const c of chords){assert.ok(CHORD_TYPES[c.type]);assert.ok(chordNotes(c.root,c.type).length>=3);}
 }
 assert.deepEqual(scaleNames(0,'minor'),['C','D','Eb','F','G','Ab','Bb']);
 assert.equal(scaleChords(0,'dorian','sevenths')[0].name,'Cm7');assert.equal(scaleChords(0,'dorian','sevenths')[3].name,'F7');
 assert.deepEqual(scaleNames(0,'altered'),['C','Db','Eb','E','Gb','Ab','Bb']);assert.equal(scaleChords(0,'altered','sevenths')[0].degree,'I7alt');
 assert.equal(scaleChords(0,'lydianDominant','sevenths')[0].name,'C7');assert.equal(scaleChords(0,'altered','sevenths')[0].name,'C7alt');
});
