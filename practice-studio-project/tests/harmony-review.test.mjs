import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { setupHarmonyReview } from "../src/harmony-review.mjs";
test("10,000 timed chords stay paginated; filtering, exact seeking, edits, undo and restore work", async () => {
  const previous = { document: globalThis.document, window: globalThis.window };
  const dom = new JSDOM("<body></body>");
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;
  dom.window.HTMLCanvasElement.prototype.getContext = () => null;
  let at = 0,
    saved = 0;
  const chords = Array.from({ length: 10000 }, (_, i) => ({
    start: i * 0.173,
    end: (i + 1) * 0.173,
    chord: i % 2 ? "G/B" : "Cmaj7",
    confidence: null,
  }));
  const track = {
    id: "many",
    name: "Prueba de densidad",
    duration: 1730,
    chart: { text: "Mi chart manual" },
    analysis: { chords },
  };
  try {
    const view = setupHarmonyReview({
      current: () => track,
      duration: () => 1730,
      position: () => at,
      running: () => false,
      seek: async (value) => {
        at = value;
      },
      togglePlay: async () => {},
      label: (c) => c,
      save: () => saved++,
    });
    const dialog = document.querySelector("dialog");
    dialog.showModal = () => dialog.setAttribute("open", "");
    view.open();
    assert.equal(dialog.querySelectorAll("ol li").length, 25);
    assert.match(dialog.textContent, /400 · 10000 cambios/);
    const input = dialog.querySelector("input[type=search]");
    input.value = "G/B";
    input.oninput();
    assert.match(dialog.textContent, /200 · 5000 cambios/);
    assert.equal(dialog.querySelectorAll("ol li").length, 25);
    dialog.querySelector("ol button").click();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(at, 0.173);
    const chord = dialog.querySelector("input[required]");
    chord.value = "G7(b9)/B";
    dialog
      .querySelector("form")
      .dispatchEvent(new dom.window.Event("submit", { cancelable: true }));
    assert.equal(track.analysis.chords[1].chord, "G7(b9)/B");
    assert.equal(track.analysis.chords[1].originalChord, "G/B");
    assert.equal(saved, 1);
    assert.equal(track.chart.text, "Mi chart manual");
    [...dialog.querySelectorAll("button")]
      .find((b) => b.textContent === "Deshacer corrección")
      .click();
    assert.equal(track.analysis.chords[1].chord, "G/B");
    assert.equal(saved, 2);
  } finally {
    dom.window.close();
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
