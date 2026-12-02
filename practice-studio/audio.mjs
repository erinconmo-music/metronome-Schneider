import { SoundTouchNode } from "./vendor/SoundTouchNode.js?v=3.0.0";
export const processorUrl = new URL(
  "./vendor/soundtouch-processor.js",
  import.meta.url,
).href;
export function graph(ctx, s) {
  const input = ctx.createGain(),
    split = ctx.createChannelSplitter(2),
    merge = ctx.createChannelMerger(2),
    nodes = [input, split, merge];
  input.channelCount = 2;
  input.channelCountMode = "explicit";
  input.connect(split);
  const matrix = {
    stereo: [1, 0, 0, 1],
    mono: [0.5, 0.5, 0.5, 0.5],
    left: [1, 0, 1, 0],
    right: [0, 1, 0, 1],
    center: [0.5, -0.5, -0.5, 0.5],
  }[s.mode];
  matrix.forEach((v, i) => {
    const g = ctx.createGain();
    g.gain.value = v;
    split.connect(g, i % 2);
    g.connect(merge, 0, Math.floor(i / 2));
    nodes.push(g);
  });
  let tail = merge;
  const eq = [100, 300, 1000, 3000, 10000].map((freq, i) => {
    const f = ctx.createBiquadFilter();
    f.type = i === 0 ? "lowshelf" : i === 4 ? "highshelf" : "peaking";
    f.frequency.value = freq;
    f.Q.value = 0.8;
    f.gain.value = s.eq[i];
    tail.connect(f);
    tail = f;
    nodes.push(f);
    return f;
  });
  const pan = ctx.createStereoPanner();
  pan.pan.value = s.pan;
  tail.connect(pan);
  const gain = ctx.createGain();
  gain.gain.value = s.volume / 100;
  pan.connect(gain);
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -1;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  gain.connect(limiter);
  nodes.push(pan, gain, limiter);
  return {
    input,
    output: limiter,
    eq,
    pan,
    gain,
    disconnect: () => nodes.forEach((n) => n.disconnect()),
  };
}
export class Engine {
  constructor() {
    this.ctx = null;
    this.buffer = null;
    this.running = false;
    this.offset = 0;
    this.anchor = 0;
    this.rate = 1;
    this.wraps = 0;
    this.source = null;
    this.st = null;
    this.route = null;
    this.generation = 0;
    this.initializing = null;
    this.onend = () => {};
    this.onwrap = () => {};
  }
  async init() {
    if (this.initializing) return this.initializing;
    if (this.ctx) return;
    this.initializing = (async () => {
      const ctx = new AudioContext({ latencyHint: "playback" });
      this.ctx = ctx;
      try {
        if (!ctx.audioWorklet)
          throw new Error("Se requiere AudioWorklet y HTTPS.");
        await SoundTouchNode.register(ctx, processorUrl);
      } catch (e) {
        await ctx.close();
        this.ctx = null;
        throw e;
      }
    })();
    try {
      await this.initializing;
    } finally {
      this.initializing = null;
    }
  }

  position() {
    if (!this.buffer) return 0;
    let p =
      this.offset +
      (this.running ? (this.ctx.currentTime - this.anchor) * this.rate : 0);
    if (this.s?.loop && p >= this.s.b) {
      const len = this.s.b - this.s.a;
      p = this.s.a + ((p - this.s.b) % len);
    }
    return Math.max(0, Math.min(p, this.buffer.duration));
  }
  tick() {
    if (!this.running) return;
    const raw = this.offset + (this.ctx.currentTime - this.anchor) * this.rate;
    if (this.s.loop && raw >= this.s.b) {
      const count = 1 + Math.floor((raw - this.s.b) / (this.s.b - this.s.a));
      if (count > this.wraps) {
        const delta = count - this.wraps;
        this.wraps = count;
        this.onwrap(delta);
      }
    }
  }
  async play(s) {
    if (!this.buffer || this.running) return;
    const generation = this.generation;
    await this.ctx.resume();
    if (this.running || generation !== this.generation) return;
    this.s = s;
    this.rate = s.tempo / 100;
    if (this.offset >= this.buffer.duration - 0.01) this.offset = 0;
    if (s.loop && (this.offset < s.a || this.offset >= s.b)) this.offset = s.a;
    this.st = new SoundTouchNode({ context: this.ctx });
    this.route = graph(this.ctx, s);
    this.st.connect(this.route.input);
    this.route.output.connect(this.ctx.destination);
    const source = this.ctx.createBufferSource();
    source.buffer = this.buffer;
    source.playbackRate.value = this.rate;
    source.loop = s.loop;
    source.loopStart = s.a;
    source.loopEnd = s.b;
    this.st.playbackRate.value = this.rate;
    this.st.pitchSemitones.value = s.pitch;
    this.st.pitch.value = 2 ** (s.cents / 1200);
    source.connect(this.st);
    this.source = source;
    this.anchor = this.ctx.currentTime + 0.025;
    this.wraps = 0;
    this.running = true;
    source.onended = () => {
      if (this.source === source && !source.loop) {
        this.pause();
        this.offset = this.buffer.duration;
        this.onend();
      }
    };
    source.start(this.anchor, this.offset);
    this.ontransport?.();
  }
  pause() {
    this.generation++;
    if (this.running) this.offset = this.position();
    this.running = false;
    const source = this.source;
    this.source = null;
    if (source) {
      source.onended = null;
      try {
        source.stop();
      } catch {}
      source.disconnect();
    }
    this.st?.disconnect();
    this.st?.port.close();
    this.st = null;
    this.route?.disconnect();
    this.route = null;
    this.ontransport?.();
  }
  async seek(at) {
    const active = this.running;
    this.pause();
    this.offset = Math.max(0, Math.min(at, this.buffer?.duration || 0));
    if (this.s?.loop && (this.offset < this.s.a || this.offset >= this.s.b))
      this.offset = this.s.a;
    if (active) await this.play(this.s);
  }
  update(s) {
    const p = this.position();
    this.offset = p;
    this.anchor = this.ctx?.currentTime || 0;
    this.wraps = 0;
    this.s = s;
    this.rate = s.tempo / 100;
    if (this.source) {
      this.source.playbackRate.value = this.rate;
      this.source.loop = s.loop;
      this.source.loopStart = s.a;
      this.source.loopEnd = s.b;
      this.st.playbackRate.value = this.rate;
      this.st.pitchSemitones.value = s.pitch;
      this.st.pitch.value = 2 ** (s.cents / 1200);
      this.route.gain.gain.setTargetAtTime(
        s.volume / 100,
        this.ctx.currentTime,
        0.02,
      );
      this.route.pan.pan.value = s.pan;
      this.route.eq.forEach((f, i) => (f.gain.value = s.eq[i]));
    }
  }
}
export async function renderAudio(buffer, s, from, to) {
  const frames = Math.ceil(((to - from) * buffer.sampleRate) / (s.tempo / 100));
  if (frames * 2 * 4 > 256 * 1024 * 1024)
    throw new Error(
      "Exportación demasiado grande. Selecciona un fragmento más corto.",
    );
  const ctx = new OfflineAudioContext(2, frames, buffer.sampleRate);
  if (!ctx.audioWorklet)
    throw new Error(
      "Este navegador no admite exportación procesada. Usa Chrome o Edge actualizado.",
    );
  await SoundTouchNode.register(ctx, processorUrl);
  const st = new SoundTouchNode({ context: ctx }),
    route = graph(ctx, s),
    source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = s.tempo / 100;
  st.playbackRate.value = s.tempo / 100;
  st.pitchSemitones.value = s.pitch;
  st.pitch.value = 2 ** (s.cents / 1200);
  source.connect(st);
  st.connect(route.input);
  route.output.connect(ctx.destination);
  source.start(0, from, to - from);
  try {
    return await ctx.startRendering();
  } finally {
    st.port.close();
    route.disconnect();
  }
}
export class Metronome {
  constructor() {
    this.timer = null;
    this.nodes = new Set();
  }
  start(ctx, bpm, beats, subdivisions = 1) {
    this.stop();
    let next = ctx.currentTime + 0.05,
      beat = 0;
    this.timer = setInterval(() => {
      while (next < ctx.currentTime + 0.1) {
        if (next >= ctx.currentTime) {
          const o = ctx.createOscillator(),
            g = ctx.createGain();
          o.frequency.value =
            beat % (beats * subdivisions) === 0
              ? 1200
              : beat % subdivisions === 0
                ? 800
                : 600;
          g.gain.setValueAtTime(beat % subdivisions === 0 ? 0.12 : 0.055, next);
          g.gain.exponentialRampToValueAtTime(0.001, next + 0.045);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(next);
          o.stop(next + 0.05);
          this.nodes.add(o);
          o.onended = () => {
            this.nodes.delete(o);
            o.disconnect();
            g.disconnect();
          };
        }
        next += 60 / (bpm * subdivisions);
        beat++;
      }
    }, 25);
  }
  stop() {
    clearInterval(this.timer);
    this.timer = null;
    for (const o of this.nodes) {
      try {
        o.stop();
      } catch {}
    }
    this.nodes.clear();
  }
}
