import { readChart, validChord } from "./chart-document.mjs?v=3.3.0";
import { chordLabel } from "./chart-format.mjs?v=3.3.0";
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
          runs: (Array.isArray(p?.runs) ? p.runs : [])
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
                bold: r?.bold === true,
                underline: r?.underline === true,
                chord: validChord(r?.chord) ? r.chord : "",
              };
            })
            .filter((r) => r.text || r.chord),
        }
      ),
    ),
  );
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
    `<w:r><w:rPr><w:rFonts w:ascii="Montserrat" w:hAnsi="Montserrat"/><w:sz w:val="${chord ? 20 : 28}"/>${r.bold ? "<w:b/>" : ""}${r.underline ? '<w:u w:val="single"/>' : ""}${chord ? '<w:vertAlign w:val="superscript"/>' : ""}</w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  const body = (normalizeDocument(pages) || [])
    .map(
      (page, i) =>
        (i ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : "") +
        page
          .map(
            (p) =>
              `<w:p><w:pPr><w:jc w:val="${p.align === "justify" ? "both" : p.align}"/><w:spacing w:after="100"/></w:pPr>${p.runs.map((r) => (r.chord ? run(chordLabel(r.chord, settings) + " ", {}, true) : "") + run(r.text, r)).join("")}</w:p>`,
          )
          .join(""),
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`;
}
