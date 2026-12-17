import { setupLyricsPilot } from "./lyrics-pilot.mjs";
import { setupChordAlignment } from "./chord-alignment.mjs";
import { setupInlineHarmony } from "./inline-harmony.mjs";
import { setupHarmonyReview } from "./harmony-review.mjs";
import { DISCLAIMER, activeChordIndex } from "./lv-chord-adapter.mjs";
import { normalizeDocument } from "./rich-document.mjs";
import { RichChart } from "./rich-chart.mjs";
import { time } from "./core.mjs";
import {
  KEY_ROOTS,
  chordLabel,
  transposeKey,
  navigateMarker,
} from "./chart-format.mjs";
const $ = (id) => document.getElementById(id);
const el = (tag, text, className) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (className) n.className = className;
  return n;
};
export async function setupAdvanced(ctx) {
  const markup = await fetch(new URL("./advanced.html", import.meta.url)).then(
    (r) => {
      if (!r.ok) throw Error("No se pudo abrir Chart Studio.");
      return r.text();
    },
  );
  const template = document.createElement("template");
  template.innerHTML = markup;
  $("title")
    .closest(".song-heading")
    .after(template.content.querySelector(".studio-toolbar"));
  document.body.append(template.content);
  const safe =
    (fn) =>
    async (...args) => {
      try {
        return await fn(...args);
      } catch (error) {
        const target = $("link-dialog").open
          ? $("url-status")
          : $("chart-progress");
        target.textContent =
          error.message || "No se pudo completar la operación.";
        ctx.status(target.textContent, true);
      }
    };
  const current = () => ctx.current,
    s = () => ctx.s;
  let scoreStamp = "";
  function chart() {
    if (!current()) return null;
    if (
      current().chart?.text &&
      !current().chart.keySource &&
      !current().chart.lyricsRecord
    )
      current().chart.keySource = "manual";
    return (current().chart ||= {
      text: "",
      key: current().analysis?.key || "C",
      shift: 0,
      notation: "american",
      scores: [],
      keySource: current().analysis?.key ? "analysis" : "provisional",
    });
  }
  function save() {
    ctx.queueSave();
  }
  async function seek(at) {
    if (s().loop && (at < s().a || at >= s().b))
      await ctx.change("loop", false);
    await ctx.engine.seek(at);
  }
  const transport = el("div", undefined, "dialog-transport"),
    play = el("button", "Reproducir"),
    position = el("output", "0:00.0");
  play.className = "dialog-play";
  play.onclick = safe(() => ctx.togglePlay());
  for (const [label, delta] of [
    ["−5 s", -5],
    ["+5 s", 5],
  ]) {
    const b = el("button", label);
    b.onclick = safe(() => seek(ctx.engine.position() + delta));
    transport.append(b);
  }
  transport.append(play, position);
  $("chart-heading").after(transport);
  function draw() {
    harmonyReview.tick();
    inlineHarmony.tick();
    updateCurrentChord();
    play.textContent = ctx.engine.running ? "Pausar" : "Reproducir";
    position.textContent = time(ctx.engine.position());
  }
  function setStatus(message) {
    $("chart-progress").textContent = message;
  }
  const editor = new RichChart(
    $("chart-preview"),
    () => chart(),
    () => {
      save();
    },
    setStatus,
    ctx.flushChart,
  );
  const lyricsPilot = setupLyricsPilot(
    {
      current,
      buffer: () => ctx.engine.buffer,
      trial: ctx.trial,
      editor,
      save,
      seek,
    },
    $("chart-dialog"),
  );
  function renderPreview() {
    editor.load(current()?.id);
  }
  function renderChart() {
    const c = chart();
    if (!c) return;
    $("chart-key").value = c.key;
    $("chart-shift").value = c.shift;
    $("chart-notation").value = c.notation;
    renderPreview();
    const stamp = JSON.stringify([current().id, c.shift, c.key, c.scores]);
    if (stamp !== scoreStamp) {
      scoreStamp = stamp;
      renderScores();
    }
  }
  let scoreGeneration = 0,
    displays = [];
  async function renderScores() {
    const ticket = ++scoreGeneration;
    for (const d of displays)
      try {
        d.clear();
      } catch {}
    displays = [];
    $("scores").replaceChildren();
    const c = chart();
    if (!c) return;
    for (const score of c.scores || []) {
      const block = el("div", undefined, "score-block"),
        bar = el("div", undefined, "score-controls");
      bar.append(el("strong", score.title || "Partitura"));
      for (const [field, label] of [
        ["fromMeasure", "Desde"],
        ["toMeasure", "Hasta"],
      ]) {
        const l = el("label", label),
          input = document.createElement("input");
        input.type = "number";
        input.min = 1;
        input.max = score.measureCount;
        input.value = score[field];
        input.onchange = () => {
          score[field] = Math.max(
            1,
            Math.min(score.measureCount, Math.round(Number(input.value) || 1)),
          );
          if (score.toMeasure < score.fromMeasure)
            score.toMeasure = score.fromMeasure;
          save();
          renderScores();
        };
        l.append(input);
        bar.append(l);
      }
      const remove = el("button", "Quitar fragmento");
      remove.onclick = () => {
        c.scores = c.scores.filter((x) => x !== score);
        save();
        renderScores();
      };
      bar.append(remove);
      const surface = el("div", undefined, "score-surface");
      block.append(bar, surface);
      $("scores").append(block);
      try {
        const xml = window.ScoreModel.blockXML(
          score,
          c.shift,
          c.key,
          transposeKey(c.key, c.shift),
        );
        const display = new window.opensheetmusicdisplay.OpenSheetMusicDisplay(
          surface,
          {
            backend: "svg",
            autoResize: false,
            drawTitle: false,
            drawComposer: false,
            drawCredits: false,
            drawPartNames: false,
            drawingParameters: "compacttight",
          },
        );
        display.setLogLevel("error");
        display.Zoom = 0.8;
        await display.load(xml);
        if (ticket !== scoreGeneration) return;
        display.render();
        displays.push(display);
      } catch (e) {
        surface.textContent = "No se pudo mostrar el fragmento: " + e.message;
      }
    }
  }

  let harmonyTrackId = null;
  function updateCurrentChord() {
    const chords = current()?.analysis?.chords || [];
    const active = chords[activeChordIndex(chords, ctx.engine.position())];
    $("current-chord").textContent = active
      ? chordLabel(active.chord, { shift: s().pitch, key: chart()?.key || current()?.analysis?.key || "C" })
      : "—";
  }
  const inlineHarmony = setupInlineHarmony({
    current,
    trial: ctx.trial,
    position: () => ctx.engine.position(),
    duration: () => ctx.engine.buffer?.duration || current()?.duration || 0,
    label: (c) => chordLabel(c, { shift: s().pitch, key: chart()?.key || current()?.analysis?.key || "C" }),
    save,
    changed: updateCurrentChord,
  });
  const chordAlignment = setupChordAlignment(
    {
      current,
      buffer: () => ctx.engine.buffer,
      duration: () => ctx.engine.buffer?.duration || 0,
      trial: ctx.trial,
      save,
      changed: updateCurrentChord,
    },
    document.querySelector("#dropzone"),
  );
  const harmonyReview = setupHarmonyReview({
    current,
    duration: () => ctx.engine.buffer?.duration,
    buffer: () => ctx.engine.buffer,
    position: () => ctx.engine.position(),
    running: () => ctx.engine.running,
    seek,
    togglePlay: () => ctx.togglePlay(),
    label: (chord) => chordLabel(chord, { shift: s().pitch, key: chart()?.key || current()?.analysis?.key || "C" }),
    save,
    changed: updateCurrentChord,
    trial: ctx.trial,
  });
  const openHarmony = () => harmonyReview.open();
  $("harmony-open").onclick = openHarmony;
  function renderHarmony() {
    const chords = current()?.analysis?.chords || [],
      root = $("detected-chords");
    root.replaceChildren();
    $("chords-status").textContent = DISCLAIMER;
    $("harmony-open").textContent = "Revisar acordes";
    const identified = chords.filter(
      (c) => c.chord && c.chord !== "N" && c.chord !== "N.C.",
    ).length;
    const button = el(
      "button",
      identified
        ? `Revisar ${identified} cambios de acorde`
        : "Abrir revisión de acordes",
    );
    button.onclick = openHarmony;
    root.append(button);
    harmonyReview.refresh();
  }
  function refresh() {
    const c = chart();
    const a = current()?.analysis,
      known = current()?.bpmManual || (a?.status === "ready" && a?.bpm);
    $("detected-bpm").textContent = known
      ? `${s().bpm} BPM${current()?.bpmManual ? " · manual" : " · estimado"}`
      : a?.status === "running"
        ? "Analizando…"
        : a?.status === "ready"
          ? "No concluyente"
          : "Sin medir";
    $("detected-key").textContent =
      c && (a?.key || c.keySource === "manual")
        ? transposeKey(c.key, c.shift)
        : a?.status === "running"
          ? "Analizando…"
          : a?.status === "ready"
            ? "No concluyente"
            : "Sin medir";

    lyricsPilot.refresh();
    $("chart-open").disabled = !current();
    if ($("chart-dialog").open) renderChart();
    updateCurrentChord();
    if (current() && harmonyTrackId !== current().id) {
      harmonyTrackId = current().id;
      renderHarmony();
    }
  }
  const libraryImport = el("button", "Importar desde enlace", "library-link");
  libraryImport.onclick = () => $("link-dialog").showModal();
  $("files").closest("label").after(libraryImport);
  const markerNav = el("div", undefined, "marker-navigation");
  for (const [label, direction] of [
    ["Marcador anterior", -1],
    ["Marcador siguiente", 1],
  ]) {
    const b = el("button", label);
    b.dataset.loaded = "";
    b.disabled = !current();
    b.onclick = safe(async () => {
      const mark = navigateMarker(s().marks, ctx.engine.position(), direction);
      if (mark) {
        await seek(mark.at);
        ctx.status(`Marcador: ${mark.name}`);
      } else ctx.status("Añade marcadores para navegar entre pasajes.");
    });
    markerNav.append(b);
  }
  const chordNow = el("strong", "—");
  chordNow.id = "current-chord";
  chordNow.setAttribute("aria-label", "Acorde actual guardado");
  markerNav.append(chordNow);
  $("marks").before(markerNav);

  for (const note of KEY_ROOTS)
    for (const suffix of ["", "m"]) {
      const o = el("option", note + suffix);
      o.value = note + suffix;
      $("chart-key").append(o);
    }
  for (let i = 12; i >= -12; i--) {
    const o = el("option", `${i > 0 ? "+" : ""}${i} semitonos`);
    o.value = i;
    $("chart-shift").append(o);
  }
  $("chart-open").onclick = () => {
    if (!current()) return;
    renderChart();
    $("chart-dialog").show();
  };
  document
    .querySelectorAll(".studio-dialog [data-close],#link-dialog [data-close]")
    .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $("chart-key").onchange = () => {
    chart().key = $("chart-key").value;
    chart().keySource = "manual";
    save();
    refresh();
  };
  $("chart-notation").onchange = () => {
    chart().notation = $("chart-notation").value;
    save();
    refresh();
  };
  $("chart-shift").onchange = safe(async () => {
    chart().shift = Number($("chart-shift").value);
    if ($("chart-audio-link").checked) await ctx.change("pitch", chart().shift);
    save();
    refresh();
  });
  $("chart-audio-link").onchange = safe(async () => {
    if ($("chart-audio-link").checked) await ctx.change("pitch", chart().shift);
  });
  $("chart-view").onclick = () => {
    const on = $("chart-dialog").classList.toggle("chart-reading");
    $("chart-view").setAttribute("aria-pressed", on);
    $("chart-view").textContent = on ? "Editar chart" : "Solo lectura";
    editor.readonly(on);
    $("chart-dialog").dispatchEvent(new CustomEvent("wls-chart-readonly"));
  };
  $("chart-file").onchange = safe(async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 512000) throw Error("Máximo 500 KB por letra.");
    const text = await file.text();
    if (text.length > 95000) throw Error("El chart supera 95.000 caracteres.");
    if (
      chart().text &&
      !confirm("¿Reemplazar el chart actual por este archivo?")
    )
      return;
    chart().text = text;
    chart().document = normalizeDocument([
      text.split("\n").map((text) => ({ runs: [{ text }] })),
    ]);
    save();
    renderChart();
    setStatus(
      "Archivo importado. Revisa las secciones y los acordes antes de usarlo.",
    );
  });
  $("chart-download").onclick = () =>
    ctx.download(
      new Blob([editor.text()], { type: "text/plain;charset=utf-8" }),
      `${current().name}.txt`,
    );
  $("chart-word").onclick = safe(() =>
    ctx.download(editor.docx(), `${current().name}.docx`),
  );
  $("chart-print").onclick = () => window.print();
  $("score-file").onchange = safe(async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) throw Error("Máximo 8 MB por MusicXML.");
    const imported = await window.ScoreModel.importFile(file);
    const c = chart();
    if (c.scores.length >= 20) throw Error("Máximo 20 fragmentos por chart.");
    c.scores.push({
      ...imported,
      title: imported.title || file.name,
      fromMeasure: 1,
      toMeasure: Math.min(4, imported.measureCount),
    });
    save();
    renderScores();
  });
  $("import-url").onclick = safe(async () => {
    const url = new URL($("audio-url").value.trim());
    if (url.protocol !== "https:" || url.username || url.password)
      throw Error("Usa un enlace HTTPS sin credenciales.");
    const host = url.hostname.toLowerCase();
    if (/(^|\.)(youtube\.com|youtu\.be|spotify\.com)$/.test(host)) {
      $("reference-link").href = url.href;
      $("reference-link").hidden = false;
      $("url-status").textContent =
        "Referencia disponible. Estos servicios no proporcionan un archivo de audio descargable mediante esta integración. Importa tu copia autorizada desde el dispositivo.";
      return;
    }
    $("url-status").textContent = "Descargando archivo…";
    const r = await fetch(url.href, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    if (!r.ok) throw Error("No se pudo descargar el enlace.");
    if (Number(r.headers.get("content-length")) > 80 * 1024 * 1024)
      throw Error("El archivo supera 80 MB.");
    const reader = r.body.getReader(),
      chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 80 * 1024 * 1024) {
        await reader.cancel();
        throw Error("El archivo supera 80 MB.");
      }
      chunks.push(value);
    }
    const name = decodeURIComponent(
      url.pathname.split("/").pop() || "audio-importado",
    );
    await ctx.importFiles([
      new File(chunks, name, {
        type: r.headers.get("content-type") || "audio/wav",
      }),
    ]);
    $("url-status").textContent =
      "Descarga finalizada. Comprueba el resultado de la importación en la biblioteca.";
  });
  return {
    refresh,
    draw: () => {
      draw();
      chordAlignment.update();
    },
    analysisReady() {
      renderHarmony();
    },
    seek,
    syncControls: () => {},
    syncMetro: () => {},
  };
}
