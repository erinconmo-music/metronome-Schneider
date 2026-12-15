import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { setupMusicLab } from "../src/music-lab.mjs";
test("music tools mount independently of a song and produce voiced chords and a local service request", async () => {
  const dom = new JSDOM("<header><nav></nav></header><body></body>", {
    url: "https://studio.example/",
  });
  const old = {};
  for (const key of [
    "document",
    "window",
    "MutationObserver",
    "location",
    "fetch",
    "cancelAnimationFrame",
  ])
    old[key] = globalThis[key];
  Object.assign(globalThis, {
    document: dom.window.document,
    window: dom.window,
    MutationObserver: dom.window.MutationObserver,
    location: dom.window.location,
    cancelAnimationFrame: () => {},
    fetch: async () => ({
      ok: true,
      text: () => readFile(new URL("../src/lab.html", import.meta.url), "utf8"),
    }),
  });
  try {
    await setupMusicLab({
      current: () => null,
      settings: () => ({}),
      tracks: () => [],
      download() {},
    });
    const $ = (id) => document.getElementById(id);
    assert.equal($("lab-keyboard").children.length, 25);
    assert.equal($("lab-chord-library").children.length, 26);
    assert.equal($("lab-quality").value,"major");
    assert.equal($("lab-scale-mode").options.length,21);
    $("lab-scale-mode").value="dorian";$("lab-scale-harmony").value="sevenths";
    $("lab-scale-mode").dispatchEvent(new dom.window.Event("change"));
    assert.match($("lab-scale").textContent,/Cm7/);assert.match($("lab-scale").textContent,/F7/);
    assert.equal(document.querySelector('.piano-credit'),null);
    $("lab-quality").value = "maj7";
    $("lab-quality").dispatchEvent(new dom.window.Event("change"));
    $("lab-inversion").value = "1";
    $("lab-inversion").dispatchEvent(new dom.window.Event("change"));
    assert.equal($("lab-chord-name").value, "Cmaj7/E");
    assert.equal($("lab-chord-notes").textContent, "E4 · G4 · B4 · C5");
    $("lab-chord-octave").value="3";
    $("lab-chord-octave").dispatchEvent(new dom.window.Event("change"));
    assert.equal($("lab-chord-notes").textContent,"E3 · G3 · B3 · C4");
    document.querySelector('[data-lab="chords"]').click();
    assert.equal($("lab-piano").hidden, true);
    assert.equal($("lab-chords").hidden, false);
    $("service-song").value = "Ejercicio propio";
    $("service-artist").value = "Prueba";
    $("service-form").dispatchEvent(
      new dom.window.Event("submit", { cancelable: true }),
    );
    assert.match($("service-summary").value, /USD 4,99/);
    assert.match($("service-summary").value, /No se ha enviado ni cobrado/);
    assert.equal($("service-result").hidden, false);
    $("lab-song-tempo").click();
    assert.match($("lab-metro-status").textContent, /Importa y analiza/);
  } finally {
    dom.window.close();
    for (const [key, val] of Object.entries(old)) {
      if (val === undefined) delete globalThis[key];
      else globalThis[key] = val;
    }
  }
});
