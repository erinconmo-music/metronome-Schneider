export const NOTES = [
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
const NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function notePC(name) {
  const m = String(name).match(/^([A-G])([#b]?)/);
  return m
    ? (NATURAL[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12) % 12
    : 0;
}
export function transposeChord(chord, shift = 0) {
  return String(chord).replace(
    /(^|\/)([A-G](?:#|b)?)/g,
    (_, sep, n) => sep + NOTES[(notePC(n) + (shift % 12) + 12) % 12],
  );
}
export function transposeKey(key, shift = 0) {
  return (
    NOTES[(notePC(key) + (shift % 12) + 12) % 12] + (/m$/.test(key) ? "m" : "")
  );
}
export function chordLabel(
  chord,
  { shift = 0, notation = "american", key = "C" } = {},
) {
  if (chord === "N") return "N.C.";
  const moved = transposeChord(chord, shift),
    effective = transposeKey(key, shift);
  return moved.replace(
    /(^|\/)([A-G](?:#|b)?)([^/]*)/g,
    (_, sep, root, quality) => {
      if (notation === "solfege" || notation === "french")
        return (
          sep +
          [
            "Do",
            "Do♯",
            notation === "french" ? "Ré" : "Re",
            notation === "french" ? "Ré♯" : "Re♯",
            "Mi",
            "Fa",
            "Fa♯",
            "Sol",
            "Sol♯",
            "La",
            "La♯",
            "Si",
          ][notePC(root)] +
          quality
        );
      if (notation === "german")
        return (
          sep + (root === "B" ? "H" : root === "A#" ? "B" : root) + quality
        );
      if (notation === "nashville" || notation === "roman") {
        // Nashville uses the major reference scale; minor tonic is written 1m.
        const delta = (notePC(root) - notePC(effective) + 12) % 12,
          degree = [
            "1",
            "♭2",
            "2",
            "♭3",
            "3",
            "4",
            "♯4",
            "5",
            "♭6",
            "6",
            "♭7",
            "7",
          ][delta];
        if (notation === "nashville") return sep + degree + quality;
        const romans = ["I", "II", "III", "IV", "V", "VI", "VII"];
        const number = Number(degree.at(-1));
        let roman = romans[number - 1];
        if (/^m(?!aj)/.test(quality) || quality.startsWith("dim"))
          roman = roman.toLowerCase();
        return (
          sep +
          degree.slice(0, -1) +
          roman +
          quality.replace(/^m(?!aj)/, "").replace(/^dim/, "°")
        );
      }
      return sep + root + quality;
    },
  );
}
export function navigateMarker(marks, position, direction) {
  const ordered = [...marks].sort((a, b) => a.at - b.at);
  return direction > 0
    ? ordered.find((m) => m.at > position + 0.05) || ordered[0]
    : ordered.filter((m) => m.at < position - 0.05).at(-1) || ordered.at(-1);
}
export function expandBeats(
  beats,
  multiplier = 1,
  offset = 0,
  duration = Infinity,
) {
  const source = beats
    .filter(Number.isFinite)
    .filter((t, i, a) => i === 0 || t > a[i - 1]);
  let result = [];
  if (multiplier === 0.5) result = source.filter((_, i) => i % 2 === 0);
  else if (multiplier === 2) {
    for (let i = 0; i < source.length; i++) {
      result.push(source[i]);
      if (i < source.length - 1) result.push((source[i] + source[i + 1]) / 2);
    }
  } else result = source;
  return result.map((t) => t + offset).filter((t) => t >= 0 && t < duration);
}
export function anchorLyrics(words, chords, syllabify) {
  const usable = chords.filter((c) => c.chord && c.chord !== "N");
  let previous = "",
    line = 0;
  const out = [];
  for (const word of words) {
    const pieces = syllabify(word.text),
      text = [];
    for (let i = 0; i < pieces.length; i++) {
      const fraction =
          pieces.slice(0, i).join("").length / Math.max(1, word.text.length),
        at = word.start + (word.end - word.start) * fraction;
      const active = usable.filter((c) => c.start <= at + 0.08).at(-1);
      const chord = active?.chord;
      text.push(
        chord && chord !== previous ? `[${chord}]**${pieces[i]}**` : pieces[i],
      );
      if (chord) previous = chord;
    }
    out.push(text.join(""));
    line++;
    if (/[.!?]$/.test(word.text) || line >= 10) {
      out.push("\n");
      line = 0;
    }
  }
  return out.join(" ").replace(/ *\n */g, "\n");
}
