import {
  normalizePublication,
  publicPublication,
  commerceSettings,
} from "/editorial.mjs";
const $ = (id) => document.getElementById(id),
  form = $("song-form");
const labels = {
  draft: "Borrador",
  review: "En revisión",
  published: "Publicado",
  withdrawn: "Retirado",
};
const online = document.documentElement.dataset.online === "true";
const remote = online ? await import("../online-editorial.mjs") : null;
let token = "",
  items = [],
  selected = null,
  dirty = false,
  busy = false;
const message = (text, error = false) => {
  $("status").textContent = text;
  $("status").dataset.error = String(error);
  if (error) {
    $("status").tabIndex = -1;
    $("status").scrollIntoView({ block: "center" });
    $("status").focus({ preventScroll: true });
  }
};
const el = (tag, text) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  return n;
};
function download(text, name, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = el("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function renderList() {
  const q = $("search").value.trim().toLocaleLowerCase(),
    state = $("filter").value;
  const filtered = items
    .filter(
      (x) =>
        (state === "all" || x.status === state) &&
        `${x.title} ${x.artist}`.toLocaleLowerCase().includes(q),
    )
    .sort(
      (a, b) => b.revision - a.revision || a.title.localeCompare(b.title, "es"),
    );
  $("count").textContent =
    `${filtered.length} ${filtered.length === 1 ? "canción" : "canciones"}`;
  $("items").replaceChildren();
  if (!filtered.length)
    $("items").append(
      el(
        "p",
        items.length
          ? "No hay coincidencias."
          : "Aquí aparecerán tus canciones. Comienza con Nueva canción.",
      ),
    );
  for (const item of filtered) {
    const b = el("button");
    b.type = "button";
    b.className = "catalog-entry";
    b.setAttribute("aria-pressed", String(selected?.id === item.id));
    b.append(
      el("strong", item.title),
      el("small", `${item.artist} · ${labels[item.status]}`),
    );
    b.onclick = () => {
      if (
        !dirty ||
        confirm("Hay cambios sin guardar. ¿Quieres abrir otra canción?")
      )
        openItem(item);
    };
    $("items").append(b);
  }
}
function openItem(item = null) {
  selected = item;
  form.reset();
  dirty = false;
  $("preview-panel").hidden = true;
  for (const control of form.elements)
    if (control.name && item && control.name in item) {
      if (control.type === "checkbox")
        control.checked = item[control.name] === true;
      else control.value = item[control.name] ?? "";
    }
  $("editing-title").textContent = item?.title || "Nueva canción";
  $("revision").textContent = item
    ? `Revisión ${item.revision} · ${labels[item.status]}`
    : "Sin guardar";
  for (const [id, key] of [
    ["cover-name", "coverImage"],
    ["document-name", "document"],
    ["preview-name", "preview"],
  ])
    $(id).textContent = item?.[key]?.name || "Sin archivo adjunto";
  $("view-library").hidden = item?.status !== "published";
  $("view-library").href = item
    ? `/#publication/${encodeURIComponent(item.id)}`
    : "/#library";
  $("history-list").replaceChildren(
    ...(item?.history || [])
      .slice()
      .reverse()
      .map((h) =>
        el(
          "li",
          `Revisión ${h.revision} · ${labels[h.status]} · ${new Date(h.at).toLocaleString("es-CO")}`,
        ),
      ),
  );
  renderList();
}
function readItem() {
  const data = Object.fromEntries(new FormData(form));
  data.rightsConfirmed = form.elements.rightsConfirmed.checked;
  const slug =
    String(data.title || "cancion")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "cancion";
  return normalizePublication({
    ...selected,
    ...data,
    id: selected?.id || `${slug}-${crypto.randomUUID().slice(0, 8)}`,
    revision: selected?.revision || 0,
  });
}
async function fileValue(file) {
  if (file.size > 8 * 1024 * 1024)
    throw Error("Cada documento debe ocupar como máximo 8 MB.");
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(Error("No se pudo leer el archivo. Vuelve a seleccionarlo."));
    reader.onload = () =>
      resolve({ name: file.name, data: String(reader.result).split(",")[1] });
    reader.readAsDataURL(file);
  });
}
async function post(payload) {
  if (remote) return remote.post(payload);
  const response = await fetch("/api/editorial", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-WLS-Token": token },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "No se pudo guardar.");
  return result;
}
async function save(state) {
  if (busy) return;
  if (!form.reportValidity()) return;
  busy = true;
  for (const b of form.querySelectorAll("button")) b.disabled = true;
  try {
    const item = readItem();
    if (state) item.status = state;
    const files = {};
    for (const [slot, id] of [
      ["cover", "cover-file"],
      ["document", "document-file"],
      ["preview", "preview-file"],
    ]) {
      const file = $(id).files[0];
      if (file) files[slot] = await fileValue(file);
    }
    message("Guardando canción y archivos…");
    const result = await post({ item, files });
    items = [...items.filter((x) => x.id !== result.item.id), result.item];
    openItem(result.item);
    message(
      result.item.status === "published"
        ? online
          ? "Canción publicada en la biblioteca online. Abre la ficha para revisarla."
          : "Publicada en el catálogo local. Abre la ficha para revisarla; la web pública se actualiza al desplegar."
        : "Canción guardada. Los borradores y retirados no aparecen en la biblioteca pública.",
    );
  } catch (e) {
    message(e.message, true);
  } finally {
    busy = false;
    for (const b of form.querySelectorAll("button")) b.disabled = false;
  }
}
form.onsubmit = (e) => {
  e.preventDefault();
  save();
};
$("publish").onclick = () => save("published");
form.addEventListener("input", () => {
  dirty = true;
});
for (const [id, label] of [
  ["cover-file", "cover-name"],
  ["document-file", "document-name"],
  ["preview-file", "preview-name"],
])
  $(id).onchange = () => {
    $(label).textContent =
      $(id).files[0]?.name ||
      selected?.[label.replace("-name", "")]?.name ||
      "Sin nuevo archivo";
    dirty = true;
  };
$("new").onclick = () => {
  if (
    !dirty ||
    confirm("Hay cambios sin guardar. ¿Quieres comenzar otra canción?")
  ) {
    openItem();
    form.elements.title.focus();
  }
};
$("search").oninput = renderList;
$("filter").onchange = renderList;
$("preview").onclick = () => {
  try {
    const x = readItem();
    $("preview-title").textContent = x.title;
    $("preview-meta").textContent = [
      x.artist,
      x.key,
      x.bpm && `${x.bpm} BPM`,
      x.meter,
      x.access === "paid"
        ? x.price === null
          ? "Precio pendiente"
          : `USD ${x.price.toFixed(2)}`
        : "Gratuito",
    ]
      .filter(Boolean)
      .join(" · ");
    $("preview-description").textContent = x.description;
    $("preview-text").textContent =
      x.previewText || "Añade un texto de muestra o un archivo.";
    $("preview-panel").hidden = false;
    $("preview-panel").scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  } catch (e) {
    message(e.message, true);
  }
};
$("gumroad-brief").onclick = () => {
  try {
    const x = readItem();
    download(
      `Ficha para preparar producto en Gumroad\n\n${x.title}\nArtista: ${x.artist}\nFormato: ${x.format}\nPrecio: ${x.price === null ? "Por definir" : `USD ${x.price.toFixed(2)}`}\n\n${x.description}\n\nVersión: ${[x.key, x.bpm && `${x.bpm} BPM`, x.meter, x.instrumentation].filter(Boolean).join(" · ")}\n\nDocumento: ${selected?.document?.name || "Adjuntar el original autorizado en Gumroad"}\n\nMuestra:\n${x.previewText}\n\nPendiente en Gumroad: subir archivo de entrega, configurar condiciones, comprobar compra/entrega y copiar aquí el enlace /l/ del producto. No se ha creado un producto ni activado cobros.\n`,
      `${x.id}-gumroad.txt`,
    );
    message(
      "Ficha descargada. Crea el producto real en tu cuenta Gumroad y pega su enlace en esta canción.",
    );
  } catch (e) {
    message(e.message, true);
  }
};
$("backup").onclick = () => {
  download(
    JSON.stringify(
      {
        schema: 1,
        exported: new Date().toISOString(),
        items,
        settings: Object.fromEntries(new FormData($("commerce-form"))),
      },
      null,
      2,
    ),
    "wls-indice-editorial.json",
    "application/json",
  );
  message(
    online
      ? "Índice descargado. Respalda también la base de datos y los archivos Storage desde tu proyecto Supabase."
      : "Índice descargado. Para un respaldo completo conserva también src/content y .data/editorial, donde están los archivos.",
  );
};
$("commerce-form").onsubmit = async (e) => {
  e.preventDefault();
  const b = e.submitter;
  if (b) b.disabled = true;
  try {
    const settings = commerceSettings(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    if (
      (settings.basicURL || settings.fullURL) &&
      !$("service-confirmed").checked
    )
      throw Error(
        "Verifica primero la elegibilidad y el alcance de los productos de servicio.",
      );
    await post({ settings });
    message(
      "Enlaces comerciales guardados. Se abrirán en Gumroad por acción del usuario; WLS no valida compras todavía.",
    );
  } catch (e) {
    message(e.message, true);
  } finally {
    if (b) b.disabled = false;
  }
};
window.addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});
try {
  const data = remote
    ? await remote.bootstrap()
    : await (async () => {
        const r = await fetch("/api/editorial");
        if (!r.ok) throw Error();
        return r.json();
      })();
  token = data.token;
  items = data.items;
  for (const [k, v] of Object.entries(data.settings || {}))
    if ($("commerce-form").elements[k])
      $("commerce-form").elements[k].value = v;
  openItem();
  message(
    data.legacyCount
      ? `${data.legacyCount} publicaciones anteriores conservadas. Las nuevas se administran aquí.`
      : online
        ? "Biblioteca online conectada. Los cambios publicados aparecen en la web."
        : "Proyecto conectado. Puedes crear tu primera canción.",
  );
} catch (e) {
  message(
    online
      ? e.message + " Entra en Tu cuenta para comprobar tu acceso."
      : "No se pudo conectar. Abre este administrador con «Iniciar administración WLS.command».",
    true,
  );
  for (const control of document.querySelectorAll(
    "form input, form select, form textarea, form button, #new, #backup",
  ))
    control.disabled = true;
}
