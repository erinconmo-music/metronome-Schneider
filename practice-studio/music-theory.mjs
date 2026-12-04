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
export const CHORD_TYPES = Object.freeze({
  major: { name: "Mayor", suffix: "", intervals: [0, 4, 7] },
  minor: { name: "Menor", suffix: "m", intervals: [0, 3, 7] },
  sus2: { name: "Suspendido 2", suffix: "sus2", intervals: [0, 2, 7] },
  sus4: { name: "Suspendido 4", suffix: "sus4", intervals: [0, 5, 7] },
  add9: { name: "Mayor añadido 9", suffix: "add9", intervals: [0, 4, 7, 14] },
  maj7: { name: "Séptima mayor", suffix: "maj7", intervals: [0, 4, 7, 11] },
  min7: { name: "Séptima menor", suffix: "m7", intervals: [0, 3, 7, 10] },
  dominant7: {
    name: "Séptima dominante",
    suffix: "7",
    intervals: [0, 4, 7, 10],
  },
  dim: { name: "Disminuido", suffix: "dim", intervals: [0, 3, 6] },
  aug: { name: "Aumentado", suffix: "aug", intervals: [0, 4, 8] },
  sixth: { name: "Sexta mayor", suffix: "6", intervals: [0, 4, 7, 9] },
  min9: { name: "Novena menor", suffix: "m9", intervals: [0, 3, 7, 10, 14] },
});
export function chordNotes(root, type = "major", inversion = 0, octave = 3) {
  if (
    !Number.isInteger(root) ||
    root < 0 ||
    root > 11 ||
    !CHORD_TYPES[type] ||
    !Number.isInteger(inversion) ||
    inversion < 0 ||
    inversion >= CHORD_TYPES[type].intervals.length ||
    !Number.isInteger(octave) ||
    octave < 1 ||
    octave > 6
  )
    throw Error("Acorde inválido");
  const notes = CHORD_TYPES[type].intervals
    .map((n) => 12 * (octave + 1) + root + n)
    .sort((a, b) => a - b);
  for (let i = 0; i < inversion; i++) {
    let n = notes.shift() + 12;
    while (n <= notes.at(-1)) n += 12;
    notes.push(n);
  }
  return notes;
}
export function noteName(midi) {
  if (!Number.isInteger(midi) || midi < 0 || midi > 127)
    throw Error("Nota inválida");
  return NOTES[midi % 12] + (Math.floor(midi / 12) - 1);
}
export function chordName(root, type, inversion = 0) {
  const notes = chordNotes(root, type, inversion);
  return (
    NOTES[root] +
    CHORD_TYPES[type].suffix +
    (inversion ? "/" + NOTES[notes[0] % 12] : "")
  );
}
export function scaleChords(root, minor = false) {
  if (!Number.isInteger(root) || root < 0 || root > 11)
    throw Error("Tonalidad inválida");
  return (minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(
    (offset, i) => ({
      root: (root + offset) % 12,
      type: (minor
        ? ["minor", "dim", "major", "minor", "minor", "major", "major"]
        : ["major", "minor", "minor", "major", "major", "minor", "dim"])[i],
      degree: (minor
        ? ["i", "ii°", "III", "iv", "v", "VI", "VII"]
        : ["I", "ii", "iii", "IV", "V", "vi", "vii°"])[i],
    }),
  );
}
