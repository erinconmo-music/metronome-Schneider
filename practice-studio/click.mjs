import { expandBeats } from "./chart-format.mjs?v=3.0.0";
export function clickBuffer(
  ctx,
  beats,
  duration,
  multiplier = 1,
  offset = 0,
  measure = 4,
) {
  const buffer = ctx.createBuffer(
      1,
      Math.ceil(duration * ctx.sampleRate),
      ctx.sampleRate,
    ),
    data = buffer.getChannelData(0),
    times = expandBeats(beats, multiplier, offset, duration);
  for (let i = 0; i < times.length; i++) {
    const start = Math.round(times[i] * ctx.sampleRate),
      count = Math.round(0.035 * ctx.sampleRate),
      freq = i % measure === 0 ? 1500 : 1000;
    for (let j = 0; j < count && start + j < data.length; j++)
      data[start + j] +=
        0.24 *
        Math.exp(-j / (ctx.sampleRate * 0.007)) *
        Math.sin((2 * Math.PI * freq * j) / ctx.sampleRate);
  }
  return buffer;
}
export class AlignedClick {
  constructor() {
    this.source = null;
    this.cache = null;
  }
  stop() {
    if (this.source) {
      try {
        this.source.stop();
      } catch {}
      this.source.disconnect();
      this.source = null;
    }
  }
  start(engine, settings, analysis) {
    this.stop();
    if (!engine.running || !settings.metro || !engine.buffer) return;
    const duration = engine.buffer.duration,
      beats =
        settings.clickUseMap && analysis?.beats?.length
          ? analysis.beats
          : Array.from(
              { length: Math.ceil((duration * settings.bpm) / 60) },
              (_, i) => (i * 60) / settings.bpm,
            );
    const signature = [
      analysis,
      settings.clickUseMap,
      settings.clickRate,
      settings.clickOffset,
      settings.beats,
      duration,
      settings.bpm,
    ];
    if (
      !this.cache ||
      !signature.every((v, i) => v === this.cache.signature[i])
    )
      this.cache = {
        signature,
        buffer: clickBuffer(
          engine.ctx,
          beats,
          duration,
          settings.clickRate,
          settings.clickOffset,
          settings.beats,
        ),
      };
    const source = engine.ctx.createBufferSource();
    source.buffer = this.cache.buffer;
    source.playbackRate.value = settings.tempo / 100;
    source.loop = settings.loop;
    source.loopStart = settings.a;
    source.loopEnd = settings.b;
    source.connect(engine.ctx.destination);
    this.source = source;
    const when = Math.max(engine.ctx.currentTime, engine.anchor),
      at = when === engine.anchor ? engine.offset : engine.position();
    source.start(when, Math.min(at, duration - 0.001));
  }
}
