import {preferredKey} from "./chart-format.mjs";
// WLS presentation adapter. LV's six probability heads are NOT calibrated chord confidence.
export const LV_SOURCE = "lv-chordia-v1";
export const LV_REVISION = "30ca3b290eeed981539a6c8a757da18613972b21";
export const DISCLAIMER =
  "Los acordes son aproximados y el análisis puede cometer errores. Escucha y corrige antes de usar o compartir el chart.";
const ROOTS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARPS = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];
const FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const QUALITIES = {
  maj: "",
  min: "m",
  sus2: "sus2",
  sus4: "sus4",
  "sus4(b7)": "7sus4",
  13: "13",
  11: "11",
  min9: "m9",
  9: "9",
  maj9: "maj9",
  dim7: "dim7",
  hdim7: "m7b5",
  min7: "m7",
  7: "7",
  maj7: "maj7",
  dim: "dim",
  aug: "aug",
};
const DEGREES = { 2: 2, 3: 4, b3: 3, 5: 7, b7: 10 };
export function pitchClass(root) {
  const m = /^([A-G])([#b]?)$/.exec(root || "");
  return m
    ? (ROOTS[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12
    : null;
}
export function fromHarte(label) {
  if (label === "N") return "N";
  const m = /^([A-G][#b]?):([^/]+)(?:\/(b?\d))?$/.exec(label || "");
  if (
    !m ||
    !Object.hasOwn(QUALITIES, m[2]) ||
    (m[3] && !Object.hasOwn(DEGREES, m[3]))
  )
    return "N";
  const bass = m[3]
    ? "/" +
      (m[1].includes("b") || m[3].startsWith("b") ? FLATS : SHARPS)[
        (pitchClass(m[1]) + DEGREES[m[3]]) % 12
      ]
    : "";
  return m[1] + QUALITIES[m[2]] + bass;
}
export function normalizeLVChords(raw, duration) {
  if (!Array.isArray(raw) || !Number.isFinite(duration) || duration <= 0)
    return [];
  const result = [];
  for (const row of raw) {
    if (
      !Array.isArray(row) ||
      !Number.isFinite(row[0]) ||
      !Number.isFinite(row[1]) ||
      typeof row[2] !== "string"
    )
      continue;
    const start = Math.max(0, row[0]),
      end = Math.min(duration, row[1]);
    if (
      end <= start ||
      start >= duration ||
      (result.length && start < result.at(-1).end - 1e-8)
    )
      continue;
    const chord = fromHarte(row[2]);
    const previous = result.at(-1);
    if (previous?.chord === chord && Math.abs(previous.end - start) < 1e-7)
      previous.end = end;
    else
      result.push({
        start,
        end,
        chord,
        label: row[2],
        confidence: null,
        edited: false,
      });
  }
  return result;
}
export function estimateKeyFromChords(chords) {
  const chroma = Array(12).fill(0),
    roots = new Set();
  for (const c of chords) {
    const m = /^([A-G][#b]?)(.*?)(?:\/[A-G][#b]?)?$/.exec(c.chord);
    if (!m || c.chord === "N") continue;
    const root = pitchClass(m[1]),
      minor = m[2].startsWith("m") && !m[2].startsWith("maj");
    roots.add(root);
    const tones =
      m[2].includes("dim") || m[2].includes("b5")
        ? [0, 3, 6]
        : m[2].includes("sus2")
          ? [0, 2, 7]
          : m[2].includes("sus4")
            ? [0, 5, 7]
            : [0, minor ? 3 : 4, 7];
    for (const t of tones)
      chroma[(root + t) % 12] += (c.end - c.start) / tones.length;
  }
  if (roots.size < 2)
    return {
      key: null,
      keyConfidence: null,
      keyMethod: "duration-weighted-chords",
    };
  const profiles = [
    [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88],
    [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17],
  ];
  const options = [],
    mean = chroma.reduce((a, b) => a + b, 0) / 12;
  for (let root = 0; root < 12; root++)
    for (let minor = 0; minor < 2; minor++) {
      const p = profiles[minor],
        pm = p.reduce((a, b) => a + b, 0) / 12;
      let numerator = 0,
        a = 0,
        b = 0;
      for (let i = 0; i < 12; i++) {
        const x = chroma[(root + i) % 12] - mean,
          y = p[i] - pm;
        numerator += x * y;
        a += x * x;
        b += y * y;
      }
      options.push({
        key: preferredKey(SHARPS[root] + (minor ? "m" : "")),
        score: numerator / Math.max(1e-12, Math.sqrt(a * b)),
      });
    }
  options.sort((a, b) => b.score - a.score);
  return {
    key: options[0].score > 0.35 ? options[0].key : null,
    keyConfidence: null,
    keyMethod: "duration-weighted-chords",
  };
}
export function activeChordIndex(chords, at) {
  let lo = 0,
    hi = chords.length - 1,
    answer = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (chords[mid].start <= at) {
      answer = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return answer >= 0 && chords[answer].end > at ? answer : -1;
}
export function preserveCorrections(previous, result) {
  return previous?.manualTimeline || previous?.chords?.some((c) => c.edited || c.timingEdited || c.manual)
    ? { ...result, chords: previous.chords || [], manualTimeline:previous.manualTimeline===true, correctionsPreserved: true }
    : result;
}
