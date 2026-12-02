import { test } from "node:test";
import assert from "node:assert/strict";
import {
  songQuery,
  rankLyrics,
  timedLines,
  lyricsChart,
} from "../src/lyrics.mjs";
test("filename search keeps title and artist but removes media decorations", () =>
  assert.equal(
    songQuery("CUAN GRANDE ES DIOS - En Espíritu y En Verdad Letra.mp3"),
    "CUAN GRANDE ES DIOS - En Espíritu y En Verdad",
  ));
test("matching favors correct title, artist and nearest duration, never unrelated song", () => {
  const base = {
    artistName: "Grupo Prueba",
    plainLyrics: "Texto de prueba",
    duration: 100,
  };
  const result = rankLyrics(
    [
      { ...base, id: 1, trackName: "Otra canción" },
      { ...base, id: 2, trackName: "Tema de prueba" },
      { ...base, id: 3, trackName: "Tema de prueba", duration: 200 },
    ],
    "Tema de prueba - Grupo Prueba",
    101,
  );
  assert.equal(result[0].id, 2);
  assert.equal(result[0].auto, true);
  assert.equal(result.find((x) => x.id === 1).auto, false);
  assert.equal(result.find((x) => x.id === 3).auto, false);
});
test("timed lyric imports retain every line, emphasize chord anchors and distinguish estimated positions", () => {
  const record = { syncedLyrics: "[00:02.00]Mi voz\n[00:04.00]canta hoy" };
  assert.deepEqual(timedLines(record, 8).rows, [
    { text: "Mi voz", start: 2 },
    { text: "canta hoy", start: 4 },
  ]);
  const chart = lyricsChart(
    record,
    [
      { start: 0, chord: "C" },
      { start: 4, chord: "G" },
    ],
    8,
    (w) => w.slice(0, 2),
  );
  assert.equal(chart.synchronized, true);
  assert.match(chart.text, /\[C\]\*\*Mi\*\*/);
  assert.match(chart.text, /\[G\]\*\*ca\*\*nta hoy/);
  assert.equal(timedLines({ plainLyrics: "Uno\nDos" }, 10).synchronized, false);
});

test("instrumental or empty catalog results cannot create an empty imported chart", () => {
  const rows = [
    {
      id: 1,
      trackName: "Tema",
      artistName: "Grupo",
      instrumental: true,
      plainLyrics: "",
    },
    { id: 2, trackName: "", artistName: "Grupo", plainLyrics: "Texto" },
  ];
  assert.deepEqual(rankLyrics(rows, "Tema Grupo", 100), []);
});
