// Public API integration; imported lyrics remain in the user's local chart.
export const normalizeName = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function songQuery(filename) {
  return String(filename)
    .replace(/\.(mp3|wav|m4a|aac|flac|ogg|aiff?)$/i, "")
    .replace(/\b(letra|lyrics|official|oficial|video|hd|4k)\b/gi, "")
    .replace(/[_|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}
export function rankLyrics(rows, query, duration = 0) {
  const q = normalizeName(query);
  return rows
    .filter(
      (x) =>
        x &&
        Number.isInteger(x.id) &&
        x.id > 0 &&
        !x.instrumental &&
        typeof x.trackName === "string" &&
        typeof x.artistName === "string" &&
        normalizeName(x.trackName).length > 1 &&
        normalizeName(x.artistName).length > 1 &&
        ((typeof x.plainLyrics === "string" && x.plainLyrics.trim()) ||
          (typeof x.syncedLyrics === "string" && x.syncedLyrics.trim())),
    )
    .slice(0, 100)
    .map((x) => {
      const title = normalizeName(x.trackName),
        artist = normalizeName(x.artistName),
        words = title.split(" "),
        hits =
          words.filter((w) => q.split(" ").includes(w)).length /
          Math.max(1, words.length);
      const titleMatch = q.includes(title),
        artistMatch = artist && q.includes(artist),
        delta = Math.abs((Number(x.duration) || 0) - duration);
      const score =
        (titleMatch ? 0.65 : hits * 0.5) +
        (artistMatch ? 0.25 : 0) +
        (duration ? Math.max(0, 0.1 - delta / 300) : 0);
      return {
        ...x,
        score,
        auto: titleMatch && artistMatch && (!duration || delta <= 15),
        delta,
      };
    })
    .sort((a, b) => b.score - a.score || a.delta - b.delta);
}
export function timedLines(record, duration) {
  const rows = [];
  for (const line of String(record.syncedLyrics || "").split("\n")) {
    const matches = [...line.matchAll(/\[(\d{1,3}):(\d{2}(?:\.\d+)?)\]/g)],
      text = line.replace(/\[[^\]]*\]/g, "").trim();
    if (!text) continue;
    for (const m of matches) {
      const start = Number(m[1]) * 60 + Number(m[2]);
      if (start >= 0 && start < duration) rows.push({ text, start });
    }
  }
  if (rows.length)
    return { rows: rows.sort((a, b) => a.start - b.start), synchronized: true };
  const lines = String(record.plainLyrics || "")
      .split("\n")
      .map((text) => text.trim())
      .filter(Boolean),
    total = lines.reduce((n, line) => n + Math.max(1, line.length), 0);
  let cursor = 0;
  return {
    rows: lines.map((text) => {
      const start = (duration * cursor) / Math.max(1, total);
      cursor += Math.max(1, text.length);
      return { text, start };
    }),
    synchronized: false,
  };
}
export function lyricsChart(
  record,
  chords,
  duration,
  firstSyllable = (word) => word,
) {
  const { rows, synchronized } = timedLines(record, duration);
  const usable = (chords || []).filter(
    (c) => c.chord && c.chord !== "N" && c.chord !== "N.C.",
  );
  let previous = "";
  const lines = [];
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index],
      end = rows[index + 1]?.start ?? duration,
      words = [...row.text.matchAll(/\S+/g)],
      anchors = [];
    for (const word of words) {
      const at =
          row.start +
          ((end - row.start) * word.index) / Math.max(1, row.text.length),
        active = usable.filter((c) => c.start <= at).at(-1);
      if (active && active.chord !== previous) {
        const syllable = firstSyllable(word[0]) || word[0];
        anchors.push({
          at: word.index,
          end: word.index + syllable.length,
          chord: active.chord,
        });
        previous = active.chord;
      }
    }
    let line = row.text.replace(
      /[\[\]{}]/g,
      (c) => ({ "[": "［", "]": "］", "{": "｛", "}": "｝" })[c],
    );
    for (const a of anchors.reverse())
      line =
        line.slice(0, a.at) +
        `[${a.chord}]**` +
        line.slice(a.at, a.end) +
        "**" +
        line.slice(a.end);
    lines.push(line);
  }
  return {
    text: "{comment: Letra importada}\n" + lines.join("\n"),
    synchronized,
    anchored: !!usable.length,
  };
}
export async function searchLyrics(query, { signal } = {}) {
  const url = new URL("https://lrclib.net/api/search");
  url.searchParams.set("q", query);
  const response = await fetch(url, {
    signal,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: {
      "X-User-Agent":
        "WorshipStudioLab/3.9-lyrics-pilot (https://erinconmo-music.github.io/metronome-Schneider/)",
    },
  });
  if (!response.ok)
    throw Error(
      response.status === 429
        ? "El buscador alcanzó su límite temporal. Reintenta más tarde."
        : "El buscador de letras no respondió correctamente.",
    );
  const reader = response.body.getReader(),
    chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 2 * 1024 * 1024)
        throw Error("Respuesta del buscador demasiado grande.");
      chunks.push(value);
    }
  } catch (error) {
    await reader.cancel();
    throw error;
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.length;
  }
  const rows = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(rows)) throw Error("Respuesta de letras inválida.");
  return rows
    .filter((row) => row && typeof row === "object")
    .slice(0, 100)
    .map((row) => ({
      ...row,
      plainLyrics: String(row.plainLyrics || "").slice(0, 95000),
      syncedLyrics: String(row.syncedLyrics || "").slice(0, 150000),
    }));
}
