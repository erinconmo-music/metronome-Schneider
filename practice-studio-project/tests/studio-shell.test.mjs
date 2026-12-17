import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { setupAdvanced } from "../src/advanced.mjs";
import { setupStudioShell } from "../src/studio-shell.mjs";
test("workspace transformation preserves every control ID, including empty analysis targets, and groups audio controls once", async () => {
  const root = new URL("../", import.meta.url),
    dom = new JSDOM(await readFile(new URL("src/index.html", root), "utf8"), {
      url: "https://studio.example/",
    });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.MutationObserver = dom.window.MutationObserver;
  globalThis.getSelection = () => dom.window.getSelection();
  const fetchBefore = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    text: () => readFile(new URL("src/advanced.html", root), "utf8"),
  });
  try {
    const ctx = {
      current: null,
      s: {},
      engine: { position: () => 0 },
      queueSave() {},
      status() {},
    };
    await setupAdvanced(ctx);
    const before = [...document.querySelectorAll("[id]")].map((n) => n.id);
    const shell = setupStudioShell();
    const after = [...document.querySelectorAll("[id]")].map((n) => n.id);
    assert.equal(after.length, new Set(after).size, "IDs cannot be duplicated");
    for (const id of before)
      assert.ok(document.getElementById(id), `lost control: ${id}`);
    assert.equal(
      document.querySelectorAll(".controls-grid>.control-disclosure").length,
      5,
    );
    assert.ok(
      document.querySelector(".control-disclosure[data-control=click] #metro"),
    );
    assert.ok(document.querySelector("header #chart-open"));
    assert.ok(document.querySelector("[data-control=click] #clickRate"));
    assert.ok(document.querySelector("[data-control=click] #clickOffset"));
    assert.ok(document.querySelector("[data-control=click] #download-click"));
    assert.equal(document.querySelector("#tempo-candidates").isConnected, true);
    assert.equal(
      document.querySelector(".track-notes #notes").isConnected,
      true,
    );
    assert.equal(document.querySelector("#seek").tabIndex, -1);
    assert.equal(document.querySelector("#seek").closest("label").hidden, true);
    const clickPanel=document.querySelector('[data-control="click"]');
    clickPanel.querySelector('summary').click();assert.equal(clickPanel.open,true);
    clickPanel.querySelector('summary').click();assert.equal(clickPanel.open,false);
    shell.refresh();
    document.querySelector("#metro").setAttribute("aria-pressed", "true");
    document.querySelector("#bpm-effective").value = "120 BPM";
    shell.refresh();
    assert.equal(
      document.querySelector("[data-control=click] summary output").textContent,
      "120 BPM",
    );
  } finally {
    globalThis.fetch = fetchBefore;
    dom.window.close();
  }
});
