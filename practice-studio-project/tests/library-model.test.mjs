import test from "node:test";
import assert from "node:assert/strict";
import {
  SAMPLE_SONGS,
  exploreSongs,
  sampleChart,
  youtubeReference,
  readSetlists,
} from "../src/library-model.mjs";
import { documentText } from "../src/rich-document.mjs";
test("song explorer combines all filters, folds accents and leaves source order intact", () => {
  const items = [...SAMPLE_SONGS];
  assert.equal(
    exploreSongs(items, {
      query: "quietúd",
      key: "D",
      format: "lead-sheet",
      instrumentation: "Piano y voz",
      artist: "worshipStudioLab",
      genre: "Worship",
    })[0].id,
    "en-quietud",
  );
  assert.equal(
    exploreSongs(items, { key: "D", format: "full-chart" }).length,
    0,
  );
  assert.equal(
    exploreSongs(items, { sort: "title" })[0].title,
    "Camino de paz",
  );
  assert.deepEqual(items, SAMPLE_SONGS);
});
test("reference links accept only canonical HTTPS YouTube videos without credentials", () => {
  assert.equal(
    youtubeReference("https://youtu.be/abcdefghijk?si=tracking"),
    "https://www.youtube.com/watch?v=abcdefghijk",
  );
  for (const url of [
    "javascript:alert(1)",
    "https://youtube.com.evil.test/watch?v=abcdefghijk",
    "http://youtube.com/watch?v=abcdefghijk",
    "https://user:pass@youtube.com/watch?v=abcdefghijk",
    "https://youtube.com/watch?v=bad",
  ])
    assert.equal(youtubeReference(url), null);
});
test("setlists bound persisted input and sample charts include transposable original music", () => {
  assert.deepEqual(
    readSetlists([
      { id: "1", name: " Ensayo ", songs: ["a", "a", null] },
      null,
    ]),
    [{ id: "1", name: "Ensayo", songs: ["a"] }],
  );
  const c = sampleChart(SAMPLE_SONGS[0]);
  assert.match(documentText(c.document), /Hoy comienza/);
  assert.match(
    documentText(c.document, { key: "C", shift: 1, notation: "american" }),
    /C#/,
  );
});
