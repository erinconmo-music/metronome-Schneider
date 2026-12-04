export function readCatalog(data, base) {
  if (!Array.isArray(data) || data.length > 500)
    throw Error("El catálogo no tiene un formato válido.");
  const origin = new URL(base).origin,
    seen = new Set();
  return data
    .map((x) => {
      if (
        !x ||
        typeof x.id !== "string" ||
        seen.has(x.id) ||
        typeof x.title !== "string" ||
        !x.title.trim() ||
        typeof x.artist !== "string" ||
        !["chord-chart", "full-chart", "lead-sheet"].includes(x.format) ||
        typeof x.url !== "string"
      )
        throw Error("Publicación incompleta o duplicada.");
      const u = new URL(x.url, base);
      if (
        (u.protocol !== "https:" &&
          !(u.protocol === "http:" && u.origin === origin)) ||
        u.username ||
        u.password
      )
        throw Error("Enlace de publicación no válido.");
      seen.add(x.id);
      const published =
        typeof x.published === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(x.published) &&
        !Number.isNaN(Date.parse(x.published))
          ? x.published
          : null;
      return {
        id: x.id.slice(0, 100),
        title: x.title.trim().slice(0, 180),
        artist: x.artist.trim().slice(0, 120),
        format: x.format,
        key: typeof x.key === "string" ? x.key.slice(0, 30) : "",
        instrumentation:
          typeof x.instrumentation === "string"
            ? x.instrumentation.slice(0, 100)
            : "",
        difficulty:
          typeof x.difficulty === "string" ? x.difficulty.slice(0, 50) : "",
        published,
        url: u.href,
      };
    })
    .sort(
      (a, b) =>
        (b.published || "").localeCompare(a.published || "") ||
        a.title.localeCompare(b.title),
    );
}
export function filterCatalog(
  items,
  { query = "", format = "all", month = "all" } = {},
) {
  const q = query.trim().toLocaleLowerCase();
  return items.filter(
    (x) =>
      (format === "all" || x.format === format) &&
      (month === "all" || x.published?.startsWith(month)) &&
      (!q ||
        `${x.title} ${x.artist} ${x.instrumentation}`
          .toLocaleLowerCase()
          .includes(q)),
  );
}
export function lacuerdaSearchURL(query) {
  return (
    "https://acordes.lacuerda.net/busca.php?" +
    new URLSearchParams({ exp: String(query).trim().slice(0, 180), lang: "ES" })
  );
}
