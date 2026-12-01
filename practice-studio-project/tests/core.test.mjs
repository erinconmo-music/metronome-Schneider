import { test } from "node:test";
import assert from "node:assert/strict";
import { settings, wav, time } from "../src/core.mjs";
test("untrusted backups are bounded, omit invalid marks and retain safe plain text", () => {
  const s = settings(
    {
      tempo: Infinity,
      pitch: 100,
      pan: -999,
      eq: [NaN, 100, -100],
      a: -5,
      b: 999,
      notes: "<script>alert(1)</script>",
      marks: [
        null,
        { at: -1, name: "x" },
        { at: 10, name: "Intro" },
        { at: Infinity, name: "x" },
      ],
    },
    20,
  );
  assert.equal(s.tempo, 100);
  assert.equal(s.pitch, 12);
  assert.equal(s.pan, -1);
  assert.deepEqual(s.eq, [0, 12, -12, 0, 0]);
  assert.equal(s.a, 0);
  assert.equal(s.b, 20);
  assert.equal(s.marks.length, 1);
  assert.equal(s.notes, "<script>alert(1)</script>");
});
test("loop bounds always remain within decoded audio", () => {
  for (const a of [-20, 0, 2, 10, Infinity])
    for (const b of [-1, 0, 3, 900, NaN]) {
      const s = settings({ a, b }, 10);
      assert(s.a >= 0);
      assert(s.b <= 10);
      assert(s.b - s.a >= 0.049999);
    }
});
test("WAV contains correct stereo interleaving, sample rate and clipping", async () => {
  const b = {
      numberOfChannels: 2,
      length: 3,
      sampleRate: 48000,
      getChannelData: (c) => (c === 0 ? [-2, 0, 2] : [0.5, -0.5, NaN]),
    },
    v = new DataView(await wav(b).arrayBuffer());
  assert.equal(v.getUint32(24, true), 48000);
  assert.equal(v.getUint32(40, true), 12);
  assert.equal(v.getInt16(44, true), -32768);
  assert.equal(v.getInt16(46, true), 16384);
  assert.equal(v.getInt16(52, true), 32767);
  assert.equal(v.getInt16(54, true), 0);
});
test("time formatting handles invalid and negative inputs", () => {
  assert.equal(time(-1), "0:00.0");
  assert.equal(time(NaN), "0:00.0");
  assert.equal(time(61.25), "1:01.3");
});
