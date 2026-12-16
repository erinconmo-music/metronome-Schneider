import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import {
  normalizeTranscript,
  compareReference,
  transcriptDocument,
} from "../src/lyrics-pilot-core.mjs";
import { documentText } from "../src/rich-document.mjs";
import { RichChart } from "../src/rich-chart.mjs";
import { setupLyricsPilot } from "../src/lyrics-pilot.mjs";
import { chartData } from "../src/validation.mjs";
function segment(text, start = 0) {
  const words = text.split(" ");
  return {
    start,
    end: start + words.length,
    words: words.map((word, i) => ({
      word,
      start: start + i,
      end: start + i + 0.8,
      probability: 0.8,
    })),
  };
}
const fixture = () =>
  normalizeTranscript({
    model: "test-only",
    language: "es",
    segments: [
      segment("Grande es tu amoor", 1),
      segment("Hoy cantamos algo diferente", 6),
      segment("Grande es tu amoor", 11),
    ],
  });
test("reference correction retains every repeated word, timestamps, live phrase and order", () => {
  const raw = fixture(),
    original = structuredClone(raw);
  const result = compareReference(
    raw,
    "Grande es tu amor\nCaminamos juntos hacia la luz",
  );
  assert.equal(result.segments.length, 3);
  assert.equal(result.segments[0].text, "Grande es tu amor");
  assert.equal(result.segments[2].text, "Grande es tu amor");
  assert.equal(result.segments[1].text, "Hoy cantamos algo diferente");
  assert.deepEqual(
    result.segments.flatMap((s) => s.words.map((w) => [w.start, w.end])),
    raw.segments.flatMap((s) => s.words.map((w) => [w.start, w.end])),
  );
  assert.equal(result.comparison.changed, 2);
  assert.deepEqual(raw, original);
  assert.equal(result.segments.flatMap((s) => s.words).length, 12);
});
test("wrong reference never inserts lyrics, erases repeats or rewrites spontaneous material", () => {
  const raw = fixture(),
    result = compareReference(
      raw,
      "Una canción completamente diferente para bailar al sol",
    );
  assert.deepEqual(
    result.segments.map((s) => s.text),
    raw.segments.map((s) => s.text),
  );
  assert.equal(result.comparison.changed, 0);
  assert.throws(
    () => normalizeTranscript({ segments: [segment("hola mundo", -1)] }),
    /Tiempos/,
  );
  const bad = segment("hola mundo", 1);
  bad.words[1].start = 0;
  assert.throws(() => normalizeTranscript({ segments: [bad] }));
});
test("document includes all timed chords, including several on one word and instrumental gaps", () => {
  const raw = fixture(),
    chords = [
      { start: 0, end: 1, chord: "C" },
      { start: 1.05, end: 1.1, chord: "Dm7" },
      { start: 1.1, end: 1.2, chord: "G7" },
      { start: 1.2, end: 2, chord: "Cmaj7" },
      { start: 5.5, end: 6, chord: "F" },
      { start: 18, end: 20, chord: "Am" },
    ];
  const doc = transcriptDocument(raw, chords),
    runs = doc.flatMap((p) => p.flatMap((r) => r.runs));
  assert.deepEqual(
    runs.filter((r) => r.chord).map((r) => r.chord),
    chords.map((c) => c.chord),
  );
  assert.equal(documentText(doc).match(/Grande/g).length, 2);
  assert.match(documentText(doc), /Hoy cantamos algo diferente/);
  assert.throws(
    () => transcriptDocument(raw, Array(10001).fill(chords[0])),
    /Demasiados/,
  );
});
test("pilot runs job -> reference -> chart append, editing and undo without losing existing pages", async () => {
  const dom = new JSDOM(
    '<div id="editor"></div><section id="host"><div class="chart-workspace"></div></section>',
    { url: "http://127.0.0.1:4338/" },
  );
  const old = {
    window: globalThis.window,
    document: globalThis.document,
    getSelection: globalThis.getSelection,
    fetch: globalThis.fetch,
    prompt: globalThis.prompt,
  };
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.getSelection = () => dom.window.getSelection();
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  let uploads = 0;
  const raw = fixture();
  globalThis.fetch = async (url, options = {}) => {
    if (url === "/api/lyrics/health")
      return {
        ok: true,
        json: async () => ({ local: true, token: "test-only" }),
      };
    if (url === "/api/lyrics/jobs") {
      uploads++;
      assert.equal(options.method, "POST");
      return { ok: true, json: async () => ({ id: "test-job" }) };
    }
    if (url === "/api/lyrics/jobs/test-job")
      return { ok: true, json: async () => ({ state: "done", result: raw }) };
    if (String(url).includes("lrclib.net/api/search"))
      return new Response(
        JSON.stringify([
          {
            id: 1,
            trackName: "Grande",
            artistName: "Autor",
            duration: 20,
            plainLyrics: "Grande es tu amor",
          },
        ]),
      );
    throw Error("Unexpected URL " + url);
  };
  try {
    const track = {
      id: "a",
      name: "Grande - Autor.mp3",
      blob: new Blob(["test fixture only"]),
      analysis: { chords: [{ start: 1, end: 3, chord: "C" }] },
      chart: {
        text: "Mi chart previo",
        key: "C",
        shift: 0,
        notation: "american",
        scores: [],
      },
    };
    const c = track.chart,
      editor = new RichChart(
        document.querySelector("#editor"),
        () => c,
        () => {},
        () => {},
      );
    editor.load(track.id);
    setupLyricsPilot(
      {
        current: () => track,
        buffer: () => ({ duration: 20 }),
        trial: false,
        editor,
        save: () => {},
        seek: async () => {},
      },
      document.querySelector("#host"),
    );
    const panel = document.querySelector(".lyrics-pilot");
    const button = (label) =>
      [...panel.querySelectorAll("button")].find(
        (b) => b.textContent === label,
      );
    await button("Transcribir canción").onclick();
    assert.equal(uploads, 1);
    assert.equal(panel.querySelectorAll(".lyrics-pilot-line").length, 3);
    await panel.querySelector("form").onsubmit({ preventDefault() {} });
    panel.querySelector(".lyrics-pilot-results button").click();
    await button("Enviar a Chart Studio").onclick();
    assert.equal(c.document.length, 2);
    assert.match(editor.text(), /Mi chart previo/);
    assert.equal(editor.text().match(/Grande/g).length, 2);
    assert.equal(c.lyricsPilot.reference.id, 1);
    const anchor = editor.pages.querySelector(".manual-chord");
    assert.ok(anchor);
    editor.editChord(anchor);
    const dialog = document.querySelector(".chart-chord-dialog");
    dialog.querySelector("input").value = "<script>";
    dialog.querySelector("form").onsubmit({ preventDefault() {} });
    assert.match(dialog.querySelector('[role="alert"]').textContent, /válido/);
    dialog.querySelector("input").value = "Dm7";
    dialog.querySelector("form").onsubmit({ preventDefault() {} });
    assert.equal(document.querySelector(".chart-chord-dialog"), null);
    assert.match(editor.text(), /Dm7/);
    editor.travel(-1);
    assert.match(editor.text(), /C/);
    editor.travel(-1);
    assert.equal(editor.text(), "Mi chart previo");
    assert.equal(
      chartData(c).lyricsPilot.reference.url,
      "https://lrclib.net/api/get/1",
    );
  } finally {
    Object.assign(globalThis, old);
    dom.window.close();
  }
});

test("real Whisper word-boundary spill preserves timestamps and repetitions without rejecting the song", () => {
  const original = {
    segments: [
      {
        start: 37.42,
        end: 40.1,
        words: [
          { word: "Cantar", start: 37.199999999999996, end: 37.9 },
          { word: "siempre", start: 38, end: 40.4 },
        ],
      },
    ],
  };
  const result = normalizeTranscript(original);
  assert.equal(result.segments[0].start, 37.199999999999996);
  assert.equal(result.segments[0].end, 40.4);
  assert.deepEqual(
    result.segments[0].words.map((w) => [w.start, w.end]),
    original.segments[0].words.map((w) => [w.start, w.end]),
  );
  assert.throws(
    () =>
      normalizeTranscript({
        segments: [
          {
            start: 0,
            end: 3,
            words: [{ word: "Fuera", start: -0.01, end: 1 }],
          },
        ],
      }),
    /Palabra/,
  );
});
