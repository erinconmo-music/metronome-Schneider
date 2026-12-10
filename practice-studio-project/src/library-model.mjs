import { documentText, normalizeDocument } from "./rich-document.mjs";

export const FORMAT_NAMES = {
  "full-chart": "Chart Profesional",
  "chord-chart": "Letra con acordes",
  "lead-sheet": "Lead sheet",
};
export const SAMPLE_SONGS = [
  [
    "luz-para-el-camino",
    "Luz para el camino",
    "C",
    72,
    "full-chart",
    "Piano y voz",
  ],
  [
    "un-nuevo-amanecer",
    "Un nuevo amanecer",
    "G",
    80,
    "chord-chart",
    "Guitarra y voz",
  ],
  ["en-quietud", "En quietud", "D", 68, "lead-sheet", "Piano y voz"],
  ["una-misma-voz", "Una misma voz", "A", 92, "full-chart", "Banda"],
  ["camino-de-paz", "Camino de paz", "F", 76, "full-chart", "Piano y voz"],
  ["siempre-cerca", "Siempre cerca", "E", 84, "chord-chart", "Guitarra y voz"],
].map(([id, title, key, bpm, format, instrumentation], cover) => ({
  id,
  title,
  key,
  bpm,
  format,
  instrumentation,
  cover,
  artist: "worshipStudioLab",
  genre: "Worship",
  meter: '4/4',
  sample: true,
  published: "2026-12-07",
}));
const fold = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function exploreSongs(items, filters = {}) {
  const {
    query = "",
    key = "",
    artist = "",
    genre = "",
    instrumentation = "",
    format = "",
    sort = "recent",
  } = filters;
  return items
    .filter(
      (s) =>
        (!query ||
          fold(`${s.title} ${s.artist}`).includes(fold(query).trim())) &&
        (!key || s.key === key) &&
        (!artist || s.artist === artist) &&
        (!genre || s.genre === genre) &&
        (!instrumentation || s.instrumentation === instrumentation) &&
        (!format || s.format === format),
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title, "es")
        : (b.published || "").localeCompare(a.published || "") ||
          (a.cover ?? 99) - (b.cover ?? 99),
    );
}
export function youtubeReference(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" || u.username || u.password) return null;
    const host = u.hostname.replace(/^www\./, "");
    const id =
      host === "youtu.be"
        ? u.pathname.slice(1)
        : ["youtube.com", "m.youtube.com"].includes(host)
          ? u.searchParams.get("v") ||
            u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1]
          : null;
    return /^[\w-]{11}$/.test(id || "")
      ? `https://www.youtube.com/watch?v=${id}`
      : null;
  } catch {
    return null;
  }
}
export function readSetlists(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 50)
    .filter(
      (x) =>
        typeof x?.id === "string" &&
        typeof x?.name === "string" &&
        Array.isArray(x?.songs),
    )
    .map((x) => ({
      id: x.id.slice(0, 100),
      name: x.name.trim().slice(0, 100) || "Mi lista",
      songs: [
        ...new Set(
          x.songs
            .filter((s) => typeof s === "string")
            .map((s) => s.slice(0, 100)),
        ),
      ].slice(0, 500),
    }));
}
export function sampleChart(song) {
  const progressions = {
    C: ["C", "Am", "F", "G"],
    G: ["G", "Em", "C", "D"],
    D: ["D", "Bm", "G", "A"],
    A: ["A", "F#m", "D", "E"],
    F: ["F", "Dm", "Bb", "C"],
    E: ["E", "C#m", "A", "B"],
  };
  const c = progressions[song.key];
  const p = (text, bold = false, chord = "") => ({
    align: "left",
    runs: [{ text, bold, chord }],
  });
  const document = normalizeDocument([
    [
      { align: "center", runs: [{ text: song.title, bold: true }] },
      p(`Ejercicio original · ${FORMAT_NAMES[song.format]}`),
      p(`4/4 · ${song.bpm} BPM · ${song.instrumentation}`),
      p("Intro", true),
      { align: "left", runs: c.map((chord) => ({ text: "        ", chord })) },
      p("Verso", true),
      {
        align: "left",
        runs: [
          { text: "Hoy comienza un nuevo día, ", chord: c[0] },
          { text: "tu luz me vuelve a guiar.", chord: c[3] },
        ],
      },
      {
        align: "left",
        runs: [
          { text: "Caminamos en la misma dirección, ", chord: c[1] },
          { text: "contigo todo es más claridad.", chord: c[2] },
        ],
      },
      p("Pre-coro", true),
      p("Tu palabra nos da fuerza,", false, c[2]),
      p("nos levanta y nos hace avanzar.", false, c[3]),
      p("Coro", true),
      p("Luz para el camino,", true, c[0]),
      p("esperanza en la senda,", true, c[3]),
      p("contigo quiero siempre caminar.", true, c[1]),
      p("Puente", true),
      p("Tu verdad nos sostiene,", false, c[2]),
      p("hoy confiamos en tu dirección.", false, c[3]),
      p(
        "Ejercicio de muestra para explorar las herramientas. La pista es una guía instrumental sintetizada.",
      ),
    ],
  ]);
  const scores =
    song.format === "lead-sheet"
      ? [
          {
            title: "Guía melódica original · 4 compases",
            xml: sampleScore(song),
            measureCount: 4,
            fromMeasure: 1,
            toMeasure: 4,
          },
        ]
      : [];
  return {
    document,
    text: documentText(document),
    key: song.key,
    shift: 0,
    notation: "american",
    keySource: "manual",
    scores,
  };
}

function sampleScore(song) {
  // The lead-sheet sample is in D major and includes a genuine, editable MusicXML fragment.
  const melody = [
    ["D", "F", "A", "F"],
    ["B", "D", "F", "D"],
    ["G", "B", "D", "B"],
    ["A", "C", "E", "A"],
  ];
  const roots = ["D", "B", "G", "A"];
  const measures = melody
    .map(
      (notes, i) =>
        `<measure number="${i + 1}">${i === 0 ? "<attributes><divisions>1</divisions><key><fifths>2</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>" : ""}<harmony><root><root-step>${roots[i]}</root-step></root><kind>${i === 1 ? "minor" : "major"}</kind></harmony>${notes.map((step) => `<note><pitch><step>${step}</step>${["F", "C"].includes(step) ? "<alter>1</alter>" : ""}<octave>4</octave></pitch><duration>1</duration><type>quarter</type></note>`).join("")}</measure>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><work><work-title>${song.title}</work-title></work><part-list><score-part id="P1"><part-name>Melodía</part-name></score-part></part-list><part id="P1">${measures}</part></score-partwise>`;
}

// Original instrumental guide: four repeated diatonic chords, generated locally only on demand.
export function sampleAudio(context, song) {
  const roots = {
    C: [48, 57, 53, 55],
    G: [43, 52, 48, 50],
    D: [50, 59, 55, 57],
    A: [45, 54, 50, 52],
    F: [41, 50, 46, 48],
    E: [40, 49, 45, 47],
  }[song.key];
  const bar = 240 / song.bpm,
    rate = 22050,
    b = context.createBuffer(1, Math.ceil(bar * 16 * rate), rate),
    data = b.getChannelData(0);
  for (let measure = 0; measure < 16; measure++) {
    const index = measure % 4,
      root = roots[index],
      chord = [root, root + (index === 1 ? 3 : 4), root + 7];
    for (
      let i = Math.floor(measure * bar * rate);
      i < Math.min(data.length, Math.floor((measure + 1) * bar * rate));
      i++
    ) {
      const t = i / rate - measure * bar,
        env = Math.min(1, t / 0.03) * Math.exp(-t * 1.4);
      data[i] =
        env *
        chord.reduce(
          (v, m) => v + Math.sin(2 * Math.PI * 440 * 2 ** ((m - 69) / 12) * t),
          0,
        ) *
        0.075;
    }
  }
  return b;
}
