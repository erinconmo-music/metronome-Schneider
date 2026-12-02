import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readChart,
  writeChart,
  editText,
  putChord,
} from "../src/chart-document.mjs";
test("visual charts preserve section labels and selected syllable chord anchors on round trip", () => {
  const model = readChart(
    "{comment: Verso 2}\n[C]**Can**to con [G/B]**fe**\n{comment: Puente 1}\n[A]**Hoy**",
  );
  assert.equal(model[0].text, "Canto con fe");
  assert.deepEqual(model[0].anchors, [
    { at: 0, end: 3, chord: "C" },
    { at: 10, end: 12, chord: "G/B" },
  ]);
  assert.deepEqual(readChart(writeChart(model)), model);
});
test("editing before a chord moves it and editing the anchored syllable removes stale anchor", () => {
  const [section] = readChart("[C]**can**to");
  editText(section, "Yo canto");
  assert.equal(section.anchors[0].at, 3);
  editText(section, "Yo vuelo");
  assert.equal(section.anchors.length, 0);
});
test("new manual anchors validate chord names and preserve literal pasted delimiters", () => {
  const [section] = readChart("Paz");
  putChord(section, 0, 3, "F#m7/C#");
  assert.match(writeChart([section]), /\[F#m7\/C#\]\*\*Paz\*\*/);
  assert.throws(() => putChord(section, 0, 1, "<script>"));
  section.text = "[hola] {texto}";
  section.anchors = [];
  section.bold = [];
  assert.equal(readChart(writeChart([section]))[0].text, "［hola］ ｛texto｝");
});

test("adjacent syllable chord anchors survive editor export and reload", () => {
  const model = readChart("[C]**can**[G]**ción**");
  const reloaded = readChart(writeChart(model));
  assert.equal(reloaded[0].text, "canción");
  assert.deepEqual(reloaded[0].anchors, model[0].anchors);
});
