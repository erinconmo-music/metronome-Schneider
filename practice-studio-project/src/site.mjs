import {
  SAMPLE_SONGS,
  FORMAT_NAMES,
  exploreSongs,
  readSetlists,
  youtubeReference,
} from "./library-model.mjs";
import { getCloud, remoteCatalog, unwrap } from "./cloud.mjs";
import { readCatalog } from "./catalog.mjs";
import { documentChords, documentLyrics } from "./rich-document.mjs";
import { transposeKey } from "./chart-format.mjs";
import { icon } from "./studio-shell.mjs";
import { renderPublication } from "./publications.mjs";

const make = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
export async function setupSite(ctx) {
  const r = await fetch(new URL("./site.html", import.meta.url));
  if (!r.ok) throw Error("No se pudo cargar la portada. Recarga la página.");
  const t = document.createElement("template");
  t.innerHTML = await r.text();
  document.body.append(t.content);
  document.body.classList.add("site-shell");
  const $ = (id) => document.getElementById(id),
    header = document.querySelector("body > header");
  const paths = {
    practice: "practice-view",
    chart: "chart-open",
    tools: "lab-open",
    voice: "openVocal",
  };
  const original = Object.fromEntries(
    Object.entries(paths).map(([k, id]) => [k, $(id).onclick]),
  );
  let navigating = false,
    routeSerial = 0,
    toastTimer,
    pendingListSong = null,
    published = [],
    publicationError = false;
  const routeClosures = new WeakSet();
  const storageKey = `wsl-setlists-${ctx.trial ? "trial" : "full"}-v1`;
  const favoriteKey=`wsl-favorites-${ctx.libraryScope || (ctx.trial ? "trial" : "full")}-v1`;
  let favorites=[];
  try{const saved=JSON.parse(localStorage.getItem(favoriteKey)||"[]");if(Array.isArray(saved))favorites=saved.filter(id=>typeof id==="string").slice(0,1000);}catch{}
  let lists = [];
  try {
    lists = readSetlists(JSON.parse(localStorage.getItem(storageKey) || "[]"));
  } catch {}
  const toast = (text) => {
    $("site-toast").textContent = text;
    $("site-toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($("site-toast").hidden = true), 6500);
  };
  const safe =
    (fn) =>
    async (...args) => {
      try {
        await fn(...args);
      } catch (e) {
        toast(
          e.message || "No se pudo completar la acción. Vuelve a intentarlo.",
        );
      }
    };
  const go = (hash) => {
    if (location.hash === `#${hash}`) route();
    else location.hash = hash;
  };
  const workspaceDialogs = () =>
    document.querySelectorAll(
      "#chart-dialog[open],#lab-dialog[open],#vocal-dialog[open],#resources-dialog[open]",
    );
  header.querySelector(".brand").href = "#home";
  const publicNav = make("nav", undefined, "site-public-nav");
  publicNav.setAttribute("aria-label", "Información del producto");
  for (const [label, hash] of [
    ["Producto", "producto"],
    ["Cómo funciona", "como-funciona"],
    ["Biblioteca", "library"],
    ["Servicios", "services"],
    ["Precios", "precios"],
  ]) {
    const a = make("a", label);
    a.href = `#${hash}`;
    publicNav.append(a);
  }
  header.querySelector("nav").classList.add("site-workspace-nav");
  header
    .querySelector("nav")
    .setAttribute("aria-label", "Espacios del estudio");
  header.querySelector("nav").before(publicNav);
  const entry = make("button", "Abrir estudio", "primary site-account-entry");
  entry.onclick = () => go("practice");
  const signin = make("button", "Mi cuenta", "site-signin");
  signin.onclick = () => {
    location.href = new URL("./account.html", import.meta.url).href;
  };
  header.append(signin, entry);
  if (["127.0.0.1", "localhost"].includes(location.hostname)) {
    const admin = make(
      "a",
      "Administrar biblioteca",
      "site-button local-admin-link",
    );
    admin.href = "http://127.0.0.1:4313/admin/";
    $("site-library").prepend(admin);
  }
  for (const [hash, id] of Object.entries(paths))
    $(id).onclick = () => go(hash);
  $("resources-open").onclick = () => go("library");
  $("practice-view").textContent = "Mi espacio";
  for (const b of document.querySelectorAll("[data-account]"))
    b.onclick = signin.onclick;
  for (const b of document.querySelectorAll("[data-dismiss]"))
    b.addEventListener("click", () => b.closest("dialog").close());
  for (const d of [$("site-setlist")])
    d.addEventListener("click", (e) => {
      if (
        e.target === d &&
        (e.offsetX < 0 ||
          e.offsetY < 0 ||
          e.offsetX > d.clientWidth ||
          e.offsetY > d.clientHeight)
      )
        d.close();
    });
  const openExample = () => go(`song/${SAMPLE_SONGS[0].id}`);
  $("hero-open-chart").onclick = openExample;
  $("hero-listen").append(icon("play"));
  $("hero-listen").onclick = openExample;
  const ns = "http://www.w3.org/2000/svg";
  for (let i = 0; i < 72; i++) {
    const line = document.createElementNS(ns, "line"),
      h = 7 + Math.abs(Math.sin(i * 0.43) * Math.sin(i * 0.13)) * 41;
    line.setAttribute("x1", String(4 + i * 6.8));
    line.setAttribute("x2", String(4 + i * 6.8));
    line.setAttribute("y1", String(30 - h / 2));
    line.setAttribute("y2", String(30 + h / 2));
    $("hero-waveform").append(line);
  }
  $("site-services").onclick = () => {
    go("services");
  };
  const songCard = (song, compact = false) => {
    const article = make(
      "article",
      undefined,
      compact ? "home-song" : "song-card",
    );
    const a = make("a", undefined, "song-open"),
      cover = make("span", undefined, `song-cover cover-${song.cover ?? 5}`);
    cover.setAttribute("aria-hidden", "true");
    a.href = `#song/${encodeURIComponent(song.id)}`;
    if (song.editorial) a.href = `#publication/${encodeURIComponent(song.id)}`;
    else if (song.url) {
      a.href = song.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    if (song.coverImage) {
      cover.className = "song-cover editorial-cover";
      const img = make("img");
      img.src = song.coverImage;
      img.alt = "";
      img.loading = "lazy";
      cover.append(img);
    }
    const info = make("div", undefined, "song-card-info");
    info.append(make("h3", song.title), make("p", song.artist || "Mi canción"));
    const meta = make(
      "span",
      `${song.key || "Sin tonalidad"}${song.bpm ? ` · ${song.bpm} BPM` : ""}`,
      "song-meta",
    );
    const format = make(
      "span",
      FORMAT_NAMES[song.format] || "Chart Profesional",
      "song-format",
    );
    info.append(meta, format);
    if (song.editorial)
      info.append(
        make(
          "span",
          song.access === "paid"
            ? song.price === null
              ? "De pago"
              : new Intl.NumberFormat("es", {
                  style: "currency",
                  currency: "USD",
                }).format(song.price)
            : "Gratuito",
          "song-access",
        ),
      );
    a.append(cover, info);
    const add = make("button", undefined, "song-add");
    add.append(icon("plus"));
    add.setAttribute("aria-label", `Añadir ${song.title} a mi lista`);
    add.title = add.getAttribute("aria-label");
    add.onclick = () => listDialog(song.id);
    const favorite=make("button",favorites.includes(song.id)?"★":"☆","song-favorite");
    favorite.type="button";
    favorite.setAttribute("aria-label",`Favorito: ${song.title}`);
    favorite.setAttribute("aria-pressed",String(favorites.includes(song.id)));
    favorite.onclick=()=>{
      const next=favorites.includes(song.id)?favorites.filter(id=>id!==song.id):[...favorites,song.id].slice(-1000);
      try{localStorage.setItem(favoriteKey,JSON.stringify(next));favorites=next;}catch{return toast("No se pudo guardar el favorito en este navegador.");}
      favorite.textContent=favorites.includes(song.id)?"★":"☆";
      favorite.setAttribute("aria-pressed",String(favorites.includes(song.id)));
      if($("explorer-source").value==="personal")renderSongs();
    };
    article.append(a, favorite, add);
    return article;
  };
  for (const s of SAMPLE_SONGS.slice(0, 3))
    $("home-songs").append(songCard(s, true));
  $("explorer-grid").append(icon("library"));
  $("explorer-list").append(icon("alignLeft"));
  const filters = ["key", "artist", "genre", "instrumentation", "format"];
  function personalSongs() {
    return ctx.tracks().map((t) => ({
      id: t.id,
      title: t.name,
      artist: t.editorial?.artist || "Mi canción",
      key: t.chart?.key || t.analysis?.key || "",
      bpm: t.bpmManual ? t.settings?.bpm : t.analysis?.bpm,
      format: t.editorial?.format || "full-chart",
      genre: t.editorial?.genre || "",
      instrumentation: t.editorial?.instrumentation || "",
      cover: t.editorial?.cover ?? 5,
    }));
  }
  const allSongs = () => [...SAMPLE_SONGS, ...personalSongs(), ...published];
  function sourceSongs() {
    return $("explorer-source").value === "personal"
      ? [...personalSongs(), ...[...SAMPLE_SONGS,...published].filter(song=>favorites.includes(song.id)&&!ctx.tracks().some(t=>t.id===song.id))]
      : $("explorer-source").value === "published"
        ? published
        : SAMPLE_SONGS;
  }
  function fillFilters() {
    const songs = sourceSongs();
    for (const key of filters) {
      const sel = $(`explorer-${key}`),
        value = sel.value;
      while (sel.options.length > 1) sel.remove(1);
      for (const v of [
        ...new Set(songs.map((s) => s[key]).filter(Boolean)),
      ].sort((a, b) => a.localeCompare(b, "es"))) {
        const o = make("option", key === "format" ? FORMAT_NAMES[v] : v);
        o.value = v;
        sel.append(o);
      }
      sel.value = [...sel.options].some((o) => o.value === value) ? value : "";
    }
  }
  function renderSongs() {
    updateLibraryTabs();
    const input = {
      query: $("explorer-query").value,
      sort: $("explorer-sort").value,
    };
    for (const k of filters) input[k] = $(`explorer-${k}`).value;
    const songs = exploreSongs(sourceSongs(), input);
    $("song-grid").replaceChildren(...songs.map((s) => songCard(s)));
    $("explorer-section").textContent =
      $("explorer-source").value === "samples"
        ? "Recién agregadas"
        : $("explorer-source").value === "personal"
          ? "Mis canciones y favoritas"
          : "Publicaciones";
    $("explorer-status").textContent =
      `${songs.length} ${songs.length === 1 ? "canción" : "canciones"}${$("explorer-source").value === "samples" ? " · ejercicios originales de muestra" : $("explorer-source").value === "personal" ? " · guardadas en este navegador" : ""}`;
    if (!songs.length) {
      const empty = make("div", undefined, "explorer-empty");
      empty.append(
        make("h3", "Aquí comienza tu próxima canción."),
        make(
          "p",
          publicationError && $("explorer-source").value === "published"
            ? "No se pudo cargar el catálogo. Recarga la página para intentarlo de nuevo."
            : $("explorer-source").value === "published"
              ? "Todavía no hay publicaciones. Puedes explorar los ejercicios originales o tus propios charts."
              : $("explorer-source").value === "personal"
                ? "Importa tu audio o marca canciones con la estrella para encontrarlas aquí. Los archivos y favoritos personales se guardan en este navegador."
                : "No hay coincidencias. Prueba otro nombre o limpia los filtros.",
        ),
      );
      const a = make("a", "Abrir mi espacio", "site-button");
      a.href = "#practice";
      empty.append(a);
      $("song-grid").append(empty);
    }
  }
  $("explorer-query").oninput = renderSongs;
  $("explorer-filters-toggle").onclick = () => {
    const open =
      $("explorer-filters-toggle").getAttribute("aria-expanded") !== "true";
    $("explorer-filters-toggle").setAttribute("aria-expanded", String(open));
    $("explorer-filters").classList.toggle("filters-open", open);
  };
  for (const k of [...filters, "sort"])
    $(`explorer-${k}`).onchange = renderSongs;
  const libraryTabs=make("nav",undefined,"library-tabs");
  libraryTabs.setAttribute("aria-label","Bibliotecas");
  for(const [text,source] of [["Biblioteca","published"],["Mi biblioteca","personal"]]){
    const b=make("button",text);b.type="button";b.dataset.source=source;
    b.onclick=()=>{ $("explorer-source").value=source;$("explorer-source").onchange(); };
    libraryTabs.append(b);
  }
  $("explorer-source").closest(".explorer-source").before(libraryTabs);
  function updateLibraryTabs(){
    for(const b of libraryTabs.children)b.setAttribute("aria-pressed",String(b.dataset.source==="personal"?$("explorer-source").value==="personal":$("explorer-source").value!=="personal"));
  }
  $("explorer-source").onchange = () => {
    updateLibraryTabs();
    fillFilters();
    renderSongs();
  };
  $("explorer-reset").onclick = () => {
    $("explorer-query").value = "";
    for (const k of filters) $(`explorer-${k}`).value = "";
    renderSongs();
  };
  for (const [id, list] of [
    ["explorer-grid", false],
    ["explorer-list", true],
  ])
    $(id).onclick = () => {
      $("song-grid").classList.toggle("as-list", list);
      $("explorer-grid").setAttribute("aria-pressed", String(!list));
      $("explorer-list").setAttribute("aria-pressed", String(list));
    };
  function persistLists() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(lists));
    } catch {
      toast(
        "No se pudo guardar la lista. Comprueba el espacio disponible y los permisos del navegador.",
      );
    }
    renderLists();
  }
  function renderLists() {
    const sel = $("setlist-select"),
      value = sel.value;
    sel.replaceChildren(make("option", "Mis listas"));
    sel.options[0].value = "";
    for (const l of lists) {
      const o = make("option", `${l.name} (${l.songs.length})`);
      o.value = l.id;
      sel.append(o);
    }
    sel.value = lists.some((l) => l.id === value) ? value : "";
  }
  function listDialog(id = null) {
    pendingListSong = id;
    $("setlist-message").textContent = "";
    $("setlist-name").value = "";
    $("setlist-targets").replaceChildren();
    for (const l of lists) {
      const b = make(
        "button",
        `${l.name}${id && l.songs.includes(id) ? " · añadida" : ""}`,
      );
      b.disabled = !id || l.songs.includes(id);
      b.onclick = () => {
        l.songs = [...new Set([...l.songs, id])];
        persistLists();
        $("site-setlist").close();
        toast(`Canción añadida a ${l.name}.`);
      };
      $("setlist-targets").append(b);
    }
    $("site-setlist").showModal();
  }
  $("setlist-create").onclick = () => listDialog();
  $("setlist-form").onsubmit = (e) => {
    e.preventDefault();
    const name = $("setlist-name").value.trim();
    if (!name) return;
    if (lists.length >= 50) {
      $("setlist-message").textContent = "Puedes guardar hasta 50 listas.";
      return;
    }
    const list = {
      id: crypto.randomUUID(),
      name,
      songs: pendingListSong ? [pendingListSong] : [],
    };
    lists.push(list);
    persistLists();
    $("setlist-select").value = list.id;
    $("site-setlist").close();
    toast(`Lista «${name}» guardada en este navegador.`);
  };
  function renderSetlist() {
    const l = lists.find((l) => l.id === $("setlist-select").value),
      root = $("setlist-songs");
    root.hidden = !l;
    root.replaceChildren();
    if (!l) {
      toast("Selecciona una lista o crea una nueva.");
      return;
    }
    root.append(make("h3", l.name));
    const known = allSongs();
    for (const id of l.songs) {
      const song = known.find((s) => s.id === id),
        row = make("div", undefined, "setlist-row");
      const a = make("a", song?.title || "Canción no disponible");
      if (song)
        a.href = song.editorial
          ? `#publication/${encodeURIComponent(id)}`
          : song.url || `#song/${encodeURIComponent(id)}`;
      const b = make("button", "Quitar");
      b.setAttribute(
        "aria-label",
        `Quitar ${song?.title || "canción"} de ${l.name}`,
      );
      b.onclick = () => {
        l.songs = l.songs.filter((s) => s !== id);
        persistLists();
        $("setlist-select").value = l.id;
        renderSetlist();
      };
      row.append(a, b);
      root.append(row);
    }
    if (!l.songs.length)
      root.append(
        make("p", "Añade canciones con el botón junto a cada portada."),
      );
  }
  $("setlist-view").onclick = renderSetlist;
  renderLists();
  // Recompose the existing editor; keep its event handlers, data and export path.
  const dialog = $("chart-dialog"),
    chartHeader = make("section", undefined, "chart-song-heading");
  const back = make("a", "Biblioteca", "chart-back");
  back.href = "#library";
  back.prepend(icon("left"));
  const cover = make("span", undefined, "song-cover chart-song-cover cover-0");
  cover.setAttribute("aria-hidden", "true");
  const info = make("div", undefined, "chart-song-info"),
    title = make("h2"),
    artist = make("p"),
    facts = make("div", undefined, "chart-song-facts");
  info.append(title, artist, facts);
  const songActions = make("div", undefined, "chart-song-actions"),
    add = make("button", "Añadir a mi lista"),
    share = make("a", "Compartir por WhatsApp", "site-button");
  share.target = "_blank";
  share.rel = "noopener noreferrer";
  add.onclick = () => {
    if (ctx.current())
      listDialog(
        ctx.current().id.startsWith("wsl-sample-")
          ? ctx.current().id.slice(11)
          : ctx.current().id,
      );
  };
  songActions.append(add, share, dialog.querySelector(".chart-download-menu"));
  chartHeader.append(cover, info, songActions);
  dialog.prepend(back, chartHeader);
  const columns = make("div", undefined, "chart-columns"),
    documentColumn = make("section", undefined, "chart-document-column"),
    rail = make("aside", undefined, "chart-tool-rail");
  rail.setAttribute("aria-label", "Herramientas de la canción");
  const top = make("div", undefined, "professional-top"),
    tabs = make("div", undefined, "chart-mode-tabs");
  tabs.setAttribute("aria-label", "Visualización del chart");
  const chordSummary = make("div", undefined, "chart-chord-summary");
  chordSummary.hidden = true;
  for (const [mode, label] of [
    ["professional", "Chart Profesional"],
    ["chords", "Acordes"],
    ["lyrics", "Letra"],
  ]) {
    const b = make("button", label);
    b.setAttribute("aria-pressed", String(mode === "professional"));
    b.onclick = () => {
      dialog.dataset.chartMode = mode;
      for (const x of tabs.children)
        x.setAttribute("aria-pressed", String(x === b));
      chordSummary.hidden = mode === "chords";
      if (mode !== "chords") renderChordSummary();
    };
    tabs.append(b);
  }
  dialog.dataset.chartMode = "chords";
  for(const b of tabs.children)b.setAttribute("aria-pressed",String(b.textContent==="Acordes"));
  const transportControls = dialog.querySelector(".chart-toolbar");
  top.append(tabs, transportControls);
  const structure = make("div", undefined, "chart-structure");
  structure.setAttribute("aria-label", "Secciones del chart");
  documentColumn.append(
    top,
    structure,
    dialog.querySelector(".chart-actions"),
    $("chart-progress"),
    dialog.querySelector(".chart-workspace"),
    chordSummary,
    dialog.querySelector(".score-blocks"),
  );
  const reference = make("section", undefined, "chart-reference");
  reference.append(make("h3", "Video de referencia"));
  const referenceArt = make("a", undefined, "reference-art song-cover cover-4");
  referenceArt.target = "_blank";
  referenceArt.rel = "noopener noreferrer";
  referenceArt.hidden = true;
  referenceArt.append(icon("play"), make("span", "Abrir en YouTube"));
  const referenceLabel = make("label", "Enlace de YouTube"),
    referenceInput = make("input");
  referenceInput.type = "url";
  referenceInput.placeholder = "https://www.youtube.com/watch?v=…";
  referenceInput.maxLength = 2048;
  referenceInput.setAttribute("aria-label", "Enlace de YouTube de la canción");
  referenceLabel.append(referenceInput);
  const referenceSave = make("button", "Guardar referencia"),
    referenceStatus = make(
      "p",
      "Añade la versión que usas como guía. El video se abre en YouTube.",
    );
  referenceStatus.setAttribute("role", "status");
  referenceSave.onclick = () => {
    const url = youtubeReference(referenceInput.value);
    if (referenceInput.value.trim() && !url) {
      referenceStatus.textContent =
        "Usa un enlace HTTPS válido de un video de YouTube.";
      return;
    }
    const track = ctx.current();
    if (!track) return;
    track.editorial = { ...track.editorial, youtube: url || "" };
    ctx.save();
    referenceArt.hidden = !url;
    if (url) referenceArt.href = url;
    referenceStatus.textContent = url
      ? "Referencia guardada en este navegador."
      : "Referencia eliminada.";
  };
  reference.append(
    referenceArt,
    referenceLabel,
    referenceSave,
    referenceStatus,
  );
  rail.append(reference);
  const reviewHarmony = make(
    "button",
    "Revisar acordes del audio",
    "chart-tool-link",
  );
  reviewHarmony.onclick = () => $("harmony-open").click();
  rail.append(reviewHarmony);
  for (const [label, tool] of [
    ["Afinador", "voice"],
    ["Metrónomo", "metronome"],
    ["Piano", "piano"],
  ]) {
    const b = make("button", label, "chart-tool-link");
    b.prepend(
      icon(
        tool === "metronome" ? "click" : tool === "piano" ? "music" : "pitch",
      ),
    );
    b.append(icon("right"));
    b.onclick = () => {
      if (tool === "voice") go("voice");
      else {
        go("tools");
        requestAnimationFrame(() => {
          document.querySelector(`[data-lab="${tool}"]`)?.click();
          if (tool === "metronome") $("lab-song-tempo").click();
        });
      }
    };
    rail.append(b);
  }
  const details = make("details", undefined, "song-details"),
    summary = make("summary", "Información de la canción"),
    metaForm = make("div", undefined, "song-meta-form");
  details.append(summary, metaForm);
  metaForm.append(
    transportControls.querySelector("#chart-notation").closest("label"),
    transportControls.querySelector("#chart-audio-link").closest("label"),
  );
  const metaInputs = {};
  for (const [name, label] of [
    ["artist", "Artista"],
    ["genre", "Género"],
    ["instrumentation", "Instrumentación"],
  ]) {
    const l = make("label", label),
      input = make("input");
    input.maxLength = 120;
    l.append(input);
    metaForm.append(l);
    metaInputs[name] = input;
  }
  const saveMeta = make("button", "Guardar información");
  saveMeta.onclick = () => {
    const track = ctx.current();
    if (!track) return;
    track.editorial = {
      ...track.editorial,
      ...Object.fromEntries(
        Object.entries(metaInputs).map(([k, input]) => [k, input.value.trim()]),
      ),
    };
    ctx.save();
    refresh();
    toast("Información guardada en este navegador.");
  };
  metaForm.append(saveMeta);
  rail.append(details);
  const editing = make("details", undefined, "chart-import-tools");
  editing.append(
    make("summary", "Acordes detectados"),
    dialog.querySelector(".detected-harmony"),
  );
  rail.append(editing);
  const transport = dialog.querySelector(".dialog-transport");
  rail.append(transport);
  columns.append(documentColumn, rail);
  dialog.append(columns);
  $("chart-heading").hidden = true;
  const empty = make("section", undefined, "chart-no-song");
  empty.append(
    make("h2", "Empieza tu Chart Profesional"),
    make(
      "p",
      "Importa una canción o abre un ejercicio para escribir, transportar y descargar tu chart.",
    ),
  );
  for (const [label, hash] of [
    ["Importar mi audio", "practice"],
    ["Explorar ejercicios", "library"],
  ]) {
    const a = make("a", label, "site-button");
    a.href = `#${hash}`;
    empty.append(a);
  }
  dialog.append(empty);
  const sectionLabels = [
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
  let sectionStamp = "";
  function updateStructure() {
    const paragraphs = [...dialog.querySelectorAll(".rich-page p")].filter(
      (p) =>
        sectionLabels.some((s) =>
          new RegExp(`^${s}(?:\\s+\\d+)?$`, "i").test(p.textContent.trim()),
        ),
    );
    const stamp = paragraphs.map((p) => p.textContent).join("|");
    if (stamp === sectionStamp) return;
    sectionStamp = stamp;
    structure.replaceChildren();
    for (const p of paragraphs) {
      const b = make("button", p.textContent);
      b.onclick = () =>
        p.scrollIntoView({
          block: "center",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      structure.append(b);
    }
    structure.hidden = !paragraphs.length;
  }
  function renderChordSummary() {
    const c=ctx.current()?.chart;
    chordSummary.replaceChildren();
    if(!c)return;
    const lyrics=dialog.dataset.chartMode==="lyrics";
    chordSummary.classList.toggle("lyrics-projection",lyrics);
    chordSummary.append(make("h3",lyrics?"Letra":"Chart Profesional · armonía"));
    if(!lyrics)chordSummary.append(make("p",dialog.classList.contains("chart-reading")?"Solo lectura. Activa «Editar chart» en Acordes para modificarlo.":"Pulsa un acorde para cambiarlo o quitarlo. La transposición se conserva.","chart-interaction-help"));
    const body=make("div",undefined,lyrics?"lyrics-reading":"harmony-reading");
    if(lyrics)body.textContent=documentLyrics(c.document);
    else documentChords(c.document,c).forEach((label,index)=>{
      const cell=make("button",label,"harmony-cell");cell.type="button";
      cell.setAttribute("aria-label",`Editar acorde ${label}, posición ${index+1}`);
      cell.title="Editar o quitar acorde. Conserva la transposición.";
      cell.disabled=dialog.classList.contains("chart-reading");
      cell.onclick=()=>dialog.dispatchEvent(new CustomEvent("wls-edit-chart-chord",{detail:{index}}));
      body.append(cell);
    });
    if(!body.textContent.trim())body.append(make("p",lyrics?"Escribe o importa la letra en Acordes.":"Añade acordes en el editor de Acordes. Aquí verás la secuencia completa, con sus repeticiones."));
    chordSummary.append(body);
  }
  dialog.addEventListener("wls-chart-readonly",()=>{if(dialog.dataset.chartMode!=="chords")renderChordSummary();});
  const pageObserver = new MutationObserver(() => {
    refresh();
    if (dialog.dataset.chartMode !== "chords") renderChordSummary();
  });
  pageObserver.observe(dialog.querySelector(".rich-pages"), {
    childList: true,
    subtree: true,
    characterData: true,
  });
  let metaTrackId = null;
  function refresh() {
    const track = ctx.current();
    dialog.classList.toggle("without-song", !track);
    $("chart-open").disabled = false;
    if (!track) return;
    const song = SAMPLE_SONGS.find((s) => `wsl-sample-${s.id}` === track.id),
      metadata = track.editorial || {},
      c = track.chart;
    title.textContent = track.name;
    artist.textContent = `${metadata.artist || song?.artist || "Mi canción"}${song ? " · Ejercicio original de muestra" : ""}`;
    cover.className = `song-cover chart-song-cover cover-${metadata.cover ?? song?.cover ?? 5}`;
    const bpm = track.bpmManual
      ? ctx.settings().bpm
      : track.analysis?.status === "ready"
        ? track.analysis.bpm
        : null;
    facts.replaceChildren(
      ...[
        c?.keySource === "manual" || track.analysis?.key
          ? `Tonalidad ${transposeKey(c?.key || track.analysis.key, c?.shift || 0)}`
          : "Tonalidad sin medir",
        bpm
          ? `${bpm} BPM${track.bpmManual ? "" : " · estimado"}`
          : "Tempo sin medir",
        metadata.meter || song?.meter
          ? `Compás ${metadata.meter || song.meter}`
          : "Compás sin indicar",
        metadata.instrumentation ||
          song?.instrumentation ||
          "Instrumentación sin indicar",
      ].map((v) => make("span", v)),
    );
    const url = new URL(location.href);
    url.hash = song ? `song/${song.id}` : "library";
    share.href = `https://wa.me/?${new URLSearchParams({ text: `${track.name} · ${[...facts.children].map((n) => n.textContent).join(" · ")}\n${song ? url.href : "WorshipStudioLab"}` })}`;
    if (track.id !== metaTrackId) {
      metaTrackId = track.id;
      referenceInput.value = metadata.youtube || "";
      const ref = youtubeReference(referenceInput.value);
      referenceArt.hidden = !ref;
      if (ref) referenceArt.href = ref;
      for (const [name, input] of Object.entries(metaInputs))
        input.value = metadata[name] || song?.[name] || "";
      sectionStamp = "";
    }
    updateStructure();
    if(dialog.dataset.chartMode!=="chords")renderChordSummary();
  }
  for (const [hash, id] of Object.entries(paths)) {
    const d = $(
      hash === "chart"
        ? "chart-dialog"
        : hash === "tools"
          ? "lab-dialog"
          : hash === "voice"
            ? "vocal-dialog"
            : "none",
    );
    if (d)
      d.addEventListener("close", () => {
        if (routeClosures.has(d)) {
          routeClosures.delete(d);
          return;
        }
        if (!navigating) go(hash === "chart" ? "library" : "practice");
      });
  }
  $("resources-dialog").addEventListener("close", () => {
    if (routeClosures.has($("resources-dialog"))) {
      routeClosures.delete($("resources-dialog"));
      return;
    }
    if (!navigating) go("home");
  });
  async function route() {
    const serial = ++routeSerial;
    let hash;
    try {
      hash = decodeURIComponent(location.hash.slice(1) || "home");
    } catch {
      hash = "home";
    }
    let mode = hash.split("/")[0];
    if (!["chart", "song", "practice"].includes(mode)) ctx.pause?.();
    navigating = true;
    try {
      for (const d of workspaceDialogs()) {
        routeClosures.add(d);
        d.close();
      }
      $("site-publication").hidden = true;
      if (mode === "publication") {
        const song = published.find(
          (s) => s.id === hash.slice("publication/".length),
        );
        if (!song) {
          toast(
            "La publicación no está disponible. Puede haber sido retirada.",
          );
          go("library");
          return;
        }
        document.body.dataset.site = "library";
        document.body.dataset.workspace = "resources";
        $("site-home").hidden = true;
        $("site-library").hidden = true;
        $("site-publication").hidden = false;
        renderPublication($("site-publication"), song, {
          addToList: listDialog,
          resolveAsset: async (path) => {
            const cloud = await getCloud();
            return unwrap(
              await cloud.client.storage
                .from("wls-editorial")
                .createSignedUrl(path, 60),
            ).signedUrl;
          },
        });
        for (const id of Object.values(paths))
          $(id).setAttribute("aria-pressed", "false");
        $("resources-open").setAttribute("aria-pressed", "true");
        document.querySelector(".layout").inert = true;
        window.scrollTo(0, 0);
        return;
      }
      if (mode === "song") {
        const id = hash.slice(5),
          selectedSong =
            SAMPLE_SONGS.find((s) => s.id === id) ||
            personalSongs().find((s) => s.id === id);
        if (!selectedSong) {
          toast("No se encontró esa canción en esta biblioteca.");
          go("library");
          return;
        }
        document.body.dataset.site = "library";
        $("site-home").hidden = true;
        $("site-library").hidden = false;
        await ctx.openSong(selectedSong);
        if (serial !== routeSerial) return;
        mode = "chart";
      }
      const marketing = [
        "home",
        "producto",
        "como-funciona",
        "servicios",
        "precios",
      ].includes(mode);
      document.body.dataset.site =
        mode === "services"
          ? "services"
          : marketing
            ? "home"
            : mode === "library"
              ? "library"
              : "workspace";
      document.body.dataset.workspace = marketing
        ? "home"
        : mode === "library" || mode === "services"
          ? "resources"
          : mode === "tools"
            ? "lab"
            : mode === "voice"
              ? "voice"
              : mode === "chart"
                ? "chart"
                : "practice";
      $("site-home").hidden = !marketing;
      $("site-library").hidden = mode !== "library";
      if (mode === "library") {
        fillFilters();
        renderSongs();
      } else if (mode === "chart") {
        if (ctx.current()) original.chart?.();
        else dialog.show();
        refresh();
      } else if (mode === "services") {
        $("resources-dialog").show();
        document.querySelector('[data-resource="services"]')?.click();
      } else if (mode in original) original[mode]?.();
      else if (!marketing) {
        go("home");
        return;
      }
      for (const [key, id] of Object.entries(paths))
        $(id).setAttribute("aria-pressed", String(mode === key));
      $("resources-open").setAttribute(
        "aria-pressed",
        String(mode === "library"),
      );
      document.querySelector(".layout").inert = mode !== "practice";
      if (marketing && mode !== "home")
        requestAnimationFrame(() =>
          $(`${mode}`)?.scrollIntoView({ block: "start" }),
        );
      else if (mode === "home" || mode === "library") window.scrollTo(0, 0);
      if (mode === "chart") dialog.scrollTop = 0;
    } finally {
      navigating = false;
    }
  }
  const onRoute = safe(route);
  window.addEventListener("hashchange", onRoute);
  // Background library panels are nonmodal, so keep only the visible surface in the tab order.
  const libraryObserver = new MutationObserver(() => {
    if (document.body.dataset.site !== "workspace")
      document.querySelector(".library").inert = true;
  });
  libraryObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-workspace", "data-library"],
  });
  try {
    const cloud = await getCloud();
    if (cloud) {
      published = readCatalog(await remoteCatalog(cloud), location.href, {
        assetOrigin: cloud.config.url,
      });
    } else {
      const res = await fetch(
        new URL("./content/catalog.json", import.meta.url),
        { cache: "no-cache" },
      );
      if (!res.ok) throw Error();
      published = readCatalog(await res.json(), location.href);
    }
    if (published.length) $("explorer-source").value = "published";
  } catch {
    publicationError = true;
  }
  fillFilters();
  renderSongs();
  refresh();
  await route();
  return {
    refresh,
    dispose() {
      clearTimeout(toastTimer);
      pageObserver.disconnect();
      libraryObserver.disconnect();
      window.removeEventListener("hashchange", onRoute);
    },
  };
}
