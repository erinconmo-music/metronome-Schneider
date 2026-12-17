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
// Common enharmonic spellings remain selectable; pitch identity is separate.
export const KEY_ROOTS = ["C", "C#", "Db", "D", "D#", "Eb", "E", "F", "F#", "Gb", "G", "G#", "Ab", "A", "A#", "Bb", "B", "Cb"];
const FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const LETTERS = Object.keys(NATURAL);
export function keyNotes(key = "C") {
  const root = /^([A-G](?:#|b)?)/.exec(key)?.[1] || "C";
  const first = LETTERS.indexOf(root[0]), tonic = notePC(root);
  const intervals = /m$/.test(key) ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
  return intervals.map((v,i) => {
    const letter=LETTERS[(first+i)%7];
    let d=(tonic+v-NATURAL[letter]+12)%12;
    if(d>6)d-=12;
    return letter+(d<0?"b".repeat(-d):"#".repeat(d));
  });
}
export function spellNote(pc, key = "C") {
  pc=(pc%12+12)%12;
  const scale=keyNotes(key), diatonic=scale.find(n=>notePC(n)===pc);
  if(diatonic)return diatonic;
  // Leading tone in minor is normally raised (e.g. F# in G minor).
  if(/m$/.test(key)&&pc===(notePC(key)+11)%12){
    const seventh=scale[6],letter=seventh[0];
    let d=(pc-NATURAL[letter]+12)%12;if(d>6)d-=12;
    return letter+(d<0?"b".repeat(-d):"#".repeat(d));
  }
  return (scale.some(n=>n.includes("b"))?FLATS:NOTES)[pc];
}
export function preferredKey(key){
  const minor=/m$/.test(key),roots=minor?["C","C#","D","Eb","E","F","F#","G","G#","A","Bb","B"]:["C","Db","D","Eb","E","F","F#","G","Ab","A","Bb","B"];
  return roots[notePC(key)]+(minor?"m":"");
}
export function transposeKey(key, shift = 0) {
  if (!Number(shift)) return String(key || "C");
  const minor=/m$/.test(key), pc=(notePC(key)+Number(shift)%12+12)%12;
  const roots=minor?["C","C#","D","Eb","E","F","F#","G","G#","A","Bb","B"]:FLATS;
  return roots[pc]+(minor?"m":"");
}
export function transposeChord(chord, shift = 0, key) {
  const effective=key?transposeKey(key,shift):null;
  return String(chord).replace(/(^|\/)([A-G](?:#|b)?)/g, (_,sep,n)=>{
    if(!effective)return sep+(Number(shift)?NOTES[(notePC(n)+Number(shift)%12+12)%12]:n);
    const pc=(notePC(n)+Number(shift)+12)%12;
    const inScale=keyNotes(effective).some(note=>notePC(note)===pc);
    const leading=/m$/.test(effective)&&pc===(notePC(effective)+11)%12;
    // Preserve an explicitly written chromatic accidental when no transposition is applied.
    return sep+(!Number(shift)&&!inScale&&!leading?n:spellNote(pc,effective));
  });
}
export function chordLabel(
  chord,
  { shift = 0, notation = "american", key = "C" } = {},
) {
  if (chord === "N") return "N.C.";
  const moved = transposeChord(chord, shift, key),
    effective = transposeKey(key, shift);
  return moved.replace(
    /(^|\/)([A-G](?:#|b)?)([^/]*)/g,
    (_, sep, root, quality) => {
      if (notation === "solfege" || notation === "french")
        return (
          sep +
          ({C:"Do",D:notation==="french"?"Ré":"Re",E:"Mi",F:"Fa",G:"Sol",A:"La",B:"Si"}[root[0]] + root.slice(1).replaceAll("b","♭").replaceAll("#","♯")) +
          quality
        );
      if (notation === "german")
        return (
          sep + (root === "B" ? "H" : root === "Bb" ? "B" : root) + quality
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
