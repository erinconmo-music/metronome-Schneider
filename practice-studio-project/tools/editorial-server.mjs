import { createServer } from "node:http";
import {
  readFile,
  writeFile,
  mkdir,
  rename,
  realpath,
  lstat,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { randomBytes, createHash } from "node:crypto";
import {
  normalizePublication,
  publicPublication,
  validateAttachment,
  commerceSettings,
} from "../src/editorial.mjs";

const project = fileURLToPath(new URL("../", import.meta.url));
const fail = (status, message) => Object.assign(new Error(message), { status });
const mime = {
  html: "text/html; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  pdf: "application/pdf",
  xml: "application/xml",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  woff2: "font/woff2",
  woff: "font/woff",
  ttf: "font/ttf",
  otf: "font/otf",
  webmanifest: "application/manifest+json",
};
export async function startEditorialServer({
  root = project,
  port = 4313,
} = {}) {
  root = await realpath(root);
  const dist = path.join(root, "dist"),
    data = path.join(root, ".data/editorial"),
    source = path.join(root, "src/content");
  async function directory(dir) {
    await mkdir(dir, { recursive: true });
    const relative = path.relative(root, dir);
    if (!relative || relative.startsWith("..") || path.isAbsolute(relative))
      throw fail(500, "Ruta de proyecto no válida.");
    let current = root;
    for (const segment of relative.split(path.sep)) {
      current = path.join(current, segment);
      if ((await lstat(current)).isSymbolicLink())
        throw fail(500, "No se permiten enlaces simbólicos en el catálogo.");
    }
    const canonical = await realpath(dir);
    if (!canonical.startsWith(root + path.sep))
      throw fail(500, "Ruta fuera del proyecto.");
  }
  async function atomic(file, content) {
    await directory(path.dirname(file));
    const temp = file + "." + randomBytes(8).toString("hex") + ".tmp";
    await writeFile(temp, content, { mode: 0o600, flag: "wx" });
    await rename(temp, file);
  }
  await directory(data);
  await directory(source);
  await directory(path.join(dist, "content"));
  let state;
  try {
    state = JSON.parse(await readFile(path.join(data, "store.json"), "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
    let legacy = [];
    try {
      legacy = JSON.parse(
        await readFile(path.join(source, "catalog.json"), "utf8"),
      );
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    if (!Array.isArray(legacy))
      throw Error("El catálogo existente no es válido.");
    state = { schema: 1, items: [], legacy, commerce: commerceSettings() };
  }
  if (
    state.schema !== 1 ||
    !Array.isArray(state.items) ||
    !Array.isArray(state.legacy)
  )
    throw Error(
      "Índice editorial no compatible. Conserva el respaldo y revisa el archivo.",
    );
  const token = randomBytes(32).toString("hex");
  let queue = Promise.resolve();
  async function persist(next) {
    const catalog = [
      ...next.legacy,
      ...next.items.map(publicPublication).filter(Boolean),
    ];
    if (catalog.length > 500)
      throw fail(422, "El catálogo permite hasta 500 publicaciones.");
    // Paid originals live exclusively in .data. Only explicitly free assets and previews enter the build.
    for (const item of next.items.filter((x) => x.status === "published")) {
      for (const [slot, descriptor] of [
        ["cover", item.coverImage],
        ["preview", item.preview],
        ["document", item.access === "free" ? item.document : null],
      ]) {
        if (!descriptor) continue;
        const leaf = path.basename(descriptor.url),
          privatePath = path.join(data, "files", item.id, leaf);
        const bytes = await readFile(privatePath);
        if (
          createHash("sha256").update(bytes).digest("hex") !== descriptor.hash
        )
          throw fail(422, "Un archivo cambió. Vuelve a adjuntarlo.");
        for (const base of [source, path.join(dist, "content")])
          await atomic(path.join(base, "editorial", item.id, leaf), bytes);
      }
    }
    await atomic(
      path.join(data, "store.json"),
      JSON.stringify(next, null, 2) + "\n",
    );
    for (const base of [source, path.join(dist, "content")]) {
      await atomic(
        path.join(base, "catalog.json"),
        JSON.stringify(catalog, null, 2) + "\n",
      );
      await atomic(
        path.join(base, "commerce.json"),
        JSON.stringify(next.commerce, null, 2) + "\n",
      );
    }
    state = next;
  }
  async function save(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload))
      throw fail(400, "Datos no válidos. Vuelve a guardar.");
    if (payload.settings) {
      const next = { ...state, commerce: commerceSettings(payload.settings) };
      await persist(next);
      return { settings: next.commerce };
    }
    const previous = state.items.find((x) => x.id === payload.item?.id);
    if (previous && payload.item.revision !== previous.revision)
      throw fail(
        409,
        "Esta canción cambió en otra ventana. Recarga antes de guardar.",
      );
    if (!previous && state.items.length >= 500)
      throw fail(422, "Se alcanzó el límite de canciones.");
    const item = normalizePublication({
      ...payload.item,
      document: previous?.document,
      coverImage: previous?.coverImage,
      preview: previous?.preview,
    });
    if (state.legacy.some((x) => x.id === item.id))
      throw fail(
        409,
        "Ese identificador ya pertenece al catálogo anterior. Usa otro.",
      );
    if (previous?.everFree && item.access === "paid")
      throw fail(
        422,
        "Este material ya fue publicado gratis. Crea otra publicación para una versión de pago diferente.",
      );
    if (
      payload.files &&
      (!payload.files ||
        typeof payload.files !== "object" ||
        Array.isArray(payload.files))
    )
      throw fail(422, "Archivos no válidos.");
    for (const slot of Object.keys(payload.files || {})) {
      if (!["cover", "preview", "document"].includes(slot))
        throw fail(422, "Tipo de adjunto no válido.");
      const file = validateAttachment(payload.files[slot], slot);
      const hash = createHash("sha256").update(file.bytes).digest("hex"),
        leaf = hash.slice(0, 24) + "." + file.extension;
      await atomic(path.join(data, "files", item.id, leaf), file.bytes);
      item[slot === "cover" ? "coverImage" : slot] = {
        url: `./content/editorial/${item.id}/${leaf}`,
        name: file.name,
        extension: file.extension,
        hash,
        size: file.size,
      };
    }
    if (Array.isArray(payload.clear))
      for (const slot of payload.clear)
        if (["coverImage", "preview"].includes(slot)) item[slot] = null;
    item.revision = (previous?.revision || 0) + 1;
    if (item.status === "published")
      item.published =
        previous?.published || new Date().toISOString().slice(0, 10);
    item.everFree =
      previous?.everFree ||
      (item.status === "published" && item.access === "free");
    item.history = [
      ...(previous?.history || []),
      {
        at: new Date().toISOString(),
        revision: item.revision,
        status: item.status,
        title: item.title,
      },
    ].slice(-50);
    publicPublication(item);
    const next = {
      ...state,
      items: [...state.items.filter((x) => x.id !== item.id), item],
    };
    await persist(next);
    return { item };
  }
  const adminFiles = {
    "/admin/": "editorial-admin.html",
    "/admin/admin.mjs": "editorial-admin.mjs",
    "/admin/admin.css": "editorial-admin.css",
  };
  const server = createServer(async (req, res) => {
    const expected = `127.0.0.1:${server.address().port}`,
      origin = `http://${expected}`;
    const headers = {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "SAMEORIGIN",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self' https:; worker-src 'self'; object-src 'none'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
    };
    const send = (status, body, type = "application/json; charset=utf-8") => {
      res.writeHead(status, { ...headers, "Content-Type": type });
      res.end(
        req.method === "HEAD"
          ? undefined
          : typeof body === "string" || body instanceof Uint8Array
            ? body
            : JSON.stringify(body),
      );
    };
    if (req.headers.host !== expected)
      return send(421, { error: "Usa la dirección local de WLS." });
    try {
      const pathname = decodeURIComponent(new URL(req.url, origin).pathname);
      if (pathname === "/api/editorial") {
        if (req.method === "GET") {
          if (req.headers["sec-fetch-site"] === "cross-site")
            return send(403, {
              error: "Abre el administrador desde este equipo.",
            });
          return send(200, {
            token,
            items: state.items,
            settings: state.commerce,
            scope: "local-project",
            legacyCount: state.legacy.length,
          });
        }
        if (req.method !== "POST")
          return send(405, { error: "Método no permitido." });
        if (
          req.headers.origin !== origin ||
          req.headers["x-wls-token"] !== token
        )
          return send(403, {
            error: "La sesión local no es válida. Recarga el administrador.",
          });
        if (
          !/^application\/json(?:;|$)/.test(req.headers["content-type"] || "")
        )
          return send(415, { error: "Formato no permitido." });
        const max = 20 * 1024 * 1024;
        if (Number(req.headers["content-length"]) > max)
          return send(413, {
            error: "Los archivos superan el límite conjunto de 20 MB.",
          });
        let total = 0;
        const chunks = [];
        for await (const chunk of req) {
          total += chunk.length;
          if (total > max)
            throw fail(413, "Los archivos son demasiado grandes.");
          chunks.push(chunk);
        }
        let payload;
        try {
          payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        } catch {
          throw fail(400, "Datos incompletos. Vuelve a guardar.");
        }
        const operation = queue.then(() => save(payload));
        queue = operation.catch(() => {});
        return send(200, await operation);
      }
      if (!["GET", "HEAD"].includes(req.method))
        return send(405, { error: "Método no permitido." });
      if (pathname in adminFiles)
        return send(
          200,
          await readFile(new URL(adminFiles[pathname], import.meta.url)),
          mime[path.extname(adminFiles[pathname]).slice(1)],
        );
      if (pathname === "/admin") {
        res.setHeader("Location", "/admin/");
        return send(302, "Abriendo administrador.", "text/plain");
      }
      if (
        pathname.split("/").some((x) => x.startsWith(".")) ||
        pathname.includes("\\")
      )
        return send(404, "No encontrado.", "text/plain");
      const file = path.resolve(
        dist,
        "." + (pathname === "/" ? "/index.html" : pathname),
      );
      if (!file.startsWith(dist + path.sep))
        return send(404, "No encontrado.", "text/plain");
      const canonical = await realpath(file);
      if (!canonical.startsWith(dist + path.sep))
        return send(404, "No encontrado.", "text/plain");
      const ext = path.extname(file).slice(1);
      if (!mime[ext]) return send(404, "No encontrado.", "text/plain");
      if (ext === "xml") res.setHeader("Content-Disposition", "attachment");
      return send(200, await readFile(file), mime[ext]);
    } catch (e) {
      if (e.code === "ENOENT" || e.code === "ENOTDIR")
        return send(404, "No encontrado.", "text/plain");
      send(e.status || (e.code ? 500 : 422), {
        error: e.code
          ? "No se pudo guardar. Comprueba el espacio disponible y vuelve a intentarlo."
          : e.message,
      });
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const app = await startEditorialServer();
  console.log(
    `Administración WLS: ${app.url}/admin/\nBiblioteca local: ${app.url}/#library\nLos cambios se publican en el catálogo del proyecto. Despliega la web para compartirlos online.`,
  );
}
