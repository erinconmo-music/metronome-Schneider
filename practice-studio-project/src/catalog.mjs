export function readCatalog(data, base, { assetOrigin = "" } = {}) {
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
        (typeof x.url !== "string" && x.access !== "paid" && !x.previewText)
      )
        throw Error("Publicación incompleta o duplicada.");
      const u = x.url ? new URL(x.url, base) : null;
      if (
        u &&
        ((u.protocol !== "https:" &&
          !(u.protocol === "http:" && u.origin === origin)) ||
          u.username ||
          u.password)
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
        url: x.access === "paid" ? "" : u?.href || "",
        ...publicationExtras(x, base, assetOrigin),
      };
    })
    .sort(
      (a, b) =>
        (b.published || "").localeCompare(a.published || "") ||
        a.title.localeCompare(b.title),
    );
}

import { gumroadLink } from "./editorial.mjs";
function publicationExtras(x, base, assetOrigin) {
  const link = (raw) => {
    if (!raw) return "";
    const u = new URL(raw, base);
    if (
      (u.origin !== new URL(base).origin &&
        !(
          assetOrigin &&
          u.origin === assetOrigin &&
          u.pathname.startsWith("/storage/v1/object/sign/wls-editorial/")
        )) ||
      !/^https?:$/.test(u.protocol) ||
      u.username ||
      u.password
    )
      throw Error("Recurso editorial no válido.");
    return u.href;
  };
  return {
    editorial: true,
    access: x.access === "paid" ? "paid" : "free",
    genre: typeof x.genre === "string" ? x.genre.slice(0, 80) : "",
    bpm: Number.isFinite(x.bpm) && x.bpm >= 30 && x.bpm <= 300 ? x.bpm : null,
    meter: /^(?:[1-9]|1[0-6])\/(?:2|4|8|16)$/.test(x.meter || "")
      ? x.meter
      : "",
    authors: String(x.authors || "").slice(0, 300),
    duration: String(x.duration || "").slice(0, 12),
    description: String(x.description || "").slice(0, 3000),
    previewText: String(x.previewText || "").slice(0, 6000),
    price: Number.isFinite(x.price) && x.price >= 0 ? x.price : null,
    currency: "USD",
    gumroadURL: gumroadLink(x.gumroadURL),
    youtube: youtubeLink(x.youtube),
    coverImage: link(x.coverImage),
    previewURL: link(x.previewURL),
    resourceExtension: String(x.resourceExtension || ""),
    resourceName: String(x.resourceName || ""),
    ...(assetOrigin
      ? {
          coverPath: String(x.coverPath || ""),
          previewPath: String(x.previewPath || ""),
          documentPath: x.access === "paid" ? "" : String(x.documentPath || ""),
        }
      : {}),
  };
}
function youtubeLink(raw) {
  if (!raw) return "";
  try {
    const u = new URL(raw);
    return u.protocol === "https:" &&
      u.hostname === "www.youtube.com" &&
      /^[\w-]{11}$/.test(u.searchParams.get("v") || "") &&
      !u.username &&
      !u.password
      ? u.href
      : "";
  } catch {
    return "";
  }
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
