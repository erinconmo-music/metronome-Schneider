import {
  normalizeTranscript,
  compareReference,
  transcriptDocument,
} from "./lyrics-pilot-core.mjs";
import { searchLyrics, rankLyrics, songQuery } from "./lyrics.mjs";
const node = (tag, text) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  return n;
};
export function setupLyricsPilot(
  { current, buffer, trial, editor, save, seek },
  host,
) {
  const panel = node("details"),
    summary = node("summary", "Letra + acordes · piloto");
  panel.className = "lyrics-pilot";
  const intro = node(
    "p",
    "Transcribe la grabación completa en este Mac. Compara con una referencia online y envía una copia editable a Chart Studio. La comparación conserva las repeticiones reconocidas. Puede haber errores u omisiones.",
  );
  const privacy = node(
    "p",
    "El audio se procesa localmente; solo la búsqueda de título/artista se envía a LRCLIB. El primer uso descarga un modelo. Máximo 30 minutos / 80 MB.",
  );
  privacy.className = "lyrics-pilot-note";
  const controls = node("div");
  controls.className = "lyrics-pilot-controls";
  const language = node("select");
  language.setAttribute("aria-label", "Idioma de la grabación");
  for (const [value, label] of [
    ["es", "Español"],
    ["en", "English"],
    ["pt", "Português"],
    ["auto", "Detectar idioma"],
  ]) {
    const o = node("option", label);
    o.value = value;
    language.append(o);
  }
  const transcribe = node("button", "Transcribir canción"),
    cancel = node("button", "Detener"),
    undoReference = node("button", "Usar transcripción original"),
    send = node("button", "Enviar a Chart Studio");
  cancel.hidden = true;
  undoReference.disabled = true;
  send.disabled = true;
  const progress = node("progress");
  progress.max = 100;
  progress.value = 0;
  progress.hidden = true;
  progress.setAttribute("aria-label", "Transcripción completa");
  const status = node(
    "p",
    "Abre este piloto desde su servidor local para transcribir.",
  );
  status.setAttribute("role", "status");
  const searchBox = node("details"),
    searchSummary = node("summary", "Comparar con una letra online"),
    searchForm = node("form"),
    query = node("input"),
    search = node("button", "Buscar referencias");
  query.type = "search";
  query.maxLength = 180;
  query.required = true;
  query.setAttribute("aria-label", "Título y artista");
  query.placeholder = "Título y artista";
  search.type = "submit";
  searchForm.append(query, search);
  searchBox.append(searchSummary, searchForm);
  const results = node("div"),
    review = node("div");
  review.className = "lyrics-pilot-review";
  results.className = "lyrics-pilot-results";
  controls.append(language, transcribe, cancel, undoReference, send);
  panel.append(
    summary,
    intro,
    privacy,
    controls,
    progress,
    status,
    searchBox,
    results,
    review,
  );
  host.querySelector(".chart-workspace").before(panel);
  let trackId = null,
    raw = null,
    proposed = null,
    reference = null,
    token = null,
    job = null,
    generation = 0,
    busy = false,
    searchAbort = null;
  const message = (text) => {
    status.textContent = text;
  };
  const attempt =
    (fn) =>
    async (...args) => {
      try {
        await fn(...args);
      } catch (e) {
        message(e.message || "No se pudo completar la operación.");
      }
    };
  function refresh() {
    const id = current()?.id;
    if (proposed)
      send.textContent = current()?.analysis?.chords?.some(
        (c) => c.chord !== "N" && c.chord !== "N.C.",
      )
        ? "Enviar a Chart Studio"
        : "Enviar solo letra a Chart Studio";
    if (id === trackId) return;
    generation++;
    searchAbort?.abort();
    if (job && token)
      fetch(`/api/lyrics/cancel/${job}`, {
        method: "POST",
        headers: { "X-WLS-Pilot": token },
      }).catch(() => {});
    trackId = id;
    raw = proposed = reference = job = null;
    busy = false;
    send.disabled = true;
    undoReference.disabled = true;
    cancel.hidden = true;
    progress.hidden = true;
    transcribe.disabled = trial || !id;
    search.disabled = false;
    query.value = songQuery(current()?.name || "");
    review.replaceChildren();
    results.replaceChildren();
    message(
      "Transcribe y revisa antes de importar. Se conservará el chart existente.",
    );
  }
  async function health() {
    const response = await fetch("/api/lyrics/health", {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok)
      throw Error(
        "Inicia ‘Iniciar piloto letra y acordes.command’ y abre http://127.0.0.1:4338.",
      );
    const data = await response.json();
    if (!data.local || !data.token)
      throw Error("El motor local no está disponible en esta dirección.");
    token = data.token;
  }
  function renderReview() {
    review.replaceChildren();
    if (!proposed) return;
    const heading = node("h3", "Revisión de la grabación"),
      legend = node(
        "p",
        "Izquierda: transcripción original. Derecha: propuesta. Las correcciones se resaltan; las repeticiones conservan su lugar. Los tiempos de palabras/acordes son aproximados.",
      );
    review.append(heading, legend);
    proposed.segments.forEach((s, i) => {
      const row = node("div"),
        jump = node(
          "button",
          `${Math.floor(s.start / 60)}:${String(Math.floor(s.start % 60)).padStart(2, "0")}`,
        ),
        original = node("p", raw.segments[i].text),
        corrected = node("p");
      row.className = "lyrics-pilot-line";
      jump.type = "button";
      jump.title = "Escuchar este fragmento";
      jump.onclick = attempt(() => seek(s.start));
      s.words.forEach((w) => {
        const part = node(w.corrected ? "mark" : "span", w.word + " ");
        if (w.corrected) part.title = "Original: " + w.original;
        corrected.append(part);
      });
      row.append(jump, original, corrected);
      review.append(row);
    });
    send.disabled = trial || busy || !!job;
    send.textContent = current()?.analysis?.chords?.some(
      (c) => c.chord !== "N" && c.chord !== "N.C.",
    )
      ? "Enviar a Chart Studio"
      : "Enviar solo letra a Chart Studio";
    undoReference.disabled = !reference;
  }
  transcribe.onclick = attempt(async () => {
    refresh();
    if (trial)
      throw Error("La transcripción de audio está disponible en Full.");
    const track = current(),
      audio = buffer();
    if (!track?.blob || !audio) throw Error("Primero importa una canción.");
    if (audio.duration > 1800 || track.blob.size > 80 * 1024 * 1024)
      throw Error("Máximo 30 minutos / 80 MB en este piloto.");
    if (busy || job) return;
    searchAbort?.abort();
    search.disabled = true;
    const ticket = ++generation;
    transcribe.disabled = true;
    busy = true;
    cancel.hidden = false;
    progress.hidden = false;
    progress.value = 0;
    send.disabled = true;
    try {
      message("Conectando con el motor local…");
      await health();
      if (ticket !== generation) return;
      const response = await fetch("/api/lyrics/jobs", {
        method: "POST",
        headers: {
          "X-WLS-Pilot": token,
          "X-WLS-Language": language.value,
          "Content-Type": "application/octet-stream",
        },
        body: track.blob,
        signal: AbortSignal.timeout(120000),
      });
      const queued = await response.json();
      if (!response.ok)
        throw Error(queued.error || "No se pudo cargar el audio.");
      if (ticket !== generation) {
        fetch(`/api/lyrics/cancel/${queued.id}`, {
          method: "POST",
          headers: { "X-WLS-Pilot": token },
        }).catch(() => {});
        return;
      }
      job = queued.id;
      const started = Date.now();
      while (ticket === generation) {
        const r = await fetch(`/api/lyrics/jobs/${job}`, {
          headers: { "X-WLS-Pilot": token },
          signal: AbortSignal.timeout(10000),
        });
        const data = await r.json();
        if (!r.ok)
          throw Error(data.error || "No se pudo consultar la transcripción.");
        if (ticket !== generation) return;
        progress.value = data.progress || 0;
        message(data.message || "Procesando…");
        if (data.state === "done") {
          job = null;
          raw = normalizeTranscript(data.result);
          proposed = structuredClone(raw);
          reference = null;
          renderReview();
          message(
            `Transcripción completa: ${raw.segments.length} fragmentos. Busca una referencia o envía el original al editor.`,
          );
          job = null;
          break;
        }
        if (["error", "cancelled"].includes(data.state)) {
          job = null;
          throw Error(data.message || "Transcripción detenida.");
        }
        if (Date.now() - started > 3650000)
          throw Error(
            "El proceso superó una hora. Detén el trabajo y reintenta.",
          );
        await new Promise((resolve) => setTimeout(resolve, 1200));
      }
    } finally {
      if (ticket === generation) {
        busy = false;
        transcribe.disabled = !!job;
        cancel.hidden = !job;
        progress.hidden = !job;
        send.disabled = !proposed || trial || !!job;
        search.disabled = false;
      }
    }
  });
  cancel.onclick = attempt(async () => {
    generation++;
    searchAbort?.abort();
    search.disabled = false;
    const id = job;
    job = null;
    busy = false;
    cancel.hidden = true;
    progress.hidden = true;
    transcribe.disabled = false;
    send.disabled = !proposed || trial;
    if (id && token)
      await fetch(`/api/lyrics/cancel/${id}`, {
        method: "POST",
        headers: { "X-WLS-Pilot": token },
      });
    message("Transcripción detenida. Puedes reintentar.");
  });
  searchForm.onsubmit = attempt(async (e) => {
    e.preventDefault();
    if (busy || job) throw Error("Espera a que termine la transcripción.");
    if (!raw)
      throw Error("Primero transcribe la grabación para poder compararla.");
    searchAbort?.abort();
    searchAbort = new AbortController();
    const ticket = generation;
    search.disabled = true;
    results.replaceChildren();
    message("Buscando referencias online…");
    try {
      const rows = rankLyrics(
        await searchLyrics(query.value, {
          signal: AbortSignal.any([
            searchAbort.signal,
            AbortSignal.timeout(15000),
          ]),
        }),
        query.value,
        buffer()?.duration || 0,
      ).slice(0, 8);
      if (ticket !== generation) return;
      if (!rows.length) {
        message(
          "No se encontró una referencia. Puedes enviar la transcripción al editor y corregirla allí.",
        );
        return;
      }
      for (const row of rows) {
        const b = node(
          "button",
          `${row.trackName} · ${row.artistName} · ${Math.round(row.duration || 0)} s`,
        );
        b.type = "button";
        b.onclick = () => {
          if (ticket !== generation || !raw) return;
          const text =
            row.plainLyrics || row.syncedLyrics.replace(/\[[^\]]*\]/g, "");
          proposed = compareReference(raw, text);
          reference = {
            id: row.id,
            title: row.trackName,
            artist: row.artistName,
            url: `https://lrclib.net/api/get/${row.id}`,
          };
          renderReview();
          message(
            `Referencia: ${row.trackName} · ${row.artistName}. Coincidencia de palabras: ${Math.round(proposed.comparison.match * 100)}%. ${proposed.comparison.changed} correcciones propuestas. No es una medida de precisión; revisa la versión.`,
          );
          searchBox.open = false;
        };
        results.append(b);
      }
      message(
        "Elige la versión que corresponde a tu grabación. No se aplicará automáticamente.",
      );
    } finally {
      if (ticket === generation) search.disabled = false;
    }
  });
  undoReference.onclick = () => {
    if (!raw) return;
    proposed = structuredClone(raw);
    reference = null;
    renderReview();
    message(
      "Se restauró la transcripción original con sus tiempos y repeticiones.",
    );
  };
  send.onclick = attempt(() => {
    if (trial || busy || job || !proposed || trackId !== current()?.id) return;
    if (current().analysis?.status === "running")
      throw Error(
        "Espera a que termine el análisis de acordes antes de importar.",
      );
    const c = editor.chart();
    editor.commit();
    const document = transcriptDocument(
      proposed,
      current().analysis?.chords || [],
    );
    const hasText = (c.document || []).some((page) =>
      page.some((p) => p.runs.some((r) => r.text?.trim() || r.chord)),
    );
    const existing = hasText ? c.document || [] : [];
    if (existing.length + document.length > 100)
      throw Error(
        "El chart superaría 100 páginas. Exporta o reduce el documento antes de importar.",
      );
    const combined = [...existing, ...document],
      paragraphs = combined.flat(),
      runs = paragraphs.flatMap((p) => p.runs);
    if (
      paragraphs.length > 2000 ||
      runs.length > 10000 ||
      runs.reduce((n, r) => n + (r.text || "").length, 0) > 95000
    )
      throw Error(
        "El documento combinado es demasiado largo. No se reemplazó tu chart.",
      );
    c.document = combined;
    // load+commit registers a genuine undo point, preserving the user's pages.
    editor.stamp = null;
    editor.load(trackId);
    editor.commit();
    c.lyricsPilot = {
      version: 1,
      model: raw.model,
      reference,
      importedAt: new Date().toISOString(),
      policy: "recording-order-one-to-one",
      chords: (current().analysis?.chords || []).length,
    };
    save();
    message(
      "Letra y acordes añadidos al final del chart. Puedes editar el texto y seleccionar un acorde para cambiarlo. Deshacer revierte la importación.",
    );
    editor.status(
      "Borrador importado · revisa letra, acordes y tiempos." +
        (reference
          ? ` Referencia: ${reference.title} · ${reference.artist} (LRCLIB).`
          : " Sin referencia online."),
    );
    panel.open = false;
    editor.pages.lastElementChild?.scrollIntoView({
      block: "start",
      behavior: "smooth",
    });
  });
  refresh();
  return { refresh };
}
