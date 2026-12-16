import { test } from "node:test";
import assert from "node:assert/strict";
import { setupSongAnalysis } from "../src/analysis-controller.mjs";
async function harness(run, options = {}) {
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
    ...options,
    preparePCM: async () => new Float32Array(22050),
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
    await run({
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
  harness(async (h) => {
    await h.controller.analyze();
    const w = h.workers[0];
    w.onmessage({ data: { id: w.data.id, result: result(75) } });
    assert.deepEqual(h.applied, [[75, 0.1]]);
    assert.equal(h.track().analysis.bpm, 75);
    await h.controller.analyze(true);
    const second = h.workers[1];
    second.onmessage({
      data: { id: second.data.id, result: { ...result(null), key: null } },
    });
    assert.equal(h.applied.length, 1);
    assert.equal(h.track().analysis.bpm, null);
  }));
test("changing track cancels old worker and late replies cannot alter the selected song", () =>
  harness(async (h) => {
    await h.controller.analyze();
    const old = h.workers[0];
    h.select({ id: "two", duration: 1 });
    await h.controller.analyze();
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
  harness(async (h) => {
    await h.controller.analyze();
    h.editTempo();
    const w = h.workers[0];
    w.onmessage({ data: { id: w.data.id, result: result(120) } });
    assert.equal(h.applied.length, 0);
    assert.equal(h.track().analysis.bpm, 120);
  }));
test("saved manual tempo is preserved when a new audio analysis finishes", () =>
  harness(async (h) => {
    h.track().bpmManual = true;
    await h.controller.analyze();
    const w = h.workers[0];
    w.onmessage({ data: { id: w.data.id, result: result(144) } });
    assert.equal(h.applied.length, 0);
    assert.equal(h.track().analysis.bpm, 144);
    assert.equal(h.track().bpmManual, true);
  }));
test("saved analysis restores detected BPM and key while preserving manual decisions", () =>
  harness(async (h) => {
    const track = h.track();
    track.analysis = {
      ...result(75),
      status: "ready",
      source: "lv-chordia-v1",
    };
    track.chart = { key: "D", keySource: "provisional" };
    await h.controller.analyze();
    assert.deepEqual(h.applied, [[75, 0.1]]);
    assert.equal(track.chart.key, "C");
    track.bpmManual = true;
    track.chart = { key: "F", keySource: "manual" };
    await h.controller.analyze();
    assert.equal(h.applied.length, 1);
    assert.equal(track.chart.key, "F");
  }));
test("old harmony cache is replaced and an LV failure never selects the old recognizer", () =>
  harness(async (h) => {
    h.track().analysis = {
      source: "browser-v1",
      status: "ready",
      chords: [{ start: 0, end: 1, chord: "C" }],
    };
    await h.controller.analyze();
    assert.equal(h.workers.length, 1);
    assert.equal(h.track().analysis.source, "lv-chordia-v1");
    assert.equal(h.track().analysis.chords, undefined);
    h.workers[0].onerror();
    assert.equal(h.track().analysis.status, "error");
    assert.equal(h.workers.length, 1);
    assert.equal(h.elements.get("reanalyze-audio").disabled, false);
  }));
test("cancel control terminates inference, ignores late replies and allows retry", () =>
  harness(async (h) => {
    await h.controller.analyze();
    const old = h.workers[0];
    h.elements.get("cancel-audio-analysis").onclick();
    assert.equal(old.terminated, true);
    assert.equal(h.track().analysis.status, "pending");
    assert.equal(h.elements.get("cancel-audio-analysis").hidden, true);
    old.onmessage({ data: { id: old.data.id, result: result(150) } });
    assert.equal(h.applied.length, 0);
    await h.controller.analyze();
    assert.equal(h.workers.length, 2);
  }));
test("completed reanalysis preserves edited LV chords and does not replace the manual chart", () =>
  harness(async (h) => {
    const chord = {
      start: 0,
      end: 1,
      chord: "C7(b9)",
      edited: true,
      originalChord: "C7",
    };
    h.track().analysis = {
      source: "lv-chordia-v1",
      status: "ready",
      chords: [chord],
    };
    h.track().chart = { text: "Mi chart", key: "F", keySource: "manual" };
    await h.controller.analyze(true);
    const w = h.workers[0];
    w.onmessage({
      data: {
        id: w.data.id,
        result: { ...result(90), chords: [{ start: 0, end: 1, chord: "C" }] },
      },
    });
    assert.equal(h.track().analysis.chords[0].chord, "C7(b9)");
    assert.equal(h.track().chart.text, "Mi chart");
    assert.equal(h.track().chart.key, "F");
    assert.equal(h.track().analysis.correctionsPreserved, true);
  }));

test("manual chords created before a successful model analysis are preserved on the first inference", () =>
  harness(async (h) => {
    const chord = { start: 2, end: 5, chord: "F9", manual: true, edited: true };
    h.track().analysis = {
      source: "imported",
      status: "pending",
      chords: [chord],
    };
    await h.controller.analyze(true);
    const w = h.workers[0];
    w.onmessage({
      data: {
        id: w.data.id,
        result: { ...result(90), chords: [{ start: 0, end: 5, chord: "C" }] },
      },
    });
    assert.equal(h.track().analysis.chords[0].chord, "F9");
    assert.equal(h.track().analysis.correctionsPreserved, true);
  }));

test("analysis attaches to audio imported before UI initialization finishes", () =>
  harness(
    async (h) => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      assert.equal(h.workers.length, 1);
      const w = h.workers[0];
      w.onmessage({
        data: {
          id: w.data.id,
          result: {
            ...result(null),
            chords: [{ start: 0, end: 1, chord: "G" }],
            key: "G",
          },
        },
      });
      assert.match(
        h.elements.get("audio-analysis-status").textContent,
        /1 cambio de acorde listo/,
      );
      assert.match(
        h.elements.get("audio-analysis-status").textContent,
        /tempo no concluyente/,
      );
      assert.equal(h.track().analysis.chords.length, 1);
    },
    { autoStart: true },
  ));
test("malformed ready cache triggers analysis instead of hiding missing chords", () =>
  harness(async (h) => {
    h.track().analysis = { status: "ready", source: "lv-chordia-v1", bpm: 90 };
    await h.controller.analyze();
    assert.equal(h.workers.length, 1);
  }));
test("stalled analysis exits with a retry message and retains corrected harmony", () =>
  harness(
    async (h) => {
      h.track().analysis = {
        source: "lv-chordia-v1",
        chords: [{ start: 0, end: 1, chord: "C", edited: true }],
      };
      await h.controller.analyze(true);
      await new Promise((resolve) => setTimeout(resolve, 35));
      assert.equal(h.track().analysis.status, "error");
      assert.equal(h.workers[0].terminated, true);
      assert.equal(h.track().analysis.chords.length, 1);
      assert.match(
        h.elements.get("audio-analysis-status").textContent,
        /tardó demasiado/,
      );
    },
    { timeoutMS: 10 },
  ));
