import { readChart, validChord } from "./chart-document.mjs";
import { chordLabel } from "./chart-format.mjs";
export function normalizeDocument(raw) {
  if (!Array.isArray(raw)) return null;
  let remaining = 100000,
    paragraphs = 2000,
    runs = 10000;
  return raw.slice(0, 100).map((page) =>
    (Array.isArray(page) ? page : []).slice(0, Math.max(0, paragraphs)).map(
      (p) => (
        paragraphs--,
        {
          align: ["left", "center", "right", "justify"].includes(p?.align)
            ? p.align
            : "left",
          runs: (Array.isArray(p?.runs) ? p.runs : []).filter(r => !/^\s*\d{1,3}:\d{2}(?:\.\d+)?\s*[·|]\s*$/.test(String(r?.text || "")))
            .slice(0, Math.max(0, runs))
            .map((r) => {
              runs--;
              const text = String(r?.text || "").slice(
                0,
                Math.max(0, remaining),
              );
              remaining -= text.length;
              return {
                text,
                ...(Number.isFinite(r?.size)&&r.size>=8&&r.size<=48?{size:r.size}:{}),
                ...(/^#[0-9a-f]{6}$/i.test(r?.color)?{color:r.color.toLowerCase()}:{}),
                ...(/^#[0-9a-f]{6}$/i.test(r?.highlight)?{highlight:r.highlight.toLowerCase()}:{}),
                ...(r?.italic===true?{italic:true}:{}),
                bold: r?.bold === true,
                underline: r?.underline === true,
                chord: validChord(r?.chord) ? r.chord : "",
              };
            })
            .filter((r) => r.text || r.chord),
        }
      ),
    ),
  ).map(page=>{
    const packed=[];
    for(const p of page){
      const instrumental=p.runs.some(r=>r.chord)&&p.runs.every(r=>!r.text.trim()),last=packed.at(-1);
      if(instrumental&&last?.runs.some(r=>r.chord)&&last.runs.every(r=>!r.text.trim())&&last.runs.length+p.runs.length<=8)last.runs.push(...p.runs);
      else packed.push(p);
    }
    return packed;
  });
}
export function migrateDocument(text) {
  if (!String(text || "").trim()) return [[{ align: "left", runs: [] }]];
  const paragraphs = [];
  for (const section of readChart(text)) {
    if (section.label)
      paragraphs.push({
        align: "left",
        runs: [{ text: section.label, bold: true }],
      });
    let offset = 0;
    for (const line of section.text.split("\n")) {
      const points = new Set([0, line.length]);
      for (const r of [...section.anchors, ...section.bold]) {
        if (r.at <= offset + line.length && r.end >= offset) {
          points.add(Math.max(0, r.at - offset));
          points.add(Math.min(line.length, r.end - offset));
        }
      }
      const sorted = [...points].sort((a, b) => a - b),
        runs = [];
      sorted.forEach((at, i) => {
        const absolute = offset + at,
          anchor = section.anchors.find((a) => a.at === absolute);
        const text = line.slice(at, sorted[i + 1] ?? at);
        if (text || anchor)
          runs.push({
            text,
            bold:
              section.bold.some((a) => absolute >= a.at && absolute < a.end) ||
              !!anchor,
            chord: anchor?.chord || "",
          });
      });
      paragraphs.push({ align: "left", runs });
      offset += line.length + 1;
    }
  }
  return normalizeDocument([paragraphs]);
}
export function documentText(pages, settings = {}) {
  return (normalizeDocument(pages) || [])
    .map((page) =>
      page
        .map((p) => {
          let text = "",
            chords = "",
            has = false;
          for (const r of p.runs) {
            const label = r.chord ? chordLabel(r.chord, settings) : "";
            if (label) {
              chords = chords.padEnd(text.length, " ") + label;
              has = true;
            }
            text += r.text;
          }
          return (has ? chords.trimEnd() + "\n" : "") + text;
        })
        .join("\n"),
    )
    .join("\n\f\n");
}
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c],
  );
export function documentXML(pages, settings = {}) {
  const run = (text, r = {}, chord = false) =>
    `<w:r><w:rPr><w:rFonts w:ascii="Montserrat" w:hAnsi="Montserrat"/><w:sz w:val="${chord ? 20 : Math.round((r.size||14)*2)}"/>${r.bold ? "<w:b/>" : ""}${r.italic?"<w:i/>":""}${r.color?`<w:color w:val="${r.color.slice(1)}"/>`:""}${r.highlight?`<w:shd w:fill="${r.highlight.slice(1)}"/>`:""}${r.underline ? '<w:u w:val="single"/>' : ""}${chord ? '<w:vertAlign w:val="superscript"/>' : ""}</w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  const body = (normalizeDocument(pages) || [])
    .map(
      (page, i) =>
        (i ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : "") +
        page
          .map(
            (p) =>
              `<w:p><w:pPr><w:jc w:val="${p.align === "justify" ? "both" : p.align}"/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>${p.runs.map((r) => (r.chord ? run(chordLabel(r.chord, settings) + " ", {}, true) : "") + run(r.text, r)).join("")}</w:p>`,
          )
          .join(""),
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`;
}

// Read-only projections never mutate the source document or deduplicate repetitions.
export function documentLyrics(pages) {
  return (normalizeDocument(pages)||[]).flat().map(p=>p.runs.map(r=>r.text).join("").trim()).filter(text=>text.replace(/[\s\u200b\ufeff]/g,"")).join("\n");
}
export function documentChords(pages, settings={}) {
  return (normalizeDocument(pages)||[]).flat().flatMap(p=>p.runs.filter(r=>r.chord).map(r=>chordLabel(r.chord,settings)));
}

// Chord-only pages carry musical information even when their lyric runs are blank.
export function isBlankPage(page) {
  return !Array.isArray(page) || page.every(p =>
    !(p?.runs || []).some(r => r.chord || String(r.text || "").replace(/[\s\u200b\ufeff]/g, "")));
}
