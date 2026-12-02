// The visual editor stores the existing portable ChordPro representation.
export const SECTIONS = [
  "Intro",
  "Verso",
  "Pre-coro",
  "Coro",
  "Hook",
  "Interludio",
  "Puente",
  "Solo",
  "Instrumental",
  "Vamp",
  "Coda",
  "Outro",
];
export const validChord = (value) =>
  /^[A-G][#b]?[A-Za-z0-9#b+()°ø/−-]{0,23}$/.test(value);
export function readChart(text) {
  const sections = [];
  let block = { label: "", text: "", anchors: [], bold: [] };
  const push = () => {
    if (block.label || block.text) sections.push(block);
  };
  for (const line of String(text).slice(0, 100000).split("\n")) {
    const heading = line.match(/^(?:\{comment:\s*(.*?)\}|##?\s+(.*))$/);
    if (heading) {
      push();
      block = {
        label: heading[1] || heading[2],
        text: "",
        anchors: [],
        bold: [],
      };
      continue;
    }
    if (/^\{(?:title|key):.*\}$/.test(line)) continue;
    if (block.text) block.text += "\n";
    let pending = null,
      boldStart = null;
    for (let i = 0; i < line.length; ) {
      const chord = line.slice(i).match(/^\[([^\]\n]+)\]/);
      if (chord) {
        pending = validChord(chord[1]) ? chord[1] : null;
        i += chord[0].length;
        continue;
      }
      if (line.startsWith("**", i)) {
        if (boldStart === null) boldStart = block.text.length;
        else {
          block.bold.push({ at: boldStart, end: block.text.length });
          const inside = block.anchors.filter(
            (a) => a.at >= boldStart && a.at < block.text.length,
          );
          inside.forEach((a, index) => {
            a.end = inside[index + 1]?.at ?? block.text.length;
          });
          boldStart = null;
        }
        i += 2;
        continue;
      }
      const at = block.text.length;
      block.text += line[i++];
      if (pending) {
        block.anchors.push({ at, end: at + 1, chord: pending });
        pending = null;
      }
    }
    if (pending)
      block.anchors.push({
        at: block.text.length,
        end: block.text.length,
        chord: pending,
      });
  }
  push();
  return sections.length
    ? sections
    : [{ label: "Verso 1", text: "", anchors: [], bold: [] }];
}
export function writeChart(sections) {
  return sections
    .map((s) => {
      // Escaping markup delimiters keeps ordinary pasted text from becoming code.
      const text = s.text.replace(
        /[\[\]{}]/g,
        (c) => ({ "[": "［", "]": "］", "{": "｛", "}": "｝" })[c],
      );
      const anchors = new Map(
        s.anchors.filter((a) => validChord(a.chord)).map((a) => [a.at, a]),
      );
      const emphasis = [...s.bold, ...s.anchors]
        .filter((a) => a.end > a.at)
        .sort((a, b) => a.at - b.at);
      const spans = [];
      for (const a of emphasis) {
        const prev = spans.at(-1);
        if (prev && a.at <= prev.end) prev.end = Math.max(prev.end, a.end);
        else spans.push({ at: a.at, end: a.end });
      }
      let output = "";
      for (let i = 0; i <= text.length; i++) {
        if (spans.some((a) => a.end === i)) output += "**";
        if (anchors.has(i)) output += `[${anchors.get(i).chord}]`;
        if (spans.some((a) => a.at === i)) output += "**";
        if (i < text.length) output += text[i];
      }
      const heading = s.label.replace(/[{}\r\n]/g, "").slice(0, 100);
      return (heading ? `{comment: ${heading}}\n` : "") + output;
    })
    .join("\n");
}
export function editText(section, next) {
  const old = section.text;
  let start = 0;
  while (
    start < old.length &&
    start < next.length &&
    old[start] === next[start]
  )
    start++;
  let tail = 0;
  while (
    tail < old.length - start &&
    tail < next.length - start &&
    old[old.length - 1 - tail] === next[next.length - 1 - tail]
  )
    tail++;
  const end = old.length - tail,
    delta = next.length - old.length;
  const move = (items) =>
    items
      .filter((a) => a.end <= start || a.at >= end)
      .map((a) =>
        a.at >= end ? { ...a, at: a.at + delta, end: a.end + delta } : a,
      );
  section.anchors = move(section.anchors);
  section.bold = move(section.bold);
  section.text = next;
}
export function putChord(section, at, end, chord) {
  if (!validChord(chord))
    throw Error(
      "Escribe un acorde americano válido, por ejemplo C, F#m7 o G/B.",
    );
  at = Math.max(0, Math.min(section.text.length, Math.trunc(at)));
  end = Math.max(at, Math.min(section.text.length, Math.trunc(end)));
  section.anchors = section.anchors.filter((a) => a.at !== at);
  section.anchors.push({ at, end, chord });
  section.anchors.sort((a, b) => a.at - b.at);
}
