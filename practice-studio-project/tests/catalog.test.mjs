import test from "node:test";
import assert from "node:assert/strict";
import {
  readCatalog,
  filterCatalog,
  lacuerdaSearchURL,
} from "../src/catalog.mjs";
const base = "https://studio.example/practice-studio/";
const entry = {
  id: "own-1",
  title: "Ejercicio original",
  artist: "worshipStudioLab",
  format: "lead-sheet",
  published: "2026-12-04",
  key: "C",
  url: "./content/original.pdf",
};
test("catalog bounds and validates publications and rejects unsafe or ambiguous links", () => {
  const rows = readCatalog([entry], base);
  assert.equal(rows[0].url, base + "content/original.pdf");
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,hi",
    "http://evil.example/a",
    "https://name:password@evil.example/",
  ])
    assert.throws(() => readCatalog([{ ...entry, url }], base));
  assert.throws(() => readCatalog([entry, entry], base));
  assert.throws(() => readCatalog([{ ...entry, format: "fake" }], base));
  assert.deepEqual(readCatalog([], base), []);
});
test("catalog filters artist, month and format without fabricating matches", () => {
  const rows = readCatalog([entry], base);
  assert.equal(
    filterCatalog(rows, {
      query: "worship",
      month: "2026-12",
      format: "lead-sheet",
    }).length,
    1,
  );
  assert.equal(filterCatalog(rows, { format: "full-chart" }).length, 0);
  const u = new URL(lacuerdaSearchURL("Canto & gracia"));
  assert.equal(u.hostname, "acordes.lacuerda.net");
  assert.equal(u.searchParams.get("exp"), "Canto & gracia");
});
