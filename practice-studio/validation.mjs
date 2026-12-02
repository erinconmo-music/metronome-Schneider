import { clamp } from "./core.mjs?v=3.0.0";
export function analysisData(raw, duration) {
  if (!raw || typeof raw !== "object") return null;
  const key = /^[A-G][#b]?m?$/.test(raw.key) ? raw.key : "C",
    beats = (Array.isArray(raw.beats) ? raw.beats : [])
      .slice(0, 100000)
      .filter((t) => Number.isFinite(t) && t >= 0 && t < duration)
      .sort((a, b) => a - b)
      .filter((t, i, a) => !i || t > a[i - 1]);
  const chords = (Array.isArray(raw.chords) ? raw.chords : [])
    .slice(0, 10000)
    .filter(
      (c) =>
        c &&
        Number.isFinite(c.start) &&
        Number.isFinite(c.end) &&
        c.start >= 0 &&
        c.end <= duration + 0.1 &&
        c.end > c.start &&
        /^(?:N|[A-G][#b]?[A-Za-z0-9#b+()°ø/−-]{0,24})$/.test(c.chord),
    )
    .map((c) => ({
      start: c.start,
      end: c.end,
      chord: c.chord,
      confidence: clamp(c.confidence, 0, 1),
    }));
  return {
    bpm: clamp(raw.bpm, 0, 300),
    beats,
    key,
    chords,
    keyConfidence: clamp(raw.keyConfidence, 0, 1),
    duration,
  };
}
export function chartData(raw) {
  if (!raw || typeof raw !== "object") return null;
  const scores = (Array.isArray(raw.scores) ? raw.scores : [])
    .slice(0, 20)
    .filter(
      (s) =>
        s &&
        typeof s.xml === "string" &&
        s.xml.length <= 8 * 1024 * 1024 &&
        !/<!ENTITY|<\s*script/i.test(s.xml),
    )
    .map((s) => ({
      xml: s.xml,
      title: String(s.title || "Partitura").slice(0, 150),
      measureCount: Math.round(clamp(s.measureCount, 1, 10000)),
      fromMeasure: Math.round(clamp(s.fromMeasure, 1, 10000)),
      toMeasure: Math.round(clamp(s.toMeasure, 1, 10000)),
    }));
  return {
    text: typeof raw.text === "string" ? raw.text.slice(0, 100000) : "",
    key: /^[A-G][#b]?m?$/.test(raw.key) ? raw.key : "C",
    shift: Math.round(clamp(raw.shift, -12, 12, 0)),
    notation: [
      "american",
      "solfege",
      "french",
      "german",
      "nashville",
      "roman",
    ].includes(raw.notation)
      ? raw.notation
      : "american",
    scores,
  };
}
