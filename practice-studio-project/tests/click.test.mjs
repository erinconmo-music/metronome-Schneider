import test from "node:test";
import assert from "node:assert/strict";
import { AlignedClick } from "../src/click.mjs";
function fixture(mode = "stereo") {
  let source;
  const ctx = {
    sampleRate: 1000,
    currentTime: 10,
    destination: {},
    createBuffer(ch, n, rate) {
      const data = Array.from({ length: ch }, () => new Float32Array(n));
      return { length: n, duration: n / rate, getChannelData: (i) => data[i] };
    },
    createBufferSource() {
      return (source = {
        playbackRate: {},
        connect(n) {
          this.target = n;
        },
        start(...a) {
          this.args = a;
        },
        stop() {
          this.stopped = true;
        },
        disconnect() {},
      });
    },
  };
  const engine = {
    ctx,
    st: {},
    buffer: { duration: 20 },
    running: true,
    anchor: 10.025,
    offset: 5,
    position: () => 5,
  };
  const settings = {
    metro: true,
    bpm: 120,
    tempo: 75,
    clickRate: 1,
    clickOffset: 0.2,
    beats: 4,
    loop: true,
    a: 4,
    b: 8,
    mode,
  };
  return {
    engine,
    settings,
    get source() {
      return source;
    },
  };
}
test("click shares song processing latency, clock, speed and loop boundaries", () => {
  const f = fixture(),
    click = new AlignedClick();
  click.start(f.engine, f.settings);
  assert.equal(f.source.target, f.engine.st);
  assert.deepEqual(f.source.args, [10.025, 5]);
  assert.equal(f.source.playbackRate.value, 0.75);
  assert.equal(f.source.loopStart, 4);
  assert.equal(f.source.loopEnd, 8);
  click.stop();
  assert.equal(f.source.stopped, true);
});
test("click seeks by song position while running and survives centre cancellation", () => {
  const f = fixture("center");
  f.engine.anchor = 9;
  f.engine.position = () => 7;
  new AlignedClick().start(f.engine, f.settings);
  assert.deepEqual(f.source.args, [10, 7]);
  const l = f.source.buffer.getChannelData(0),
    r = f.source.buffer.getChannelData(1);
  assert.ok(l.some((v) => v !== 0));
  assert.ok(l.every((v, i) => v === -r[i]));
});
test('independent click level can mute the click without changing song volume',()=>{
 const f=fixture();f.settings.volume=0;f.settings.clickVolume=100;const click=new AlignedClick();click.start(f.engine,f.settings);assert.ok(f.source.buffer.getChannelData(0).some(v=>v!==0));
 f.settings.volume=100;f.settings.clickVolume=0;click.start(f.engine,f.settings);assert.ok(f.source.buffer.getChannelData(0).every(v=>v===0));
});
