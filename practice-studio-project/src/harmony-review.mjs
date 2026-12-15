import { waveformPeaks } from "./inline-harmony.mjs";
import { activeChordIndex, DISCLAIMER } from "./lv-chord-adapter.mjs";
const time = (n) =>
  `${Math.floor(Math.max(0, n) / 60)}:${String(Math.floor(Math.max(0, n) % 60)).padStart(2, "0")}`;
const node = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
export function setupHarmonyReview(ctx) {
  const dialog = node("dialog", undefined, "harmony-dialog");
  dialog.id = "harmony-dialog";
  dialog.setAttribute("aria-labelledby", "harmony-title");
  const heading = node("header", undefined, "harmony-heading"),
    title = node("h2", "Revisar acordes");
  title.id = "harmony-title";
  const close = node("button", "Cerrar");
  close.type = "button";
  close.onclick = () => dialog.close();
  heading.append(title, close);
  const song = node("p", undefined, "harmony-song");
  const warning = node("p", DISCLAIMER, "harmony-disclaimer");
  const overview = node("canvas", undefined, "harmony-overview");
  overview.height = 64;
  overview.setAttribute(
    "aria-label",
    "Mapa de todos los cambios de acorde. La barra de posición permite navegar con el teclado.",
  );
  const positionLabel = node("label", "Posición de la canción"),
    position = node("input");
  position.type = "range";
  position.min = "0";
  position.step = "0.01";
  position.value = "0";
  positionLabel.append(position);
  const reading = node("div", undefined, "harmony-reading"),
    previous = node("button", "Anterior"),
    play = node("button", "Reproducir"),
    next = node("button", "Siguiente"),
    current = node("strong", "—"),
    upcoming = node("span", "Siguiente: —"),
    clock = node("output", "0:00");
  current.className = "harmony-current";
  const center = node("div");
  center.append(current, upcoming);
  reading.append(previous, center, next, play, clock);
  const controls = node("div", undefined, "harmony-controls"),
    zoomLabel = node("label", "Ventana"),
    zoom = node("select"),
    followLabel = node("label", "Seguir reproducción"),
    follow = node("input");
  follow.type = "checkbox";
  follow.checked = true;
  followLabel.prepend(follow);
  for (const seconds of [6, 12, 24, 48]) {
    const o = node("option", seconds + " s");
    o.value = seconds;
    o.selected = seconds === 24;
    zoom.append(o);
  }
  zoomLabel.append(zoom);
  controls.append(zoomLabel, followLabel);
  const detail = node("canvas", undefined, "harmony-detail");
  detail.height = 112;
  detail.setAttribute(
    "aria-label",
    "Detalle temporal de acordes. Usa Anterior, Siguiente o la lista para seleccionarlos.",
  );
  const caption = node(
    "p",
    "Pulsa un cambio para escucharlo. N significa sin acorde reconocido.",
    "harmony-caption",
  );
  const bottom = node("div", undefined, "harmony-bottom"),
    listArea = node("section", undefined, "harmony-list"),
    listHeading = node("h3", "Todos los cambios"),
    filterLabel = node("label", "Filtrar acorde"),
    filter = node("input");
  filter.type = "search";
  filter.placeholder = "C, Am, G/B…";
  filter.maxLength = 32;
  filterLabel.append(filter);
  const list = node("ol"),
    paging = node("div", undefined, "harmony-pagination"),
    backPage = node("button", "Página anterior"),
    pageLabel = node("output"),
    nextPage = node("button", "Página siguiente");
  paging.append(backPage, pageLabel, nextPage);
  listArea.append(listHeading, filterLabel, list, paging);
  const inspector = node("form", undefined, "harmony-inspector"),
    editTitle = node("h3", "Corregir acorde"),
    selectedTime = node("p"),
    chordLabel = node("label", "Cifrado americano"),
    chordInput = node("input");
  chordInput.maxLength = 28;
  chordInput.placeholder = "Ej. Cmaj7/E";
  chordInput.required = true;
  chordLabel.append(chordInput);
  const help = node(
      "p",
      "Se edita el acorde original. El tono de reproducción se muestra arriba. El chart escrito se conserva.",
      "harmony-caption",
    ),
    save = node("button", "Guardar corrección"),
    undo = node("button", "Deshacer corrección"),
    reset = node("button", "Restaurar detección");
  save.type = "submit";
  undo.type = "button";
  reset.type = "button";
  const feedback = node("p");
  feedback.setAttribute("role", "status");
  inspector.append(
    editTitle,
    selectedTime,
    chordLabel,
    help,
    save,
    undo,
    reset,
    feedback,
  );
  bottom.append(listArea, inspector);
  const info = node("details"),
    summary = node("summary", "Sobre este análisis");
  info.append(
    summary,
    node(
      "p",
      "WorshipStudioLab analiza el audio en tu navegador. Reconoce 301 estados, incluidas inversiones y algunas extensiones. No identifica explícitamente todas las dominantes alteradas. La tonalidad y el tempo también son estimaciones. No sustituye una revisión musical.",
    ),
  );
  dialog.append(
    heading,
    song,
    warning,
    overview,
    positionLabel,
    reading,
    controls,
    detail,
    caption,
    bottom,
    info,
  );
  document.body.append(dialog);
  let peaks=[],peakBuffer=null;
  let trackId = null,
    chords = [],
    selected = -1,
    page = 0,
    viewStart = 0,
    lastTick = -1,
    lastIndex = -2,
    stamp = "",
    history = [];
  const getTrack = () => ctx.current();
  const duration = () =>
    Math.max(
      1,
      ctx.duration() || getTrack()?.duration || chords.at(-1)?.end || 1,
    );
  const display = (chord) => (chord === "N" ? "Sin acorde" : ctx.label(chord));
  const announceError = (error) => {
    feedback.textContent = error.message || "No se pudo mover la reproducción.";
  };
  async function seek(at, choose = true) {
    try {
      if (ctx.trial) {
        feedback.textContent = "La reproducción está disponible en Full.";
        return;
      }
      await ctx.seek(Math.max(0, Math.min(duration(), at)));
      if (choose) select(activeChordIndex(chords, at));
      tick(true);
    } catch (e) {
      announceError(e);
    }
  }
  position.oninput = () => seek(Number(position.value));
  play.onclick = async () => {
    try {
      await ctx.togglePlay();
      tick(true);
    } catch (e) {
      announceError(e);
    }
  };
  previous.onclick = () =>
    seek(
      chords[
        Math.max(
          0,
          (activeChordIndex(chords, ctx.position()) < 0
            ? 0
            : activeChordIndex(chords, ctx.position())) - 1,
        )
      ]?.start || 0,
    );
  next.onclick = () => {
    const i = activeChordIndex(chords, ctx.position());
    const next =
      i < 0 ? chords.find((c) => c.start > ctx.position()) : chords[i + 1];
    if (next) seek(next.start);
  };
  function select(index) {
    selected = index;
    const chord = chords[index];
    chordInput.value = chord?.chord || "";
    selectedTime.textContent = chord
      ? `${time(chord.start)}${chord.end - chord.start < 1 ? " · menos de 1 s" : " – " + time(chord.end)} · ${chord.edited ? "corregido manualmente" : "detección original"}`
      : "Selecciona un cambio en la lista.";
    save.disabled = !chord;
    reset.disabled = !chord?.edited;
    chordInput.disabled = !chord;
    feedback.textContent = "";
    renderList();
  }
  function canvas(el, start, end, overviewMode = false) {
    const width = Math.max(200, el.clientWidth || 800),
      scale = Math.min(2, globalThis.devicePixelRatio || 1);
    el.width = Math.round(width * scale);
    const h = overviewMode ? 64 : 112;
    el.height = h * scale;
    const c = el.getContext("2d");
    if (!c) return;
    c.scale(scale, scale);
    c.clearRect(0, 0, width, h);
    c.fillStyle = "#edf0ed";
    c.fillRect(0, 0, width, h);
    const span = Math.max(0.01, end - start),
      active = activeChordIndex(chords, ctx.position());
    c.font = "600 13px system-ui";
    for (let i = 0; i < chords.length; i++) {
      const chord = chords[i];
      if (chord.end < start || chord.start > end) continue;
      const x = Math.max(0, ((chord.start - start) / span) * width),
        right = Math.min(width, ((chord.end - start) / span) * width),
        w = Math.max(1, right - x - 1);
      c.fillStyle =
        i === active
          ? "#246d82"
          : chord.edited
            ? "#b9dbcd"
            : chord.chord === "N"
              ? "#e0e3df"
              : "#d3e3e7";
      c.fillRect(x, overviewMode ? 12 : 25, w, overviewMode ? 40 : 64);
      if (!overviewMode && w > c.measureText(display(chord.chord)).width + 14) {
        c.fillStyle = i === active ? "#ffffff" : "#202629";
        c.fillText(display(chord.chord), x + 7, 60);
      }
    }
    if(overviewMode){
      const buffer=ctx.buffer?.();if(buffer!==peakBuffer){peakBuffer=buffer;peaks=waveformPeaks(buffer);}
      c.fillStyle="#4c8191";c.globalAlpha=.78;
      for(let i=0;i<Math.floor(width);i++){const peak=peaks[Math.min(peaks.length-1,Math.floor(i/width*peaks.length))]||0;const height=Math.max(1,peak*54);c.fillRect(i,32-height/2,1,height);}
      c.globalAlpha=1;
    }
    if (overviewMode) {
      c.strokeStyle = "#246d82";
      c.lineWidth = 2;
      c.strokeRect(
        (viewStart / span) * width,
        3,
        Math.min(width, (Number(zoom.value) / span) * width),
        58,
      );
    } else {
      c.fillStyle = "#59636a";
      c.fillText(time(start), 4, 16);
      const label = time(end);
      c.fillText(label, width - c.measureText(label).width - 4, 16);
    }
    const cursor = ((ctx.position() - start) / span) * width;
    if (cursor >= 0 && cursor <= width) {
      c.fillStyle = "#a32f2c";
      c.fillRect(cursor, 0, 2, h);
    }
  }
  function drawCanvases() {
    canvas(overview, 0, duration(), true);
    canvas(
      detail,
      viewStart,
      Math.min(duration(), viewStart + Number(zoom.value)),
    );
  }
  overview.onclick = (event) => {
    const r = overview.getBoundingClientRect();
    const at = ((event.clientX - r.left) / r.width) * duration();
    viewStart = Math.max(
      0,
      Math.min(duration() - Number(zoom.value), at - Number(zoom.value) / 2),
    );
    seek(at);
    drawCanvases();
  };
  detail.onclick = (event) => {
    const r = detail.getBoundingClientRect();
    seek(
      viewStart +
        ((event.clientX - r.left) / r.width) *
          Math.min(Number(zoom.value), duration() - viewStart),
    );
  };
  zoom.onchange = () => {
    viewStart = Math.max(
      0,
      Math.min(
        ctx.position() - Number(zoom.value) / 4,
        duration() - Number(zoom.value),
      ),
    );
    drawCanvases();
  };
  follow.onchange = () => tick(true);
  function matches() {
    const query = filter.value.trim().toLowerCase();
    return chords
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => !query || c.chord.toLowerCase().includes(query));
  }
  function renderList() {
    const items = matches(),
      pages = Math.max(1, Math.ceil(items.length / 25));
    page = Math.max(0, Math.min(page, pages - 1));
    list.replaceChildren();
    list.start = page * 25 + 1;
    for (const { c, i } of items.slice(page * 25, page * 25 + 25)) {
      const row = node("li"),
        button = node("button"),
        at = node("span", time(c.start)),
        name = node("strong", display(c.chord)),
        mark = node("span", c.edited ? "Corregido" : "");
      button.type = "button";
      button.append(at, name, mark);
      button.setAttribute("aria-pressed", String(selected === i));
      button.onclick = () => {
        select(i);
        viewStart = Math.max(
          0,
          Math.min(c.start - 2, duration() - Number(zoom.value)),
        );
        seek(c.start, false);
        drawCanvases();
      };
      row.append(button);
      list.append(row);
    }
    if (!items.length)
      list.append(
        node(
          "li",
          chords.length
            ? "No hay acordes con ese filtro."
            : "Importa audio y espera a que termine el análisis.",
        ),
      );
    pageLabel.textContent = `${page + 1} / ${pages} · ${items.length} cambios`;
    backPage.disabled = page === 0;
    nextPage.disabled = page >= pages - 1;
  }
  filter.oninput = () => {
    page = 0;
    renderList();
  };
  backPage.onclick = () => {
    page--;
    renderList();
  };
  nextPage.onclick = () => {
    page++;
    renderList();
  };
  function changed(nextChords) {
    const track = getTrack();
    if (!track?.analysis) return;
    track.analysis.chords = nextChords;
    chords = nextChords;
    ctx.save();
    ctx.changed?.();
    drawCanvases();
    renderList();
    tick(true);
  }
  inspector.onsubmit = (event) => {
    event.preventDefault();
    const value = chordInput.value.trim();
    if (!/^(?:N|[A-G][#b]?[A-Za-z0-9#b+()°ø/−-]{0,24})$/.test(value)) {
      feedback.textContent = "Escribe un acorde como C, Am7, G/B, C7(b9) o N.";
      return;
    }
    const old = chords[selected];
    if (!old) return;
    history.push(chords);
    if (history.length > 50) history.shift();
    changed(
      chords.map((c, i) =>
        i === selected
          ? {
              ...c,
              chord: value,
              originalChord: c.originalChord || c.chord,
              edited: true,
            }
          : c,
      ),
    );
    select(selected);
    feedback.textContent = "Corrección guardada en este dispositivo.";
    undo.disabled = false;
  };
  undo.onclick = () => {
    if (!history.length) return;
    changed(history.pop());
    select(selected);
    undo.disabled = !history.length;
    feedback.textContent = "Corrección deshecha.";
  };
  reset.onclick = () => {
    const old = chords[selected];
    if (!old?.edited) return;
    history.push(chords);
    changed(
      chords.map((c, i) =>
        i === selected
          ? { ...c, chord: c.originalChord || c.chord, edited: false }
          : c,
      ),
    );
    select(selected);
    undo.disabled = false;
  };
  function refresh() {
    const track = getTrack(),
      segments = track?.analysis?.chords || [];
    if (trackId !== track?.id) {
      trackId = track?.id;
      history = [];
      selected = -1;
      page = 0;
      filter.value = "";
      viewStart = 0;
      stamp = "";
    }
    chords = segments;
    song.textContent = track?.name || track?.title || "Selecciona una canción";
    position.max = duration();
    if (!chords.length) select(-1);
    undo.disabled = !history.length;
    play.disabled = !!ctx.trial || !getTrack();
    previous.disabled = !chords.length || !!ctx.trial;
    next.disabled = !chords.length || !!ctx.trial;
    position.disabled = !!ctx.trial;
    renderList();
    if (selected < 0 && chords.length) select(0);
    drawCanvases();
    tick(true);
  }
  function tick(force = false) {
    if (!dialog.open) return;
    const at = ctx.position(),
      index = activeChordIndex(chords, at),
      unit = Math.floor(at * 8),
      pitch = ctx.label("C");
    if (!force && unit === lastTick && index === lastIndex && stamp === pitch)
      return;
    lastTick = unit;
    lastIndex = index;
    stamp = pitch;
    current.textContent = index < 0 ? "—" : display(chords[index].chord);
    upcoming.textContent =
      "Siguiente: " +
      (chords[index + 1] ? display(chords[index + 1].chord) : "—");
    clock.textContent = time(at);
    position.value = at;
    play.textContent = ctx.running() ? "Pausar" : "Reproducir";
    if (
      follow.checked &&
      (at < viewStart || at > viewStart + Number(zoom.value) * 0.8)
    )
      viewStart = Math.max(
        0,
        Math.min(
          at - Number(zoom.value) * 0.2,
          duration() - Number(zoom.value),
        ),
      );
    drawCanvases();
  }
  if (globalThis.ResizeObserver)
    new ResizeObserver(() => {
      if (dialog.open) drawCanvases();
    }).observe(dialog);
  else
    window.addEventListener("resize", () => {
      if (dialog.open) drawCanvases();
    });
  dialog.addEventListener("close", () => ctx.onClose?.());
  undo.disabled = true;
  return {
    open() {
      refresh();
      dialog.showModal();
      dialog.scrollTop = 0;
      tick(true);
    },
    refresh() {
      if (dialog.open) refresh();
    },
    tick,
  };
}
