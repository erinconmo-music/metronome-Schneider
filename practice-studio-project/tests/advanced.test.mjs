import { test } from "node:test";
import assert from "node:assert/strict";
import {
  transposeChord,
  chordLabel,
  expandBeats,
  navigateMarker,
  anchorLyrics,
} from "../src/chart-format.mjs";
import { analysisData, chartData } from "../src/validation.mjs";
test("all twelve semitones and slash bass transpose consistently", () => {
  const notes = [
    "C",
    "C#",
    "D",
    "D#",
    "E",
    "F",
    "F#",
    "G",
    "G#",
    "A",
    "A#",
    "B",
  ];
  for (let i = 0; i < 12; i++)
    assert.equal(
      transposeChord("Cmaj7/G", i),
      notes[i] + "maj7/" + notes[(7 + i) % 12],
    );
  assert.equal(transposeChord("Dbm/Ab", -1), "Cm/G");
});
test("notation supports Nashville, Roman, solfege, French and German", () => {
  assert.equal(chordLabel("Am", { key: "C", notation: "nashville" }), "6m");
  assert.equal(chordLabel("Dm7", { key: "C", notation: "roman" }), "ii7");
  assert.equal(chordLabel("C#maj7", { notation: "solfege" }), "Do♯maj7");
  assert.equal(chordLabel("D", { notation: "french" }), "Ré");
  assert.equal(chordLabel("B", { notation: "german" }), "H");
  assert.equal(chordLabel("N"), "N.C.");
});
test("aligned click divides, doubles and shifts the detected beat map", () => {
  assert.deepEqual(expandBeats([0.1, 0.6, 1.1, 1.6], 0.5), [0.1, 1.1]);
  assert.deepEqual(expandBeats([0, 1, 2], 2), [0, 0.5, 1, 1.5, 2]);
  assert.deepEqual(expandBeats([0, 1, 2], 1, -0.5, 2), [0.5, 1.5]);
});
test("marker navigation wraps and sorts without altering source", () => {
  const marks = [{ at: 8 }, { at: 2 }, { at: 5 }];
  assert.equal(navigateMarker(marks, 5, 1).at, 8);
  assert.equal(navigateMarker(marks, 8, 1).at, 2);
  assert.equal(navigateMarker(marks, 2, -1).at, 8);
  assert.equal(marks[0].at, 8);
});
test("estimated chord anchors emphasize the corresponding syllable", () => {
  const text = anchorLyrics(
    [{ text: "canción", start: 0, end: 1 }],
    [
      { chord: "C", start: 0 },
      { chord: "G", start: 0.5 },
    ],
    () => ["can", "ción"],
  );
  assert.equal(text, "[C]**can**[G]**ción**");
});
test("analysis and chart backups reject unsafe values and active XML", () => {
  const a = analysisData(
    {
      bpm: 999,
      key: "<script>",
      beats: [3, -1, 1, 1, Infinity],
      chords: [{ start: 0, end: 1, chord: "<script>" }],
    },
    4,
  );
  assert.equal(a.bpm, 300);
  assert.deepEqual(a.beats, [1, 3]);
  assert.equal(a.chords.length, 0);
  const c = chartData({
    shift: 100,
    notation: "js",
    scores: [{ xml: '<!ENTITY x SYSTEM="file:///etc/passwd">' }],
  });
  assert.equal(c.shift, 12);
  assert.equal(c.notation, "american");
  assert.equal(c.scores.length, 0);
});

test("unknown analysis stays unknown and lyrics metadata is bounded on backup restore", () => {
  const a = analysisData(
    { bpm: null, key: null, chords: [], source: "browser-v1", status: "ready" },
    20,
  );
  assert.equal(a.bpm, null);
  assert.equal(a.key, null);
  const c = chartData({
    lyricsRecord: {
      id: 12,
      trackName: "Test",
      artistName: "Artist",
      duration: 10,
      plainLyrics: "x".repeat(100000),
    },
    keySource: "analysis",
  });
  assert.equal(c.lyricsRecord.plainLyrics.length, 95000);
  assert.equal(c.keySource, "analysis");
  assert.equal(chartData({ lyricsRecord: { id: -1 } }).lyricsRecord, undefined);
});
