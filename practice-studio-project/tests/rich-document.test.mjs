import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeDocument,
  migrateDocument,
  documentText,
  documentXML,
} from "../src/rich-document.mjs";
import { chartData } from "../src/validation.mjs";
test("legacy charts migrate without losing syllables, emphasis or chord roots", () => {
  const doc = migrateDocument("{comment: Verso 1}\n[C]**Ho**la [G]mundo");
  assert.match(documentText(doc), /Verso 1/);
  assert.match(documentText(doc), /Hola mundo/);
  const runs = doc.flatMap((p) => p.flatMap((x) => x.runs));
  assert.deepEqual(
    runs.filter((r) => r.chord).map((r) => r.chord),
    ["C", "G"],
  );
  assert.equal(runs.find((r) => r.text === "Ho").bold, true);
});
test("document validation bounds text and strips unsupported attributes and chords", () => {
  const doc = normalizeDocument([
    [
      {
        align: "evil",
        runs: [
          {
            text: "x".repeat(110000),
            chord: "<script>",
            html: "bad",
            bold: true,
          },
        ],
      },
    ],
  ]);
  assert.equal(doc[0][0].runs[0].text.length, 100000);
  assert.equal(doc[0][0].align, "left");
  assert.equal(doc[0][0].runs[0].chord, "");
  assert.equal(doc[0][0].runs[0].html, undefined);
  assert.deepEqual(chartData({ document: doc }).document, doc);
});
test("TXT exports readable chord lines, transposition and page boundaries", () => {
  const doc = [
    [{ runs: [{ text: "Hola", chord: "C" }] }],
    [{ runs: [{ text: "Final", chord: "G" }] }],
  ];
  assert.equal(
    documentText(doc, { shift: 1, notation: "american" }),
    "C#\nHola\n\f\nG#\nFinal",
  );
});
test("DOCX XML preserves alignment, formatting, pages and escapes untrusted text", () => {
  const xml = documentXML(
    [
      [
        {
          align: "center",
          runs: [
            { text: "<script>&", bold: true, underline: true, chord: "C" },
          ],
        },
      ],
      [],
    ],
    { shift: 1 },
  );
  assert.match(xml, /w:jc w:val="center"/);
  assert.match(xml, /&lt;script&gt;&amp;/);
  assert.match(xml, /w:b\//);
  assert.match(xml, /w:u /);
  assert.match(xml, /C#/);
  assert.match(xml, /w:type="page"/);
  assert.doesNotMatch(xml, /<script>/);
});
