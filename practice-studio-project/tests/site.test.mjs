import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { setupAdvanced } from "../src/advanced.mjs";
import { setupMusicLab } from "../src/music-lab.mjs";
import { setupStudioShell } from "../src/studio-shell.mjs";
import { setupSite } from "../src/site.mjs";
import { SAMPLE_SONGS, sampleChart } from "../src/library-model.mjs";
import { defaults } from "../src/core.mjs";

test("site preserves editor controls, filters songs, persists lists and closes workspaces without routing races", async () => {
  const root = new URL("../src/", import.meta.url);
  const dom = new JSDOM(await readFile(new URL("index.html", root), "utf8"), {
    url: "https://studio.example/#home",
    pretendToBeVisual: true,
  });
  const names = [
    "window",
    "document",
    "MutationObserver",
    "CustomEvent",
    "getSelection",
    "location",
    "localStorage",
    "requestAnimationFrame",
    "cancelAnimationFrame",
    "matchMedia",
    "fetch",
  ];
  const previous = Object.fromEntries(
    names.map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]),
  );
  let site;
  let current = null;
  const s = defaults();
  const tick = () => new Promise((resolve) => setTimeout(resolve, 20));
  try {
    for (const k of [
      "window",
      "document",
      "MutationObserver",
      "CustomEvent",
      "location",
      "localStorage",
    ])
      globalThis[k] = k === "window" ? dom.window : dom.window[k];
    globalThis.getSelection = () => dom.window.getSelection();
    globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(
      dom.window,
    );
    globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(
      dom.window,
    );
    globalThis.matchMedia = () => ({ matches: false });
    dom.window.scrollTo = () => {};
    dom.window.HTMLDialogElement.prototype.show = function () {
      this.open = true;
    };
    dom.window.HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    dom.window.HTMLDialogElement.prototype.close = function () {
      if (!this.open) return;
      this.open = false;
      queueMicrotask(() => this.dispatchEvent(new dom.window.Event("close")));
    };
    globalThis.fetch = async (url) => {
      const name = String(url).match(/(advanced|lab|site)\.html/)?.[0];
      return {
        ok: true,
        text: () => readFile(new URL(name || "lab.html", root), "utf8"),
        json: async () =>
          String(url).includes("catalog.json")
            ? [
                {
                  id: "editorial-free",
                  title: "Obra editorial de prueba",
                  artist: "WLS",
                  format: "full-chart",
                  access: "free",
                  previewText: "Intro\nC G\nTexto de muestra",
                  meter: "6/8",
                  bpm: 72,
                  key: "D",
                  url: "./content/test.pdf",
                },
                {
                  id: "editorial-paid",
                  title: "Material de pago",
                  artist: "WLS",
                  format: "lead-sheet",
                  access: "paid",
                  previewText: "Solo la muestra",
                  price: 4.99,
                  gumroadURL: "https://wls.gumroad.com/l/test",
                  url: "./content/DO-NOT-EXPOSE.pdf",
                },
              ]
            : [],
      };
    };
    const advanced = await setupAdvanced({
      get current() {
        return current;
      },
      get s() {
        return s;
      },
      engine: { position: () => 0 },
      queueSave() {},
      status() {},
    });
    await setupMusicLab({
      current: () => current,
      settings: () => s,
      tracks: () => (current ? [current] : []),
      openTrack: async () => {},
      download() {},
    });
    const vocalDialog = document.createElement("dialog");
    vocalDialog.id = "vocal-dialog";
    document.body.append(vocalDialog);
    document.getElementById("openVocal").onclick = () => vocalDialog.show();
    setupStudioShell();
    const originalIds = [...document.querySelectorAll("[id]")].map((n) => n.id);
    site = await setupSite({
      current: () => current,
      settings: () => s,
      tracks: () => (current ? [current] : []),
      save() {},
      trial: false,
      async openSong(song) {
        current = {
          id: `wsl-sample-${song.id}`,
          name: song.title,
          bpmManual: true,
          settings: s,
          chart: sampleChart(song),
        };
        advanced.refresh();
      },
    });
    assert.equal(document.body.dataset.site, "home");
    assert.equal(
      document.querySelector(".site-account-entry").textContent,
      "Abrir estudio",
    );
    assert.equal(
      document.querySelector(".site-signin").textContent,
      "Mi cuenta",
    );
    assert.equal(document.querySelector("[data-demo]"), null);
    document.querySelector(".site-account-entry").click();
    await tick();
    assert.equal(location.hash, "#practice");
    location.hash = "services";
    await tick();
    assert.equal(document.body.dataset.site, "services");
    assert.equal(
      document.querySelector("#resources-dialog").dataset.section,
      "services",
    );
    assert.equal(document.querySelectorAll("#service-form fieldset").length, 3);
    location.hash = "home";
    await tick();
    assert.equal(document.getElementById("chart-open").disabled, false);
    for (const id of originalIds)
      assert.ok(document.getElementById(id), `lost control ${id}`);
    const allIds = [...document.querySelectorAll("[id]")].map((n) => n.id);
    assert.equal(allIds.length, new Set(allIds).size);
    location.hash = "library";
    await tick();
    assert.equal(document.body.dataset.site, "library");
    document.getElementById("explorer-source").value = "samples";
    document
      .getElementById("explorer-source")
      .dispatchEvent(new dom.window.Event("change"));
    const key = document.getElementById("explorer-key");
    key.value = "D";
    key.dispatchEvent(new dom.window.Event("change"));
    assert.equal(document.querySelectorAll("#song-grid .song-card").length, 1);
    assert.match(
      document.getElementById("song-grid").textContent,
      /En quietud/,
    );
    document.getElementById("setlist-create").click();
    document.getElementById("setlist-name").value = "Ensayo de prueba";
    document
      .getElementById("setlist-form")
      .dispatchEvent(new dom.window.Event("submit", { cancelable: true }));
    assert.equal(
      JSON.parse(localStorage.getItem("wsl-setlists-full-v1"))[0].name,
      "Ensayo de prueba",
    );
    location.hash = `song/${SAMPLE_SONGS[0].id}`;
    await tick();
    assert.equal(document.getElementById("chart-dialog").open, true);
    assert.match(
      document.querySelector(".rich-page").textContent,
      /Hoy comienza/,
    );
    const shift = document.getElementById("chart-shift");
    shift.value = "1";
    shift.dispatchEvent(new dom.window.Event("change"));
    await tick();
    assert.equal(document.querySelector(".manual-chord").dataset.label, "Db");
    assert.match(
      document.querySelector(".chart-song-facts").textContent,
      /Tonalidad Db/,
    );
    const tabs=[...document.querySelectorAll(".chart-mode-tabs button")];
    tabs.find(b=>b.textContent==="Chart Profesional").click();
    assert.ok(document.querySelectorAll(".harmony-cell").length>0);
    const sourceChord=current.chart.document.flat().flatMap(p=>p.runs).find(r=>r.chord);
    const oldChord=sourceChord.chord;
    document.querySelector('.harmony-cell').click();
    const chordDialog=document.querySelector('.chart-chord-dialog');assert.ok(chordDialog);
    chordDialog.querySelector('input').value='Eb7';
    chordDialog.querySelector('form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));
    await tick();
    assert.equal(document.querySelector('.harmony-cell').textContent,'Eb7');
    assert.notEqual(current.chart.document.flat().flatMap(p=>p.runs).find(r=>r.chord).chord,oldChord);

    assert.doesNotMatch(document.querySelector(".chart-chord-summary").textContent,/Hoy comienza/);
    tabs.find(b=>b.textContent==="Letra").click();
    assert.match(document.querySelector(".lyrics-reading").textContent,/Hoy comienza/);
    assert.equal(document.querySelectorAll(".lyrics-reading .manual-chord").length,0);
    tabs.find(b=>b.textContent==="Acordes").click();
    assert.equal(document.querySelector(".chart-chord-summary").hidden,true);
    location.hash="library";await tick();
    const sourceSelect=document.getElementById("explorer-source");sourceSelect.value="samples";sourceSelect.dispatchEvent(new dom.window.Event("change"));
    document.getElementById("explorer-reset").click();
    document.querySelector('#song-grid a[href="#song/'+SAMPLE_SONGS[0].id+'"]') .closest('article').querySelector('.song-favorite').click();
    assert.ok(JSON.parse(localStorage.getItem("wsl-favorites-full-v1")).includes(SAMPLE_SONGS[0].id));
    [...document.querySelectorAll(".library-tabs button")].find(b=>b.textContent==="Mi biblioteca").click();
    assert.equal(sourceSelect.value,"personal");
    assert.ok(document.querySelector('#song-grid a[href="#song/'+SAMPLE_SONGS[0].id+'"]'));
    location.hash = "tools";
    await tick();
    assert.equal(document.getElementById("lab-dialog").open, true);
    assert.equal(
      location.hash,
      "#tools",
      "closing chart must not navigate back to library",
    );
    document.getElementById("openVocal").click();
    await tick();
    assert.equal(location.hash, "#voice");
    assert.equal(vocalDialog.open, true);
    assert.equal(document.getElementById("lab-dialog").open, false);
    location.hash = "home";
    await tick();
    assert.equal(location.hash, "#home");
    assert.equal(document.body.dataset.site, "home");
    location.hash = "publication/editorial-free";
    await tick();
    assert.equal(document.getElementById("site-publication").hidden, false);
    assert.match(
      document.getElementById("site-publication").textContent,
      /6\/8/,
    );
    assert.match(
      document.getElementById("site-publication").textContent,
      /Texto de muestra/,
    );
    location.hash = "publication/editorial-paid";
    await tick();
    assert.equal(
      document.querySelector("#site-publication a[data-buy]").href,
      "https://wls.gumroad.com/l/test",
    );
    assert.ok(
      !document
        .getElementById("site-publication")
        .innerHTML.includes("DO-NOT-EXPOSE"),
    );
    location.hash = "home";
    await tick();
    assert.equal(document.getElementById("site-publication").hidden, true);
    site.refresh();
  } finally {
    site?.dispose();
    dom.window.close();
    for (const k of names) {
      if (previous[k] === undefined) delete globalThis[k];
      else Object.defineProperty(globalThis, k, previous[k]);
    }
  }
});
