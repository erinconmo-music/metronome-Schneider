import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { setupAdvanced } from "../src/advanced.mjs";
import { RichChart } from "../src/rich-chart.mjs";
const root = new URL("../", import.meta.url);
function environment(html) {
  const dom = new JSDOM(html, { url: "https://studio.example/" });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.getSelection = () => dom.window.getSelection();
  globalThis.confirm = () => true;
  return dom;
}
test("Chart Studio initializes, migrates legacy charts, opens paginated chord review and never applies analysis to the document", async () => {
  const dom = environment(
    await readFile(new URL("src/index.html", root), "utf8"),
  );
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => ({
    ok: true,
    text: () => readFile(new URL("src/advanced.html", root), "utf8"),
  });
  const track = {
    id: "fixture",
    name: "Documento propio",
    duration: 30,
    chart: {
      text: "{comment: Intro}\n[C]**Ho**la",
      key: "C",
      shift: 0,
      notation: "american",
      scores: [],
    },
    analysis: {
      status: "ready",
      bpm: 120,
      key: "C",
      chords: [
        { chord: "C", start: 1.2, end: 5 },
        { chord: "G", start: 5, end: 10 },
        { chord: "C", start: 10.8, end: 15 },
      ],
    },
  };
  const ctx = {
    current: track,
    s: { bpm: 120, pitch: 0, marks: [] },
    engine: {
      position: () => 0,
      running: false,
      seek: async (at) => {
        ctx.seeked = at;
      },
    },
    queueSave() {},
    status() {},
    togglePlay() {},
  };
  try {
    const api = await setupAdvanced(ctx);
    api.refresh();
    const review = document.querySelector("#harmony-dialog");
    review.showModal = () => review.setAttribute("open", "");
    const canvas = dom.window.HTMLCanvasElement.prototype;
    canvas.getContext = () => null; // JSDOM has no Canvas renderer; browser QA covers drawing.
    document.querySelector("#detected-chords button").click();
    assert.equal(review.open, true);
    assert.equal(review.querySelectorAll("ol li").length, 3);
    assert.match(review.textContent, /0:10/);
    review.querySelectorAll("ol li button")[2].click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(ctx.seeked, 10.8);
    review.removeAttribute("open");
    document.querySelector("#chart-open").onclick = () => {}; // jsdom does not implement native modal opening.
    const editor = document.querySelector("#chart-preview");
    assert.equal(editor.querySelectorAll(".rich-tools").length, 1);
    // Load through the same refresh path used by the open dialog.
    document.querySelector("#chart-dialog").setAttribute("open", "");
    api.refresh();
    assert.match(editor.textContent, /Hola/);
    assert.ok(track.chart.document);
    const before = JSON.stringify(track.chart.document);
    api.analysisReady();
    assert.equal(JSON.stringify(track.chart.document), before);
    assert.equal(document.querySelector(".chart-source"), null);
    assert.equal(document.querySelector("#apply-detected-chords"), null);
    assert.doesNotMatch(
      document.querySelector(".chart-actions").textContent,
      /ChordPro/,
    );
  } finally {
    globalThis.fetch = originalFetch;
    dom.window.close();
  }
});
test("text editor preserves legacy charts, formatting and exports a valid ZIP DOCX", async () => {
  const dom = environment('<section id="editor"></section>');
  let saves = 0;
  const chart = {
    text: "[C]Hola mundo",
    key: "C",
    shift: 0,
    notation: "american",
  };
  const messages = [];
  const editor = new RichChart(
    document.querySelector("#editor"),
    () => chart,
    () => saves++,
    (m) => messages.push(m),
  );
  editor.load("own");
  assert.equal(document.querySelector('button[aria-label="Colocar acorde sobre la selección"]'),null);
  assert.equal(document.querySelector('[aria-label="Tamaño de letra"]').value,"14");
  assert.equal(document.querySelector('[data-chord]').dataset.chord,"C");
  assert.match(editor.text(), /Hola mundo/);
  chart.shift = 1;
  editor.load("own");
  assert.equal(document.querySelector("[data-chord]").dataset.label, "Db");
  const p = document.querySelector(".rich-page p");
  p.style.textAlign = "center";
  const u = document.createElement("u");
  u.textContent = " subrayado";
  p.append(u);
  editor.commit();
  assert.equal(chart.document[0][0].align, "center");
  assert.equal(chart.document[0][0].runs.at(-1).underline, true);
  [...document.querySelectorAll("button")]
    .find((b) => b.textContent === "+ Página")
    .click();
  assert.equal(chart.document.length, 2);
  const vendor = await readFile(
    new URL("src/score-vendor/fflate-0.8.2.min.js", root),
    "utf8",
  ).catch(() => null);
  assert.ok(vendor, "fflate vendor path must remain available");
  // Execute only our already-shipped trusted ZIP vendor in an isolated VM.
  const vm = await import("node:vm");
  const context = {
    Uint8Array,
    Uint16Array,
    Uint32Array,
    Int32Array,
    ArrayBuffer,
    TextEncoder,
    TextDecoder,
  };
  vm.runInNewContext(vendor, context);
  dom.window.fflate = context.fflate;
  const blob = editor.docx(),
    bytes = new Uint8Array(await blob.arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 2)], [80, 75]);
  const unzipped = context.fflate.unzipSync(bytes);
  assert.ok(unzipped["[Content_Types].xml"]);
  const xml = new TextDecoder().decode(unzipped["word/document.xml"]);
  const parsed = new dom.window.DOMParser().parseFromString(
    xml,
    "application/xml",
  );
  assert.equal(parsed.querySelector("parsererror"), null);
  assert.match(xml, /Db/);
  assert.match(xml, /w:type="page"/);
  assert.ok(saves > 0);
  dom.window.close();
});
test("manual chord edits undo and redo, readonly survives reload, and formatted syllables retain one chord", () => {
  const dom = environment('<section id="editor"></section>');
  const chart = { text: "Hola", key: "C", shift: 0, notation: "american" };
  const editor = new RichChart(
    document.querySelector("#editor"),
    () => chart,
    () => {},
    () => {},
  );
  editor.load("own");
  const p = document.querySelector(".rich-page p");
  const span = document.createElement("span");
  span.dataset.chord = "F";
  const b = document.createElement("b");
  b.textContent = "Ho";
  span.append(b, document.createTextNode("la"));
  p.replaceChildren(span);
  editor.commit();
  assert.equal(chart.document[0][0].runs.filter((r) => r.chord).length, 1);
  editor.travel(-1);
  assert.equal(
    chart.document[0][0].runs.some((r) => r.chord),
    false,
  );
  editor.travel(1);
  assert.equal(chart.document[0][0].runs[0].chord, "F");
  editor.readonly(true);
  chart.shift = 1;
  editor.load("own");
  assert.equal(document.querySelector(".rich-page").contentEditable, "false");
  dom.window.close();
});
test("legacy terminal chords survive saving even without an anchored syllable", () => {
  const dom = environment('<section id="editor"></section>');
  const chart = { text: "Hola [G]", key: "C", shift: 0 };
  const editor = new RichChart(
    document.querySelector("#editor"),
    () => chart,
    () => {},
    () => {},
  );
  editor.load("own");
  editor.commit();
  assert.equal(chart.document[0][0].runs.at(-1).chord, "G");
  dom.window.close();
});
test('a manual chord anchors to only the selected syllable, transposes, edits, cancels and removes without deleting lyrics', () => {
  const dom=environment('<section id="editor"></section>');
  const c={text:'Comisionados',key:'Gm',shift:0,notation:'american'};
  const editor=new RichChart(document.querySelector('#editor'),()=>c,()=>{},()=>{});
  editor.load('syllable');
  const t=document.querySelector('.rich-page p span').firstChild;
  const range=document.createRange();range.setStart(t,7);range.setEnd(t,9);
  getSelection().removeAllRanges();getSelection().addRange(range);editor.remember();
  document.querySelector('button[aria-label^="Añadir, editar"]').click();
  let dialog=document.querySelector('.chart-chord-dialog');
  dialog.querySelector('input').value='Eb';dialog.querySelector('form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));
  assert.equal(document.querySelector('.manual-chord strong').textContent,'na');
  assert.equal(document.querySelector('.rich-page').textContent,'Comisionados');
  assert.equal(document.querySelector('.manual-chord').dataset.label,'Eb');
  c.shift=2;editor.load('syllable');
  assert.equal(document.querySelector('.manual-chord').dataset.label,'F');
  editor.editChord(document.querySelector('.manual-chord'));
  dialog=document.querySelector('.chart-chord-dialog');assert.equal(dialog.querySelector('input').value,'F');
  dialog.querySelector('input').value='G7';dialog.querySelector('form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));
  assert.equal(document.querySelector('.manual-chord').dataset.label,'G7');
  c.shift=0;editor.load('syllable');assert.equal(document.querySelector('.manual-chord').dataset.label,'F7');
  editor.editChord(document.querySelector('.manual-chord'));
  dialog=document.querySelector('.chart-chord-dialog');dialog.querySelector('input').value='';dialog.querySelector('form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));
  assert.equal(document.querySelector('.manual-chord'),null);
  assert.equal(document.querySelector('.rich-page').textContent,'Comisionados');
  editor.travel(-1);assert.equal(document.querySelector('.manual-chord').dataset.label,'F7');
  editor.editChord(document.querySelector('.manual-chord'));
  document.querySelector('.chart-chord-dialog button[type="button"]').click();
  assert.equal(document.querySelector('.manual-chord').dataset.label,'F7');
  dom.window.close();
});

test('empty studio can draw harmony controls before a track is imported',async()=>{
 const dom=environment(await readFile(new URL("src/index.html",root),"utf8"));
 const oldFetch=globalThis.fetch;
 globalThis.fetch=async()=>({ok:true,text:()=>readFile(new URL("src/advanced.html",root),"utf8")});
 try{
  const ctx={current:null,s:{pitch:0,bpm:100,marks:[]},engine:{running:false,position:()=>0},queueSave(){},status(){},togglePlay(){}};
  const api=await setupAdvanced(ctx);assert.doesNotThrow(()=>api.draw());
 }finally{globalThis.fetch=oldFetch;dom.window.close();}
});
