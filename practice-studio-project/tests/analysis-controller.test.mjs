import { test } from "node:test";
import assert from "node:assert/strict";
import { setupSongAnalysis } from "../src/analysis-controller.mjs";
function harness(run) {
  const previous = {
      document: globalThis.document,
      window: globalThis.window,
      Worker: globalThis.Worker,
    },
    elements = new Map(),
    workers = [];
  const element = () => ({
    disabled: false,
    hidden: true,
    textContent: "",
    value: 0,
    children: [],
    replaceChildren() {
      this.children = [];
    },
    append(node) {
      this.children.push(node);
    },
  });
  globalThis.document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    createElement: element,
  };
  globalThis.window = { addEventListener() {} };
  globalThis.Worker = class {
    constructor() {
      workers.push(this);
    }
    terminate() {
      this.terminated = true;
    }
    postMessage(data) {
      this.data = data;
    }
  };
  let track = { id: "one", duration: 1 },
    revision = 0;
  const applied = [];
  const ctx = {
    engine: {
      buffer: {
        sampleRate: 11025,
        length: 11025,
        numberOfChannels: 1,
        getChannelData: () => new Float32Array(11025),
      },
    },
    get current() {
      return track;
    },
    get tempoRevision() {
      return revision;
    },
    refresh() {},
    save() {},
    applyTempo: (...args) => applied.push(args),
    chooseTempo() {},
  };
  try {
    run({
      controller: setupSongAnalysis(ctx),
      workers,
      elements,
      applied,
      track: () => track,
      select(value) {
        track = value;
      },
      editTempo() {
        revision++;
      },
    });
  } finally {
    for (const key of Object.keys(previous)) {
      if (previous[key] === undefined) delete globalThis[key];
      else globalThis[key] = previous[key];
    }
  }
}
const result = (bpm) => ({
  bpm,
  confidence: 0.9,
  offset: 0.1,
  key: "C",
  chords: [],
  alternatives: [],
});
test("worker results apply detected tempo and offset, never manufacture a tempo for silence", () =>
  harness((h) => {
    h.controller.analyze();
    const w = h.workers[0];
    w.onmessage({ data: { id: w.data.id, result: result(75) } });
    assert.deepEqual(h.applied, [[75, 0.1]]);
    assert.equal(h.track().analysis.bpm, 75);
    h.controller.analyze(true);
    const second = h.workers[1];
    second.onmessage({
      data: { id: second.data.id, result: { ...result(null), key: null } },
    });
    assert.equal(h.applied.length, 1);
    assert.equal(h.track().analysis.bpm, null);
  }));
test("changing track cancels old worker and late replies cannot alter the selected song", () =>
  harness((h) => {
    h.controller.analyze();
    const old = h.workers[0];
    h.select({ id: "two", duration: 1 });
    h.controller.analyze();
    assert.equal(old.terminated, true);
    old.onmessage({ data: { id: old.data.id, result: result(150) } });
    assert.equal(h.applied.length, 0);
    assert.equal(h.track().analysis.status, "running");
    const next = h.workers[1];
    next.onmessage({ data: { id: next.data.id, result: result(90) } });
    assert.equal(h.track().analysis.bpm, 90);
    assert.deepEqual(h.applied, [[90, 0.1]]);
  }));
test("manual tempo edited while analysis runs is preserved", () =>
  harness((h) => {
    h.controller.analyze();
    h.editTempo();
    const w = h.workers[0];
    w.onmessage({ data: { id: w.data.id, result: result(120) } });
    assert.equal(h.applied.length, 0);
    assert.equal(h.track().analysis.bpm, 120);
  }));
test("saved manual tempo is preserved when a new audio analysis finishes", () =>
  harness((h) => {
    h.track().bpmManual = true;
    h.controller.analyze();
    const w = h.workers[0];
    w.onmessage({ data: { id: w.data.id, result: result(144) } });
    assert.equal(h.applied.length, 0);
    assert.equal(h.track().analysis.bpm, 144);
    assert.equal(h.track().bpmManual, true);
  }));
test("saved analysis restores detected BPM and key while preserving manual decisions", () =>
  harness((h) => {
    const track = h.track();
    track.analysis = { ...result(75), status: "ready", source: "browser-v1" };
    track.chart = { key: "D", keySource: "provisional" };
    h.controller.analyze();
    assert.deepEqual(h.applied, [[75, 0.1]]);
    assert.equal(track.chart.key, "C");
    track.bpmManual = true;
    track.chart = { key: "F", keySource: "manual" };
    h.controller.analyze();
    assert.equal(h.applied.length, 1);
    assert.equal(track.chart.key, "F");
  }));
