import { songQuery, rankLyrics, searchLyrics, lyricsChart } from "./lyrics.mjs?v=3.1.0";
import { time } from "./core.mjs?v=3.1.0";
import {
  NOTES,
  chordLabel,
  transposeKey,
  navigateMarker,
} from "./chart-format.mjs?v=3.1.0";
import {
  SECTIONS,
  readChart,
  writeChart,
  editText,
  putChord,
} from "./chart-document.mjs?v=3.1.0";
const $ = (id) => document.getElementById(id);
const el = (tag, text, className) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (className) n.className = className;
  return n;
};
export async function setupAdvanced(ctx) {
  const markup = await fetch(new URL("./advanced.html?v=3.1.0", import.meta.url)).then(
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
  let documentId = null,
    source = null,
    sections = [],
    scoreStamp = "";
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
  function loadDocument() {
    const c = chart();
    if (!c) return;
    if (documentId !== current().id || source !== c.text) {
      documentId = current().id;
      source = c.text;
      sections = readChart(c.text);
    }
  }
  function save() {
    ctx.queueSave();
  }
  function saveDocument() {
    chart().text = writeChart(sections);
    source = chart().text;
    save();
    renderPreview();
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
    updateCurrentChord();
    play.textContent = ctx.engine.running ? "Pausar" : "Reproducir";
    position.textContent = time(ctx.engine.position());
  }
  function setStatus(message) {
    $("chart-progress").textContent = message;
  }
  function renderPreview() {
    const c = chart();
    if (!c) return;
    $("detected-key").textContent =
      current().analysis?.key || c.keySource === "manual"
        ? transposeKey(c.key, c.shift)
        : "—";
    const preview = $("chart-preview");
    preview.replaceChildren(
      el("h3", current().name),
      el(
        "p",
        `${current().analysis?.key || c.keySource === "manual" ? transposeKey(c.key, c.shift) : "Tonalidad sin medir"} · ${current().bpmManual || (current().analysis?.status === "ready" && current().analysis?.bpm) ? s().bpm + " BPM" : "Tempo sin medir"}`,
        "chart-meta",
      ),
    );
    if (!sections.some((x) => x.text))
      preview.append(
        el(
          "p",
          "Tu chart aparecerá aquí. Añade la letra y sus acordes.",
          "chart-empty",
        ),
      );
    sections.forEach((section) => {
      if (section.label) preview.append(el("h4", section.label));
      let offset = 0;
      for (const line of section.text.split("\n")) {
        const lineNode = el("div", undefined, "lyric-line");
        const boundaries = new Set([0, line.length]);
        section.anchors.forEach((a) => {
          if (a.at >= offset && a.at <= offset + line.length) {
            boundaries.add(a.at - offset);
            boundaries.add(Math.min(line.length, a.end - offset));
          }
        });
        section.bold.forEach((a) => {
          if (a.at >= offset && a.at <= offset + line.length) {
            boundaries.add(a.at - offset);
            boundaries.add(Math.min(line.length, a.end - offset));
          }
        });
        const points = [...boundaries].sort((a, b) => a - b);
        for (let i = 0; i < points.length; i++) {
          const at = offset + points[i],
            anchor = section.anchors.find((a) => a.at === at);
          if (i === points.length - 1 && !anchor) continue;
          const text = line.slice(points[i], points[i + 1] ?? points[i]),
            piece = el("span", undefined, "lyric-piece");
          piece.append(
            el(
              "span",
              anchor ? chordLabel(anchor.chord, c) : "\u00a0",
              "chart-chord",
            ),
          );
          const bold =
            section.anchors.some((a) => at >= a.at && at < a.end) ||
            section.bold.some((a) => at >= a.at && at < a.end);
          piece.append(el(bold ? "strong" : "span", text));
          lineNode.append(piece);
        }
        preview.append(lineNode);
        offset += line.length + 1;
      }
    });
  }
  function renderSections() {
    $("chart-sections").replaceChildren();
    sections.forEach((section, index) => {
      const block = el("article", undefined, "chart-section-card"),
        head = el("div", undefined, "section-card-heading");
      const type = el("select"),
        number = el("input");
      const parsed = section.label.match(/^(.*?)\s+(\d+)$/),
        name = parsed ? parsed[1] : section.label;
      for (const label of [
        ...new Set([...SECTIONS, ...(name ? [name] : [])]),
      ]) {
        const o = el("option", label);
        o.value = label;
        type.append(o);
      }
      type.value = name || "Verso";
      type.setAttribute("aria-label", `Sección ${index + 1}`);
      number.type = "number";
      number.min = "1";
      number.max = "99";
      number.value = parsed ? parsed[2] : "";
      number.placeholder = "N.º";
      number.setAttribute("aria-label", "Número de sección");
      const rename = () => {
        section.label =
          type.value +
          (number.value
            ? " " + Math.max(1, Math.min(99, Number(number.value)))
            : "");
        saveDocument();
      };
      type.onchange = rename;
      number.onchange = rename;
      head.append(type, number);
      for (const [label, delta] of [
        ["↑", -1],
        ["↓", 1],
      ]) {
        const b = el("button", label);
        b.title = delta < 0 ? "Subir sección" : "Bajar sección";
        b.setAttribute("aria-label", b.title);
        b.disabled = index + delta < 0 || index + delta >= sections.length;
        b.onclick = () => {
          [sections[index], sections[index + delta]] = [
            sections[index + delta],
            sections[index],
          ];
          saveDocument();
          renderSections();
        };
        head.append(b);
      }
      const remove = el("button", "Quitar");
      remove.onclick = () => {
        if (
          (section.text || section.anchors.length) &&
          !confirm("¿Quitar esta sección y su contenido?")
        )
          return;
        sections.splice(index, 1);
        if (!sections.length) sections = readChart("");
        saveDocument();
        renderSections();
      };
      head.append(remove);
      const input = el("textarea");
      input.rows = 5;
      input.maxLength = 100000;
      input.value = section.text;
      input.placeholder = "Escribe o pega aquí la letra de esta sección…";
      input.setAttribute(
        "aria-label",
        "Letra de " + (section.label || `sección ${index + 1}`),
      );
      input.oninput = () => {
        if (
          sections.reduce((sum, x) => sum + x.text.length, 0) -
            section.text.length +
            input.value.length >
          95000
        ) {
          input.value = section.text;
          setStatus("El chart admite hasta 95.000 caracteres de letra.");
          return;
        }
        editText(section, input.value);
        saveDocument();
        renderAnchors();
      };
      const tools = el("div", undefined, "section-chord-tools"),
        chord = el("input");
      chord.placeholder = "Cmaj7";
      chord.maxLength = 24;
      chord.value = "C";
      chord.setAttribute(
        "aria-label",
        "Acorde americano para " + (section.label || "sección"),
      );
      const selection = () => {
        const at = input.selectionStart;
        let end = input.selectionEnd;
        if (end === at && at < section.text.length) {
          const word =
            section.text.slice(at).match(/^\S+/)?.[0] || section.text[at];
          end = at + (window.StageCore?.firstSyllable(word) || word).length;
        }
        return { at, end };
      };
      const insert = el("button", "Poner acorde");
      insert.title =
        "Selecciona una sílaba en la letra y coloca el acorde encima";
      insert.onclick = safe(() => {
        const { at, end } = selection();
        putChord(section, at, end, chord.value.trim());
        saveDocument();
        renderAnchors();
        setStatus("Acorde colocado. La sílaba aparece en negrita en el chart.");
        input.focus();
        input.setSelectionRange(at, end);
      });
      const bold = el("button", "Negrita");
      bold.onclick = () => {
        const { at, end } = selection();
        if (at === end) return;
        const existing = section.bold.findIndex(
          (a) => a.at === at && a.end === end,
        );
        if (existing >= 0) section.bold.splice(existing, 1);
        else section.bold.push({ at, end });
        saveDocument();
        input.focus();
        input.setSelectionRange(at, end);
      };
      tools.append(chord, insert, bold);
      const anchors = el("div", undefined, "section-chord-list");
      function renderAnchors() {
        anchors.replaceChildren();
        for (const anchor of section.anchors) {
          const token = section.text.slice(anchor.at, anchor.end) || "final",
            b = el(
              "button",
              `${chordLabel(anchor.chord, chart())} · ${token} ×`,
            );
          b.title = "Quitar este acorde";
          b.setAttribute(
            "aria-label",
            `Quitar acorde ${anchor.chord} sobre ${token}`,
          );
          b.onclick = () => {
            section.anchors = section.anchors.filter((a) => a !== anchor);
            saveDocument();
            renderAnchors();
          };
          anchors.append(b);
        }
      }
      renderAnchors();
      block.append(head, input, tools, anchors);
      $("chart-sections").append(block);
    });
  }
  function renderChart() {
    const c = chart();
    if (!c) return;
    loadDocument();
    $("chart-key").value = c.key;
    $("chart-shift").value = c.shift;
    $("chart-notation").value = c.notation;
    renderSections();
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

  let lyricsTrackId = null,
    lyricsController = null,
    lyricsRequest = 0;
  function updateCurrentChord() {
    const active = current()?.analysis?.chords?.find(
      (c) => c.start <= ctx.engine.position() && c.end > ctx.engine.position(),
    );
    $("current-chord").textContent = active
      ? chordLabel(active.chord, { shift: s().pitch })
      : "—";
  }
  function renderHarmony() {
    const chords = current()?.analysis?.chords || [],
      root = $("detected-chords");
    root.replaceChildren();
    $("apply-detected-chords").disabled = !chords.length;
    $("chords-status").textContent = chords.length
      ? `${chords.length} cambios estimados. Toca un acorde para escuchar ese pasaje. La posición sobre sílabas se aproxima y es editable.`
      : "Sin acordes concluyentes todavía. Pulsa Analizar audio o revisa si la pista tiene armonía.";
    for (const event of chords) {
      const b = el(
        "button",
        `${time(event.start)} · ${chordLabel(event.chord, chart() || {})}`,
      );
      b.onclick = safe(() => seek(event.start));
      b.title = `Hasta ${time(event.end)} · estimación ${Math.round((event.confidence || 0) * 100)}%`;
      root.append(b);
    }
  }
  function applyHarmony(automatic = false) {
    const c = chart();
    if (!c) return;
    const chords = current().analysis?.chords || [];
    if (!chords.length) return;
    if (automatic && c.text && c.text !== c.autoGeneratedText) return;
    if (
      !automatic &&
      c.text &&
      c.text !== c.autoGeneratedText &&
      !confirm(
        "¿Reubicar los acordes sobre esta letra? Revisa después las posiciones estimadas.",
      )
    )
      return;
    const record = c.lyricsRecord || {
      plainLyrics: readChart(c.text)
        .map((s) => s.text)
        .join("\n"),
    };
    if (!record.plainLyrics && !record.syncedLyrics) return;
    const generated = lyricsChart(
      record,
      chords,
      current().duration,
      (w) => window.StageCore?.firstSyllable(w) || w,
    );
    c.text = generated.text;
    c.autoGeneratedText = c.text;
    source = null;
    save();
    setStatus(
      generated.synchronized
        ? "Letra completa importada. Los tiempos de línea sirven de referencia; acordes y sílabas son aproximados y editables."
        : "Acordes colocados con tiempos aproximados; esta letra no tiene sincronización. Revisa todas las posiciones.",
    );
    if ($("chart-dialog").open) renderChart();
  }
  function importLyrics(record, automatic = false) {
    const c = chart();
    if (!c) return;
    if (
      c.text.trim() &&
      !automatic &&
      !confirm("¿Reemplazar la letra y acordes actuales por esta coincidencia?")
    )
      return;
    if (automatic && c.text.trim()) return;
    c.lyricsRecord = {
      id: record.id,
      trackName: record.trackName,
      artistName: record.artistName,
      duration: record.duration,
      plainLyrics: record.plainLyrics || "",
      syncedLyrics: record.syncedLyrics || "",
    };
    const generated = lyricsChart(
      c.lyricsRecord,
      current().analysis?.chords || [],
      current().duration,
      (w) => window.StageCore?.firstSyllable(w) || w,
    );
    c.text = generated.text;
    c.autoGeneratedText = c.text;
    source = null;
    const a = $("lyrics-source");
    a.href = `https://lrclib.net/api/get/${record.id}`;
    a.textContent = `Fuente: ${record.trackName} · ${record.artistName} · LRCLIB`;
    a.hidden = false;
    $("lyrics-search-status").textContent =
      `Letra importada: ${record.trackName} · ${record.artistName}. Comprueba que sea la versión de tu grabación.`;
    setStatus(
      generated.anchored
        ? "Letra y acordes estimados listos. Revisa las sílabas y corrige cualquier cambio."
        : "Letra importada. Los acordes se añadirán cuando termine el análisis local.",
    );
    save();
    renderChart();
    renderHarmony();
  }
  async function findLyrics(automatic = false) {
    if (!current()) return;
    const query = $("lyrics-query").value.trim();
    if (query.length < 3) {
      $("lyrics-search-status").textContent =
        "Escribe al menos tres caracteres de canción y artista.";
      return;
    }
    lyricsController?.abort();
    const controller = new AbortController();
    lyricsController = controller;
    const request = ++lyricsRequest,
      trackId = current().id;
    const timer = setTimeout(() => controller.abort(), 15000);
    $("lyrics-search").disabled = true;
    $("lyrics-search-status").textContent = "Buscando coincidencias online…";
    $("lyrics-results").replaceChildren();
    try {
      const ranked = rankLyrics(
        await searchLyrics(query, { signal: controller.signal }),
        query,
        current().duration,
      );
      if (request !== lyricsRequest || current()?.id !== trackId) return;
      const results = ranked.filter((x) => x.score > 0.25).slice(0, 8);
      if (!results.length) {
        $("lyrics-search-status").textContent =
          "No se encontró una coincidencia. Ajusta el nombre/artista o importa la letra desde un archivo.";
        return;
      }
      for (const record of results) {
        const b = el(
          "button",
          `${record.trackName} · ${record.artistName} · ${time(record.duration)} · Importar`,
        );
        b.onclick = () => importLyrics(record);
        $("lyrics-results").append(b);
      }
      if (results[0].auto && !chart().text.trim())
        importLyrics(results[0], true);
      else
        $("lyrics-search-status").textContent =
          "Selecciona la versión que corresponde a tu audio; no se reemplazó tu chart.";
    } catch (error) {
      if (request === lyricsRequest && current()?.id === trackId)
        $("lyrics-search-status").textContent =
          error.name === "AbortError"
            ? "La búsqueda tardó demasiado. Reintenta o importa un archivo de letra."
            : error.message;
    } finally {
      clearTimeout(timer);
      if (request === lyricsRequest) $("lyrics-search").disabled = false;
    }
  }
  $("lyrics-search").onclick = () => findLyrics(false);
  $("lyrics-query").onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      findLyrics(false);
    }
  };
  $("apply-detected-chords").onclick = () => applyHarmony(false);
  window.addEventListener("pagehide", () => lyricsController?.abort());
  function refresh() {
    const c = chart();
    const a = current()?.analysis,
      known = current()?.bpmManual || (a?.status === "ready" && a?.bpm);
    $("detected-bpm").textContent = known
      ? `${s().bpm} BPM${current()?.bpmManual ? " · manual" : " · estimado"}`
      : a?.status === "running"
        ? "Analizando…"
        : "Sin medir";
    $("detected-key").textContent =
      c && (a?.key || c.keySource === "manual")
        ? transposeKey(c.key, c.shift)
        : "—";
    $("chart-open").disabled = !current();
    if ($("chart-dialog").open) renderChart();
    updateCurrentChord();
    if (current() && lyricsTrackId !== current().id) {
      lyricsController?.abort();
      lyricsRequest++;
      lyricsTrackId = current().id;
      $("lyrics-query").value = songQuery(current().name);
      $("lyrics-results").replaceChildren();
      $("lyrics-source").hidden = !c.lyricsRecord;
      if (c.lyricsRecord) {
        $("lyrics-source").href =
          `https://lrclib.net/api/get/${c.lyricsRecord.id}`;
        $("lyrics-source").textContent =
          `Fuente: ${c.lyricsRecord.trackName} · ${c.lyricsRecord.artistName} · LRCLIB`;
      }
      renderHarmony();
      if (!c.text.trim()) queueMicrotask(() => findLyrics(true));
    }
  }
  const libraryImport = el("button", "Importar desde enlace", "library-link");
  libraryImport.onclick = () => $("link-dialog").showModal();
  $("files").closest("label").after(libraryImport);
  const markerNav = el("div", undefined, "marker-navigation");
  for (const [label, direction] of [
    ["Marca anterior", -1],
    ["Marca siguiente", 1],
  ]) {
    const b = el("button", label);
    b.dataset.loaded = "";
    b.disabled = !current();
    b.onclick = safe(async () => {
      const mark = navigateMarker(s().marks, ctx.engine.position(), direction);
      if (mark) {
        await seek(mark.at);
        ctx.status(`Marca: ${mark.name}`);
      } else ctx.status("Añade marcas para navegar entre pasajes.");
    });
    markerNav.append(b);
  }
  const chordNow = el("strong", "—");
  chordNow.id = "current-chord";
  chordNow.setAttribute("aria-label", "Acorde actual guardado");
  markerNav.append(chordNow);
  $("marks").before(markerNav);

  for (const note of NOTES)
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
  for (const label of SECTIONS) {
    const o = el("option", label);
    o.value = label;
    $("section-type").append(o);
  }
  $("section-type").value = "Verso";
  $("chart-open").onclick = () => {
    if (!current()) return;
    renderChart();
    $("chart-dialog").showModal();
  };
  document
    .querySelectorAll(".studio-dialog [data-close],#link-dialog [data-close]")
    .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $("chart-section").onclick = () => {
    if (sections.length >= 200) {
      setStatus("Máximo 200 secciones por chart.");
      return;
    }
    sections.push({
      label:
        $("section-type").value +
        " " +
        Math.max(1, Math.min(99, Number($("section-number").value) || 1)),
      text: "",
      anchors: [],
      bold: [],
    });
    saveDocument();
    renderSections();
    $("chart-sections").lastElementChild.querySelector("textarea").focus();
  };
  $("chart-key").onchange = () => {
    chart().key = $("chart-key").value;
    chart().keySource = "manual";
    save();
    renderChart();
  };
  $("chart-notation").onchange = () => {
    chart().notation = $("chart-notation").value;
    save();
    renderChart();
  };
  $("chart-shift").onchange = safe(async () => {
    chart().shift = Number($("chart-shift").value);
    if ($("chart-audio-link").checked) await ctx.change("pitch", chart().shift);
    save();
    renderChart();
  });
  $("chart-audio-link").onchange = safe(async () => {
    if ($("chart-audio-link").checked) await ctx.change("pitch", chart().shift);
  });
  $("chart-view").onclick = () => {
    const on = $("chart-dialog").classList.toggle("chart-reading");
    $("chart-view").setAttribute("aria-pressed", on);
    $("chart-view").textContent = on ? "Editar chart" : "Solo lectura";
  };
  $("chart-file").onchange = safe(async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 512000) throw Error("Máximo 500 KB por letra o ChordPro.");
    const text = await file.text();
    if (text.length > 95000) throw Error("El chart supera 95.000 caracteres.");
    if (
      chart().text &&
      !confirm("¿Reemplazar el chart actual por este archivo?")
    )
      return;
    chart().text = text;
    source = null;
    save();
    renderChart();
    setStatus(
      "Archivo importado. Revisa las secciones y los acordes antes de usarlo.",
    );
  });
  $("chart-download").onclick = () => {
    const c = chart();
    const header = `{title: ${current().name.replace(/[{}\r\n]/g, "")}}\n{key: ${transposeKey(c.key, c.shift)}}\n`;
    ctx.download(
      new Blob(
        [
          header +
            c.text.replace(
              /\[([^\]]+)\]/g,
              (_, chord) =>
                "[" + chordLabel(chord, { ...c, notation: "american" }) + "]",
            ),
        ],
        { type: "text/plain;charset=utf-8" },
      ),
      `${current().name}.cho`,
    );
  };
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
    draw,
    analysisReady() {
      renderHarmony();
      applyHarmony(true);
    },
    seek,
    syncControls: () => {},
    syncMetro: () => {},
  };
}
