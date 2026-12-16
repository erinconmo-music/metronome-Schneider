import { normalizeDocument } from "./rich-document.mjs";
import { validChord } from "./chart-document.mjs";
export const fold = (text) =>
  String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ]/g, "");
const words = (text) => String(text || "").match(/\S+/g) || [];
export function normalizeTranscript(raw) {
  if (!raw || !Array.isArray(raw.segments))
    throw Error("Transcripción inválida.");
  if (raw.segments.length > 2000)
    throw Error("Demasiados fragmentos para el piloto.");
  let last = 0,
    count = 0;
  const segments = raw.segments
    .slice(0, 2000)
    .map((s) => {
      const start = Number(s.start),
        end = Number(s.end);
      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start < last ||
        end <= start ||
        end > 1800.1
      )
        throw Error("Tiempos de transcripción inválidos.");
      last = start;
      const timed = (s.words || []).map((w) => {
        const a = Number(w.start),
          b = Number(w.end),
          text = String(w.word || "").trim();
        if (
          !text ||
          text.length > 150 ||
          !Number.isFinite(a) ||
          !Number.isFinite(b) ||
          a < 0 ||
          b > 1800.1 ||
          b < a
        )
          throw Error("Palabra o tiempo inválido.");
        if (++count > 18000) throw Error("Demasiadas palabras.");
        return {
          word: text,
          start: a,
          end: b,
          probability: Number.isFinite(w.probability) ? w.probability : null,
        };
      });
      for (let i = 1; i < timed.length; i++)
        if (timed[i].start < timed[i - 1].start)
          throw Error("Palabras desordenadas.");
      // Whisper's word alignment may extend outside its coarse segment bounds
      // (observed up to 600 ms on a real song). Preserve word times verbatim;
      // expand the display segment rather than rejecting the complete transcript.
      const wordStart = timed[0]?.start ?? start,
        wordEnd = timed.reduce((n, w) => Math.max(n, w.end), end);
      return {
        start: Math.min(start, wordStart),
        end: wordEnd,
        text: timed.map((w) => w.word).join(" "),
        words: timed,
      };
    })
    .filter((s) => s.words.length);
  if (!segments.length)
    throw Error(
      "No se reconocieron palabras. Prueba otra grabación o importa la letra manualmente.",
    );
  return {
    segments,
    language: String(raw.language || "").slice(0, 10),
    model: String(raw.model || "").slice(0, 100),
  };
}
function similarity(a, b) {
  if (a === b) return 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++)
      row[j] = Math.min(
        row[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    prev = row;
  }
  return 1 - prev[b.length] / Math.max(1, a.length, b.length);
}
// The recording is the source of order, timing and repetitions. Never insert,
// delete or deduplicate words using reference lyrics; only propose 1:1 changes.
export function compareReference(transcript, reference) {
  const ref = words(reference).slice(0, 12000),
    normalized = ref.map(fold),
    positions = new Map();
  normalized.forEach((word, i) => {
    if (word.length > 2) {
      if (!positions.has(word)) positions.set(word, []);
      positions.get(word).push(i);
    }
  });
  let changed = 0,
    matched = 0,
    total = 0;
  const segments = transcript.segments.map((segment) => {
    const source = segment.words.map((w) => fold(w.word)),
      starts = new Set();
    source.forEach((w, i) => {
      for (const at of (positions.get(w) || []).slice(0, 100)) {
        const from = at - i;
        if (from >= 0 && from + source.length <= ref.length) starts.add(from);
      }
    });
    let best = null;
    for (const start of [...starts].slice(0, 250)) {
      const exact = source.map((w, i) => w === normalized[start + i]),
        anchors = exact.filter(Boolean).length;
      const score = anchors / source.length;
      if (!best || score > best.score) best = { start, exact, anchors, score };
    }
    total += source.length;
    if (best) matched += best.anchors;
    const safe =
      best && source.length >= 4 && best.anchors >= 3 && best.score >= 0.7;
    const corrected = segment.words.map((w, i) => {
      let proposal = w.word;
      // Require contextual agreement plus a close spelling, avoiding theological
      // synonyms, invented lines and replacement of improvised live phrases.
      if (
        safe &&
        !best.exact[i] &&
        source[i].length >= 3 &&
        similarity(source[i], normalized[best.start + i]) >= 0.65 &&
        (best.exact[i - 1] || best.exact[i + 1])
      )
        proposal = ref[best.start + i];
      const differs = proposal !== w.word;
      if (differs) changed++;
      return { ...w, original: w.word, word: proposal, corrected: differs };
    });
    return {
      ...segment,
      words: corrected,
      text: corrected.map((w) => w.word).join(" "),
      referenceMatch: best?.score || 0,
    };
  });
  return {
    ...transcript,
    segments,
    comparison: {
      changed,
      match: total ? matched / total : 0,
      policy: "recording-order-one-to-one",
    },
  };
}
const stamp = (n) =>
  `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`;
export function transcriptDocument(transcript, chords = []) {
  if (chords.length > 10000)
    throw Error(
      "Demasiados acordes para este documento. Divide el audio en partes.",
    );
  const usable = chords
    .filter(
      (c) =>
        Number.isFinite(c.start) &&
        Number.isFinite(c.end) &&
        c.end > c.start &&
        validChord(c.chord) &&
        c.chord !== "N" &&
        c.chord !== "N.C.",
    )
    .slice(0, 10000)
    .sort((a, b) => a.start - b.start);
  const paragraphs = [],
    used = new Set();
  const emitInstrumental = (before) => {
    for (let i = 0; i < usable.length; i++) {
      const c = usable[i];
      if (!used.has(i) && c.start < before) {
        paragraphs.push({
          align: "left",
          runs: [
            { text: `${stamp(c.start)} · `, size: 10 },
            { text: " ", chord: c.chord },
          ],
        });
        used.add(i);
      }
    }
  };
  for (const s of transcript.segments) {
    emitInstrumental(s.start);
    const assignments = new Map();
    usable.forEach((c, i) => {
      if (used.has(i) || c.start < s.start || c.start >= s.end) return;
      // Nearest recognized word, not a claim of syllable-accurate alignment.
      let at = 0;
      for (let j = 1; j < s.words.length; j++)
        if (
          Math.abs(s.words[j].start - c.start) <
          Math.abs(s.words[at].start - c.start)
        )
          at = j;
      if (!assignments.has(at)) assignments.set(at, []);
      assignments.get(at).push(c.chord);
      used.add(i);
    });
    const runs = [];
    s.words.forEach((w, i) => {
      const labels = assignments.get(i) || [];
      for (const label of labels.slice(0, -1))
        runs.push({ text: " ", chord: label });
      runs.push({
        text: w.word + (i === s.words.length - 1 ? "" : " "),
        chord: labels.at(-1) || "",
        bold: !!labels.length,
      });
    });
    paragraphs.push({ align: "left", runs });
  }
  emitInstrumental(Infinity);
  // Keep page lengths reasonable; each repeated segment remains its own row.
  const pages = [];
  for (let i = 0; i < paragraphs.length; i += 28)
    pages.push(paragraphs.slice(i, i + 28));
  const runs = paragraphs.reduce((n, p) => n + p.runs.length, 0),
    chars = paragraphs.reduce(
      (n, p) => n + p.runs.reduce((m, r) => m + r.text.length, 0),
      0,
    );
  if (
    pages.length > 100 ||
    paragraphs.length > 2000 ||
    runs > 10000 ||
    chars > 95000
  )
    throw Error(
      "El resultado supera el tamaño del editor. No se importó ningún fragmento; divide el audio en partes.",
    );
  return normalizeDocument(pages.length ? pages : [[]]);
}
