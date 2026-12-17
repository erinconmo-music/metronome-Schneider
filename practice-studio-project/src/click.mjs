import { expandBeats } from "./chart-format.mjs";
export function clickEvents(beats, duration, multiplier=1, offset=0, measure=4, downbeat=null) {
  const times=expandBeats(beats,multiplier,0,Infinity);
  let anchor=0, correction=0;
  if(Number.isFinite(downbeat)&&times.length){
    anchor=times.reduce((best,t,i)=>Math.abs(t-downbeat)<Math.abs(times[best]-downbeat)?i:best,0);
    correction=downbeat-times[anchor];
  }
  return times.map((t,i)=>({at:t+correction+offset,accent:Math.abs(((i-anchor)/multiplier)%measure)<1e-8})).filter(e=>e.at>=0&&e.at<duration);
}
export function clickBuffer(
  ctx,
  beats,
  duration,
  multiplier = 1,
  offset = 0,
  measure = 4,
  volume = 100,
  downbeat = null,
) {
  const buffer = ctx.createBuffer(
      1,
      Math.ceil(duration * ctx.sampleRate),
      ctx.sampleRate,
    ),
    data = buffer.getChannelData(0),
    times = clickEvents(beats, duration, multiplier, offset, measure, downbeat);
  for (let i = 0; i < times.length; i++) {
    const start = Math.round(times[i].at * ctx.sampleRate),
      count = Math.round(0.035 * ctx.sampleRate),
      freq = times[i].accent ? 1500 : 1000;
    for (let j = 0; j < count && start + j < data.length; j++)
      data[start + j] +=
        0.24 * Math.max(0,Math.min(100,Number(volume)||0))/100 *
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
      settings.mode,
      settings.clickVolume ?? 70,
      settings.marks?.find(m=>m.kind==="downbeat")?.at ?? null,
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
          settings.clickVolume ?? 70,
          settings.marks?.find(m=>m.kind==="downbeat")?.at ?? null,
        ),
      };
    const source = engine.ctx.createBufferSource();
    // Enter the same time/pitch processor as the song: both signals share latency.
    // In centre-cancellation mode use opposite polarity so the click survives.
    if (settings.mode === "center") {
      const stereo = engine.ctx.createBuffer(
        2,
        this.cache.buffer.length,
        engine.ctx.sampleRate,
      );
      const mono = this.cache.buffer.getChannelData(0);
      stereo.getChannelData(0).set(mono);
      stereo.getChannelData(1).set(mono.map((v) => -v));
      source.buffer = stereo;
    } else source.buffer = this.cache.buffer;
    source.playbackRate.value = settings.tempo / 100;
    source.loop = settings.loop;
    source.loopStart = settings.a;
    source.loopEnd = settings.b;
    source.connect(engine.st);
    this.source = source;
    const when = Math.max(engine.ctx.currentTime, engine.anchor),
      at = when === engine.anchor ? engine.offset : engine.position();
    source.start(when, Math.min(at, duration - 0.001));
  }
}
