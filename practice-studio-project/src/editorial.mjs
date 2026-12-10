export const FORMATS = ["full-chart", "chord-chart", "lead-sheet"];
export const STATES = ["draft", "review", "published", "withdrawn"];
export function gumroadLink(raw) {
  if (!raw) return "";
  let u;
  try {
    u = new URL(raw);
  } catch {
    throw Error("Introduce el enlace completo del producto en Gumroad.");
  }
  if (
    u.protocol !== "https:" ||
    u.username ||
    u.password ||
    u.port ||
    !(u.hostname === "gumroad.com" || u.hostname.endsWith(".gumroad.com")) ||
    !/^\/l\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname)
  )
    throw Error(
      "Usa un enlace HTTPS de producto Gumroad, con /l/ y su identificador.",
    );
  return u.origin + u.pathname.replace(/\/$/, "");
}
const text = (v, max = 180) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
const asset = (x) =>
  x &&
  typeof x === "object" &&
  /^\.\/content\/editorial\/[a-z0-9-]+\/[a-f0-9]{24}\.(pdf|txt|xml|png|jpg|jpeg|webp)$/.test(
    x.url || "",
  )
    ? {
        url: x.url,
        name: text(x.name),
        extension: x.extension,
        hash: text(x.hash, 64),
        size: Number(x.size) || 0,
      }
    : null;
export function normalizePublication(x) {
  if (!x || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(x.id || ""))
    throw Error(
      "El identificador debe usar letras minúsculas, números y guiones.",
    );
  if (!text(x.title)) throw Error("Escribe el nombre de la canción.");
  if (!FORMATS.includes(x.format))
    throw Error("Selecciona un formato de publicación.");
  const bpm = x.bpm === "" || x.bpm == null ? null : Number(x.bpm);
  const price = x.price === "" || x.price == null ? null : Number(x.price);
  if (bpm !== null && (!Number.isFinite(bpm) || bpm < 30 || bpm > 300))
    throw Error("El tempo debe estar entre 30 y 300 BPM.");
  if (
    price !== null &&
    (!Number.isFinite(price) ||
      price < 0 ||
      price > 10000 ||
      Math.abs(Math.round(price * 100) - price * 100) > 0.000001)
  )
    throw Error("Introduce un precio válido con un máximo de dos decimales.");
  const meter = text(x.meter, 12),
    key = text(x.key, 12);
  if (meter && !/^(?:[1-9]|1[0-6])\/(?:2|4|8|16)$/.test(meter))
    throw Error("Usa un compás como 4/4, 3/4 o 6/8.");
  if (key && !/^[A-G][#b]?m?$/.test(key)) throw Error("Tonalidad no válida.");
  if (x.status && !STATES.includes(x.status)) throw Error("Estado no válido.");
  if (x.access && !["free", "paid"].includes(x.access))
    throw Error("Acceso no válido.");
  let youtube = "";
  if (x.youtube) {
    const u = new URL(x.youtube);
    const id =
      u.hostname === "youtu.be"
        ? u.pathname.slice(1)
        : ["www.youtube.com", "youtube.com", "m.youtube.com"].includes(
              u.hostname,
            )
          ? u.searchParams.get("v")
          : null;
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      !/^[\w-]{11}$/.test(id || "")
    )
      throw Error("Introduce una referencia HTTPS válida de YouTube.");
    youtube = `https://www.youtube.com/watch?v=${id}`;
  }
  return {
    id: x.id,
    title: text(x.title),
    artist: text(x.artist, 120),
    authors: text(x.authors, 300),
    format: x.format,
    genre: text(x.genre, 80),
    instrumentation: text(x.instrumentation, 100),
    difficulty: text(x.difficulty, 50),
    key,
    bpm,
    meter,
    duration: text(x.duration, 12),
    description: text(x.description, 3000),
    previewText: text(x.previewText, 6000),
    status: x.status || "draft",
    access: x.access || "free",
    price,
    currency: "USD",
    youtube,
    gumroadURL: gumroadLink(x.gumroadURL),
    rightsConfirmed: x.rightsConfirmed === true,
    rightsNote: text(x.rightsNote, 500),
    published: /^\d{4}-\d{2}-\d{2}$/.test(x.published || "")
      ? x.published
      : null,
    coverImage: asset(x.coverImage),
    preview: asset(x.preview),
    document: asset(x.document),
    revision:
      Number.isSafeInteger(x.revision) && x.revision >= 0 ? x.revision : 0,
  };
}
export function publicPublication(raw) {
  const x = normalizePublication(raw);
  if (x.status !== "published") return null;
  if (!x.rightsConfirmed)
    throw Error("Confirma que puedes publicar este material.");
  if (!x.artist) throw Error("Indica el artista o autor para publicar.");
  if (x.access === "free" && !x.document && !x.previewText)
    throw Error("Añade un documento o texto para publicar.");
  if (
    x.access === "paid" &&
    (!x.gumroadURL || x.price === null || x.price <= 0)
  )
    throw Error("La publicación de pago necesita precio y enlace Gumroad.");
  if (x.access === "paid" && !x.preview && !x.previewText)
    throw Error(
      "Añade una muestra pública antes de publicar un producto de pago.",
    );
  if (
    x.access === "paid" &&
    x.preview?.hash &&
    x.preview.hash === x.document?.hash
  )
    throw Error("La muestra no puede ser el original de pago completo.");
  const {
    id,
    title,
    artist,
    authors,
    format,
    genre,
    instrumentation,
    difficulty,
    key,
    bpm,
    meter,
    duration,
    description,
    previewText,
    access,
    price,
    currency,
    youtube,
    gumroadURL,
    published,
    coverImage,
    preview,
    revision,
  } = x;
  return {
    id,
    title,
    artist,
    authors,
    format,
    genre,
    instrumentation,
    difficulty,
    key,
    bpm,
    meter,
    duration,
    description,
    previewText,
    access,
    price,
    currency,
    youtube,
    gumroadURL,
    published,
    coverImage: coverImage?.url || "",
    previewURL: preview?.url || "",
    revision,
    editorial: true,
    ...(access === "free" && x.document
      ? {
          url: x.document.url,
          resourceName: x.document.name,
          resourceExtension: x.document.extension,
        }
      : {}),
  };
}
export function commerceSettings(x = {}) {
  const supportEmail = text(x.supportEmail, 254);
  if (supportEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail))
    throw Error("Introduce un correo de soporte válido.");
  return {
    basicURL: gumroadLink(x.basicURL),
    fullURL: gumroadLink(x.fullURL),
    supportEmail,
    provider: "gumroad",
    mode: "external",
    basicPrice: 4.99,
    fullPrice: 19.99,
  };
}
export function validateAttachment(file, slot) {
  if (
    !file ||
    typeof file.name !== "string" ||
    /[\/\\\x00-\x1f]/.test(file.name) ||
    file.name.length > 180
  )
    throw Error("Nombre de archivo no válido.");
  const extension = file.name.split(".").pop().toLowerCase();
  const allowed =
    slot === "cover" ? ["png", "jpg", "jpeg", "webp"] : ["pdf", "txt", "xml"];
  if (!allowed.includes(extension))
    throw Error(
      slot === "cover"
        ? "Usa una portada PNG, JPG o WebP."
        : "Usa un archivo PDF, TXT o MusicXML (.xml).",
    );
  if (
    typeof file.data !== "string" ||
    file.data.length > 12 * 1024 * 1024 ||
    file.data.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(file.data)
  )
    throw Error("Archivo incompleto o demasiado grande.");
  const raw = atob(file.data),
    bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  const max =
    slot === "cover"
      ? 4 * 1024 * 1024
      : extension === "txt"
        ? 1024 * 1024
        : 8 * 1024 * 1024;
  if (!bytes.length || bytes.length > max)
    throw Error("El archivo supera el tamaño permitido.");
  const magic = Array.from(bytes.slice(0, 12));
  if (
    extension === "png" &&
    magic.slice(0, 8).join(",") !== "137,80,78,71,13,10,26,10"
  )
    throw Error("El contenido no es una imagen PNG.");
  if (
    ["jpg", "jpeg"].includes(extension) &&
    !(magic[0] === 255 && magic[1] === 216 && magic[2] === 255)
  )
    throw Error("El contenido no es una imagen JPG.");
  if (
    extension === "webp" &&
    !(raw.startsWith("RIFF") && raw.slice(8, 12) === "WEBP")
  )
    throw Error("El contenido no es una imagen WebP.");
  if (
    extension === "pdf" &&
    (!raw.startsWith("%PDF-") ||
      !raw.includes("%%EOF") ||
      /\/(JavaScript|JS|OpenAction|AA|Launch|EmbeddedFile|RichMedia)\b/i.test(
        raw,
      ))
  )
    throw Error("Usa un PDF sin acciones, scripts ni archivos incrustados.");
  if (["txt", "xml"].includes(extension)) {
    let content;
    try {
      content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      throw Error("Guarda el documento como UTF-8.");
    }
    if (content.includes("\0")) throw Error("Documento de texto no válido.");
    if (
      extension === "xml" &&
      (!/<score-(partwise|timewise)\b/.test(content) ||
        /<!DOCTYPE|<!ENTITY|<\s*(script|svg|html|foreignObject)\b|<\?xml-stylesheet|\bon\w+\s*=|\b(?:href|src)\s*=/i.test(
          content,
        ))
    )
      throw Error("Usa MusicXML sin referencias externas ni contenido activo.");
  }
  return { bytes, extension, name: file.name, size: bytes.length };
}
