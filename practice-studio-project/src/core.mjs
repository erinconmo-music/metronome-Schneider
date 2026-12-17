export const clamp = (x, min, max, fallback = min) =>
  Number.isFinite(Number(x))
    ? Math.min(max, Math.max(min, Number(x)))
    : fallback;
export function time(t) {
  t = Math.max(0, Number(t) || 0);
  return `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
}
export const defaults = () => ({
  tempo: 100,
  clickRate: 1,
  clickUseMap: true,
  clickOffset: 0,
  clickVolume: 70,
  pitch: 0,
  cents: 0,
  volume: 75,
  pan: 0,
  eq: [0, 0, 0, 0, 0],
  mode: "stereo",
  a: 0,
  b: 0,
  loop: false,
  bpm: 100,
  metro: false,
  beats: 4,
  trainer: false,
  step: 5,
  every: 4,
  target: 100,
  marks: [],
  notes: "",
});
export function settings(raw = {}, duration = 0) {
  const d = defaults();
  for (const [k, min, max] of [
    ["tempo", 25, 200],
    ["pitch", -12, 12],
    ["cents", -50, 50],
    ["volume", 0, 100],
    ["clickVolume", 0, 100],
    ["pan", -1, 1],
    ["bpm", 30, 300],
    ["beats", 1, 12],
    ["step", 1, 20],
    ["every", 1, 32],
    ["target", 25, 200],
  ])
    d[k] = clamp(raw[k] ?? d[k], min, max, d[k]);
  d.clickUseMap = raw.clickUseMap !== false;
  d.clickRate = [0.5, 1, 2].includes(raw.clickRate) ? raw.clickRate : 1;
  d.clickOffset = clamp(raw.clickOffset ?? 0, -5, 5, 0);
  d.a = clamp(raw.a, 0, Math.max(0, duration - 0.05));
  d.b = clamp(
    raw.b || duration,
    d.a + 0.05,
    Math.max(duration, d.a + 0.05),
    duration,
  );
  d.loop = raw.loop === true;
  d.metro = raw.metro === true;
  d.trainer = raw.trainer === true;
  d.mode = ["stereo", "mono", "left", "right", "center"].includes(raw.mode)
    ? raw.mode
    : "stereo";
  d.eq = d.eq.map((_, i) => clamp(raw.eq?.[i] ?? 0, -12, 12, 0));
  d.notes = typeof raw.notes === "string" ? raw.notes.slice(0, 20000) : "";
  d.marks = Array.isArray(raw.marks)
    ? raw.marks
        .slice(0, 200)
        .filter(
          (m) =>
            m &&
            Number.isFinite(m.at) &&
            m.at >= 0 &&
            m.at <= duration &&
            typeof m.name === "string",
        )
        .map((m) => ({
          id: typeof m.id === "string" ? m.id.slice(0, 80) : String(m.at),
          at: m.at,
          name: m.name.slice(0, 100),
          ...(m.kind === "downbeat" ? {kind:"downbeat"} : {}),
        }))
    : [];
  return d;
}
export function wav(buffer) {
  const channels = buffer.numberOfChannels,
    length = buffer.length,
    data = new ArrayBuffer(44 + length * channels * 2),
    v = new DataView(data);
  const str = (at, s) =>
    [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, data.byteLength - 8, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, channels, true);
  v.setUint32(24, buffer.sampleRate, true);
  v.setUint32(28, buffer.sampleRate * channels * 2, true);
  v.setUint16(32, channels * 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, length * channels * 2, true);
  const arrays = Array.from({ length: channels }, (_, c) =>
    buffer.getChannelData(c),
  );
  let at = 44;
  for (let i = 0; i < length; i++)
    for (let c = 0; c < channels; c++) {
      const x = Math.min(1, Math.max(-1, arrays[c][i] || 0));
      v.setInt16(at, Math.round(x * (x < 0 ? 32768 : 32767)), true);
      at += 2;
    }
  return new Blob([data], { type: "audio/wav" });
}
export function exercise(ctx) {
  const sr = ctx.sampleRate,
    b = ctx.createBuffer(2, sr * 16, sr),
    notes = [
      261.6256, 329.6276, 391.9954, 523.2511, 440, 349.2282, 293.6648, 391.9954,
    ];
  for (let c = 0; c < 2; c++) {
    const a = b.getChannelData(c);
    for (let i = 0; i < a.length; i++) {
      const t = i / sr,
        n = Math.floor(t * 2),
        u = t % 0.5,
        f = notes[n % notes.length];
      a[i] =
        0.22 *
          Math.exp(-u * 7) *
          (Math.sin(2 * Math.PI * f * t) +
            0.22 * Math.sin(4 * Math.PI * f * t)) +
        0.035 * Math.exp(-(t % 0.5) * 70) * Math.sin(2 * Math.PI * 1000 * t);
    }
  }
  return b;
}
