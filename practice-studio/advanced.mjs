import { time, wav } from "./core.mjs";
import { Waveform } from "./waveform.mjs";
import { AlignedClick, clickBuffer } from "./click.mjs";
import {
  NOTES,
  chordLabel,
  transposeKey,
  navigateMarker,
  anchorLyrics,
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
      if (!r.ok) throw Error("No se pudo cargar Audio Lab.");
      return r.text();
    },
  );
  const template = document.createElement("template");
  template.innerHTML = markup;
  const toolbar = template.content.querySelector(".studio-toolbar");
  $("title").closest(".song-heading").after(toolbar);
  document.body.append(template.content);
  for (const id of ["stems-dialog", "chords-dialog", "chart-dialog"]) {
    const bar = el("div", undefined, "dialog-transport"),
      play = el("button", "Reproducir"),
      back = el("button", "−5 s"),
      forward = el("button", "+5 s"),
      position = el("output", "0:00.0");
    play.className = "dialog-play";
    play.onclick = ctx.protect(() => ctx.togglePlay());
    back.onclick = ctx.protect(() => seek(ctx.engine.position() - 5));
    forward.onclick = ctx.protect(() => seek(ctx.engine.position() + 5));
    bar.append(back, play, forward, position);
    $(id).querySelector("h2").after(bar);
  }
  const aligned = new AlignedClick(),
    wave = new Waveform($("wave"));
  let originalBuffer = null,
    trackId = null,
    bufferRef = null,
    busy = false,
    stemBuffers = new Map(),
    mixLevels = {},
    solo = null;
  let connection = null;
  try {
    const raw = JSON.parse(sessionStorage.getItem("studio-engine") || "null");
    if (raw) connection = validateConnection(raw);
  } catch {}
  function validateConnection(raw) {
    const url = new URL(raw.url);
    if (
      !["127.0.0.1", "localhost"].includes(url.hostname) ||
      url.protocol !== "http:" ||
      url.port !== "8769" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !/^[-_a-zA-Z0-9]{32,128}$/.test(raw.token || "")
    )
      throw Error("Archivo de conexión local inválido.");
    return { url: url.origin, token: raw.token };
  }
  async function api(path, options = {}) {
    if (!connection)
      throw Error(
        "Conecta el motor local en Stems → Motor local y privacidad.",
      );
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let r;
    try {
      r = await fetch(connection.url + path, {
        ...options,
        signal: controller.signal,
        headers: {
          Authorization: "Bearer " + connection.token,
          ...options.headers,
        },
      });
    } catch (error) {
      throw Error(
        error.name === "AbortError"
          ? "El motor local no respondió en 15 segundos. Abre la versión local o comprueba que esté encendido."
          : "No se pudo acceder al motor local desde este navegador. Usa la versión local conectada.",
      );
    } finally {
      clearTimeout(timeout);
    }

    if (!r.ok) {
      let msg;
      try {
        msg = (await r.json()).detail;
      } catch {}
      throw Error(msg || `El motor respondió ${r.status}.`);
    }
    return r;
  }
  async function check() {
    $("engine-state").textContent = "Comprobando conexión local…";
    try {
      const r = await api("/api/health").then((r) => r.json());
      $("engine-state").textContent =
        `Conectado · ${r.separator} · Whisper · procesamiento local`;
      $("stem-progress").textContent = "Motor listo para procesar.";
      return r;
    } catch (error) {
      $("engine-state").textContent = error.message;
      throw error;
    }
  }

  if (location.hostname === "127.0.0.1" || location.hostname === "localhost") {
    const params = new URLSearchParams(location.hash.slice(1)),
      raw = params.get("engine");
    if (raw) {
      try {
        connection = validateConnection(JSON.parse(raw));
        sessionStorage.setItem("studio-engine", JSON.stringify(connection));
      } finally {
        history.replaceState(null, "", location.pathname + location.search);
      }
    }
  }
  const safe = (fn) => ctx.protect(fn);
  const current = () => ctx.current,
    s = () => ctx.s;
  function chart() {
    if (!current()) return null;
    if (!current().chart)
      current().chart = {
        text: "",
        key: current().analysis?.key || "C",
        shift: 0,
        notation: "american",
        scores: [],
      };
    return current().chart;
  }
  function save() {
    ctx.queueSave();
  }
  async function seek(at) {
    if (s().loop && (at < s().a || at >= s().b))
      await ctx.change("loop", false);
    await ctx.engine.seek(at);
  }
  function stateBusy(value) {
    busy = value;
    for (const id of ["separate", "analyze-song", "transcribe"])
      $(id).disabled = value || !current();
  }
  async function process(action) {
    if (!current() || busy) return;
    const target = current();
    stateBusy(true);
    try {
      await check();
      const form = new FormData();
      form.append(
        "audio",
        action === "transcribe"
          ? target.stems?.find((x) => x.name === "vocals")?.blob || target.blob
          : target.blob,
        target.name,
      );
      form.append("action", action);
      form.append("profile", $("stem-quality").value);
      const response = await api("/api/jobs", {
        method: "POST",
        body: form,
      }).then((r) => r.json());
      target.engineJob = response.id;
      save();
      for (;;) {
        const job = await api("/api/jobs/" + response.id).then((r) => r.json());
        $("stem-progress").textContent = job.stage;
        $("chart-progress").textContent = job.stage;
        ctx.status(job.stage);
        if (job.status === "failed")
          throw Error(job.error || "El procesamiento falló.");
        if (job.status === "complete") {
          if (action !== "transcribe" || !target.analysis)
            target.analysis = job.result.analysis;
          target.engineJob = response.id;
          if (job.result.lyrics) {
            target.lyrics = job.result.lyrics;
            if (target.id === current()?.id) {
              const c = chart();
              if (
                c.text &&
                !confirm(
                  "La transcripción está lista. ¿Reemplazar el texto actual del chart?",
                )
              ) {
              } else c.text = autoText(target);
            }
          }
          if (job.result.stems) {
            const stems = [];
            for (const stem of job.result.stems) {
              const blob = await api(
                `/api/jobs/${response.id}/files/${stem.file}`,
              ).then((r) => r.blob());
              stems.push({ ...stem, blob });
            }
            target.stems = stems;
          }
          await ctx.persist(target);
          if (target.id === current()?.id) {
            if (target.analysis.bpm > 0)
              await ctx.change("bpm", target.analysis.bpm);
            if (target.stems) await loadStemBuffers();
            renderChords();
            renderChart();
            refresh();
            save();
          }
          $("stem-progress").textContent =
            "Procesamiento completado. Descarga tus stems o ajusta la mezcla.";
          $("chart-progress").textContent = target.lyrics
            ? "Transcripción lista. Revisa palabras, tiempos y sílabas sugeridos antes de usar el chart."
            : "Análisis listo; acordes y tonalidad son estimaciones editables.";
          ctx.status("Análisis completado y guardado en la pista.");
          break;
        }
        await new Promise((r) => setTimeout(r, 1800));
      }
    } finally {
      stateBusy(false);
    }
  }
  function syllables(text) {
    let rest = text,
      result = [];
    while (rest) {
      const part = window.StageCore.firstSyllable(rest);
      if (!part || part.length >= rest.length) {
        result.push(rest);
        break;
      }
      result.push(part);
      rest = rest.slice(part.length);
    }
    return result.length ? result : [text];
  }
  function autoText(track) {
    const words = track.lyrics?.words || [],
      chords = track.analysis?.chords || [];
    if (words.length) return anchorLyrics(words, chords, syllables);
    return chords
      .filter((c) => c.chord !== "N")
      .map((c) => `[${c.chord}] `)
      .join("");
  }
  async function loadStemBuffers() {
    const target = current(),
      nextBuffers = new Map(),
      nextLevels = {};
    if (!target?.stems?.length) {
      stemBuffers.clear();
      renderStems();
      return;
    }
    await ctx.engine.init();
    for (const stem of target.stems) {
      nextBuffers.set(
        stem.name,
        await ctx.engine.ctx.decodeAudioData(await stem.blob.arrayBuffer()),
      );
      nextLevels[stem.name] = 1;
    }
    if (target.id !== current()?.id) return;
    stemBuffers = nextBuffers;
    mixLevels = nextLevels;
    solo = null;
    renderStems();
  }

  async function replaceBuffer(buffer) {
    const running = ctx.engine.running,
      position = ctx.engine.position();
    ctx.engine.pause();
    ctx.engine.buffer = buffer;
    ctx.engine.offset = Math.min(position, buffer.duration - 0.01);
    if (running) await ctx.engine.play(s());
    bufferRef = null;
    refresh();
    ctx.syncMetro();
  }
  async function applyMix() {
    if (!stemBuffers.size) return;
    const buffers = [...stemBuffers],
      first = buffers[0][1],
      mix = ctx.engine.ctx.createBuffer(2, first.length, first.sampleRate);
    for (const [name, buffer] of buffers) {
      const level = solo && solo !== name ? 0 : (mixLevels[name] ?? 1);
      for (let c = 0; c < 2; c++) {
        const target = mix.getChannelData(c),
          input = buffer.getChannelData(
            Math.min(c, buffer.numberOfChannels - 1),
          );
        for (let i = 0; i < Math.min(target.length, input.length); i++)
          target[i] += input[i] * level;
      }
    }
    await replaceBuffer(mix);
    ctx.status(
      "Mezcla de stems activa. Los ajustes de tempo y afinación siguen aplicándose.",
    );
  }
  function renderStems() {
    $("stem-list").replaceChildren();
    const labels = {
      vocals: "Voz",
      drums: "Batería",
      bass: "Bajo",
      other: "Acompañamiento",
    };
    for (const stem of current()?.stems || []) {
      const row = el("div", undefined, "stem-row"),
        name = el("strong", labels[stem.name] || stem.name),
        details = el("small", stem.format || "WAV sin pérdida");
      const slider = document.createElement("input");
      slider.type = "range";
      slider.min = 0;
      slider.max = 150;
      slider.value = (mixLevels[stem.name] ?? 1) * 100;
      slider.setAttribute("aria-label", "Volumen de " + name.textContent);
      slider.onchange = safe(async () => {
        mixLevels[stem.name] = Number(slider.value) / 100;
        await applyMix();
      });
      const soloButton = el("button", "Solo");
      soloButton.setAttribute("aria-pressed", solo === stem.name);
      soloButton.onclick = safe(async () => {
        solo = solo === stem.name ? null : stem.name;
        renderStems();
        await applyMix();
      });
      const mute = el(
        "button",
        (mixLevels[stem.name] ?? 1) === 0 ? "Activar" : "Silenciar",
      );
      mute.onclick = safe(async () => {
        mixLevels[stem.name] = (mixLevels[stem.name] ?? 1) === 0 ? 1 : 0;
        renderStems();
        await applyMix();
      });
      const down = el("button", "WAV");
      down.onclick = () =>
        ctx.download(stem.blob, `${current().name}-${stem.name}.wav`);
      row.append(name, details, slider, soloButton, mute, down);
      $("stem-list").append(row);
    }
    const has = !!current()?.stems?.length;
    $("stems-download").disabled = !has;
    $("restore-original").disabled = !has;
    $("stems-delete").disabled = !current()?.engineJob;
  }
  function renderChords() {
    $("chord-timeline").replaceChildren();
    const c = chart();
    for (const item of current()?.analysis?.chords || []) {
      const row = el("div", undefined, "chord-event"),
        jump = el(
          "button",
          `${time(item.start)} · ${chordLabel(item.chord, c)}`,
        );
      jump.onclick = safe(() => seek(item.start));
      const input = document.createElement("input");
      input.value = item.chord;
      input.maxLength = 24;
      input.setAttribute("aria-label", `Corregir acorde a ${time(item.start)}`);
      input.onchange = () => {
        if (!/^(?:N|[A-G][#b]?[A-Za-z0-9#b+()°ø/−-]*)$/.test(input.value)) {
          input.value = item.chord;
          return;
        }
        item.chord = input.value;
        save();
        renderChords();
      };
      row.append(
        jump,
        input,
        el("small", `Confianza ${Math.round((item.confidence || 0) * 100)}%`),
      );
      $("chord-timeline").append(row);
    }
    if (!$("chord-timeline").children.length)
      $("chord-timeline").append(
        el("p", "Analiza la canción para obtener el mapa de acordes."),
      );
  }
  function plainFormat(parent, text) {
    for (const part of text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g)) {
      if (/^\*\*.*\*\*$/.test(part))
        parent.append(el("strong", part.slice(2, -2)));
      else if (/^_.*_$/.test(part)) parent.append(el("em", part.slice(1, -1)));
      else parent.append(document.createTextNode(part));
    }
  }
  function renderChart() {
    const c = chart();
    if (!c) return;
    $("chart-text").value = c.text;
    $("chart-key").value = c.key;
    $("chart-shift").value = c.shift;
    $("chart-notation").value = c.notation;
    const preview = $("chart-preview");
    preview.replaceChildren();
    preview.append(
      el("h3", current().name),
      el(
        "p",
        `${transposeKey(c.key, c.shift)} · ${current().analysis?.bpm || s().bpm} BPM`,
        "chart-meta",
      ),
    );
    for (const line of c.text.split("\n")) {
      const heading = line.match(/^(?:\{comment:\s*(.*?)\}|##?\s+(.*))$/);
      if (heading) {
        preview.append(el("h4", heading[1] || heading[2]));
        continue;
      }
      const lineNode = el("div", undefined, "lyric-line");
      for (const token of window.StageCore.parseChordLine(line)) {
        if (token.type === "space") {
          lineNode.append(document.createTextNode(token.text));
          continue;
        }
        const word = el("span", undefined, "lyric-word");
        for (const part of token.parts) {
          const piece = el("span", undefined, "lyric-piece"),
            chord = el(
              "span",
              part.chord === null ? "\u00a0" : chordLabel(part.chord, c),
              "chart-chord",
            );
          piece.append(chord);
          const txt = el(part.emphasis ? "strong" : "span");
          plainFormat(txt, part.text);
          piece.append(txt);
          word.append(piece);
        }
        lineNode.append(word);
      }
      preview.append(lineNode);
    }
    renderScores();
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
  function refresh() {
    if (current()?.id !== trackId) {
      trackId = current()?.id;
      originalBuffer = ctx.engine.buffer;
      bufferRef = null;
      stemBuffers.clear();
      mixLevels = {};
      solo = null;
      if (current()?.stems?.length)
        loadStemBuffers().catch((e) => ctx.status(e.message, true));
      renderStems();
      renderChords();
      if ($("chart-dialog").open) renderChart();
    }
    if (ctx.engine.buffer !== bufferRef) {
      bufferRef = ctx.engine.buffer;
      wave.load(bufferRef);
    }
    const analysis = current()?.analysis;
    $("detected-bpm").textContent = analysis?.bpm ? `${analysis.bpm} BPM` : "—";
    $("detected-key").textContent = analysis?.key
      ? transposeKey(analysis.key, s().pitch)
      : "—";
    $("analysis-state").textContent = analysis
      ? "Estimación editable"
      : "Sin analizar";
    $("current-chord").textContent = chordLabel(
      analysis?.chords?.filter((c) => c.start <= ctx.engine.position()).at(-1)
        ?.chord || "N",
      { shift: s().pitch },
    );
    $("analyze-song").disabled = busy || !current();
  }
  function draw() {
    document.querySelectorAll(".dialog-transport").forEach((bar) => {
      bar.querySelector(".dialog-play").textContent = ctx.engine.running
        ? "Pausar"
        : "Reproducir";
      bar.querySelector("output").textContent = time(ctx.engine.position());
    });
    if (ctx.engine.buffer !== bufferRef) {
      bufferRef = ctx.engine.buffer;
      wave.load(bufferRef);
    }
    wave.draw({
      position: ctx.engine.position(),
      marks: s().marks,
      loop: s().loop,
      a: s().a,
      b: s().b,
      beats: current()?.analysis?.beats || [],
    });
    const active = current()
      ?.analysis?.chords?.filter((c) => c.start <= ctx.engine.position())
      .at(-1);
    $("current-chord").textContent = active
      ? chordLabel(active.chord, { shift: s().pitch })
      : "—";
  }
  function wrapSelection(prefix, suffix = prefix) {
    const input = $("chart-text"),
      c = chart(),
      start = input.selectionStart,
      end = input.selectionEnd;
    c.text =
      c.text.slice(0, start) +
      prefix +
      c.text.slice(start, end) +
      suffix +
      c.text.slice(end);
    save();
    renderChart();
    input.focus();
  }
  const libraryImport = el("button", "Importar desde enlace", "library-link");
  libraryImport.onclick = () => $("link-dialog").showModal();
  $("files").closest("label").after(libraryImport);
  const markerNav = el("div", undefined, "marker-navigation");
  const prev = el("button", "Marca anterior"),
    next = el("button", "Marca siguiente");
  for (const [button, direction] of [
    [prev, -1],
    [next, 1],
  ]) {
    button.dataset.loaded = "";
    button.disabled = !current();
    button.onclick = safe(async () => {
      const m = navigateMarker(s().marks, ctx.engine.position(), direction);
      if (m) {
        await seek(m.at);
        ctx.status(`Marca: ${m.name}`);
      } else ctx.status("Añade marcas para navegar entre pasajes.");
    });
    markerNav.append(button);
  }
  const chordNow = el("strong", "—");
  chordNow.id = "current-chord";
  chordNow.setAttribute("aria-label", "Acorde actual");
  markerNav.append(chordNow);
  $("marks").before(markerNav);
  const waveTools = el("div", undefined, "wave-tools"),
    zoomLabel = el("label", "Zoom"),
    zoom = document.createElement("input");
  zoom.type = "range";
  zoom.min = 1;
  zoom.max = 16;
  zoom.step = 1;
  zoom.value = 1;
  zoom.setAttribute("aria-label", "Ampliación de onda");
  zoom.oninput = () => {
    wave.zoom = Number(zoom.value);
    wave.start = Math.max(
      0,
      ctx.engine.position() - (wave.duration / wave.zoom) * 0.3,
    );
    draw();
  };
  zoomLabel.append(zoom);
  const fit = el("button", "Ver toda la pista");
  fit.onclick = () => {
    zoom.value = 1;
    wave.zoom = 1;
    wave.start = 0;
    draw();
  };
  waveTools.append(zoomLabel, fit);
  $("dropzone").append(waveTools);
  const metroPanel = $("bpm").closest("section"),
    rateLabel = el("label", "División del click"),
    rate = document.createElement("select");
  rate.id = "click-rate";
  for (const [value, label] of [
    [0.5, "½ · mitad"],
    [1, "1× · pulso original"],
    [2, "2× · doble"],
  ]) {
    const option = el("option", label);
    option.value = value;
    rate.append(option);
  }
  rate.value = 1;
  rate.onchange = safe(() => ctx.change("clickRate", Number(rate.value)));
  rateLabel.append(rate);
  const offsetLabel = el("label", "Desfase del click (s)"),
    offset = document.createElement("input");
  offset.id = "click-offset";
  offset.type = "number";
  offset.min = -5;
  offset.max = 5;
  offset.step = 0.01;
  offset.value = 0;
  offset.onchange = safe(() => ctx.change("clickOffset", Number(offset.value)));
  offsetLabel.append(offset);
  const clickDownload = el("button", "Descargar click track WAV");
  clickDownload.dataset.loaded = "";
  clickDownload.disabled = !current();
  clickDownload.onclick = safe(async () => {
    await ctx.engine.init();
    const duration = originalBuffer.duration,
      beats =
        s().clickUseMap && current().analysis?.beats?.length
          ? current().analysis.beats
          : Array.from(
              { length: Math.ceil((duration * s().bpm) / 60) },
              (_, i) => (i * 60) / s().bpm,
            ),
      buffer = clickBuffer(
        ctx.engine.ctx,
        beats,
        duration,
        s().clickRate,
        s().clickOffset,
        s().beats,
      );
    const transformed = await ctx.renderAudio(
      buffer,
      {
        ...s(),
        pitch: 0,
        cents: 0,
        eq: [0, 0, 0, 0, 0],
        mode: "stereo",
        pan: 0,
        volume: 100,
      },
      0,
      duration,
    );
    ctx.download(wav(transformed), `${current().name}-click.wav`);
  });
  const mapLabel = el("label", undefined, "check"),
    useMap = document.createElement("input");
  useMap.type = "checkbox";
  useMap.id = "click-use-map";
  useMap.checked = true;
  useMap.onchange = safe(() => ctx.change("clickUseMap", useMap.checked));
  mapLabel.append(useMap, document.createTextNode("Seguir pulsos detectados"));
  metroPanel.append(mapLabel, rateLabel, offsetLabel, clickDownload);
  const original = el("button", "Descargar audio original");
  original.dataset.loaded = "";
  original.disabled = !current();
  original.onclick = () => ctx.download(current().blob, current().name);
  $("export-dialog").append(original);
  for (const note of NOTES)
    for (const suffix of ["", "m"]) {
      const option = el("option", note + suffix);
      option.value = note + suffix;
      $("chart-key").append(option);
    }
  for (let i = -12; i <= 12; i++) {
    const o = el("option", `${i > 0 ? "+" : ""}${i} semitonos`);
    o.value = i;
    $("chart-shift").append(o);
  }
  for (const id of ["stems", "chords", "chart"])
    $(id + "-open").onclick = () => {
      if (id === "stems") renderStems();
      if (id === "chords") renderChords();
      if (id === "chart") renderChart();
      $(id + "-dialog").showModal();
    };
  document
    .querySelectorAll(".studio-dialog [data-close],#link-dialog [data-close]")
    .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $("engine-connection").onchange = safe(async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 4096) throw Error("Archivo de conexión demasiado grande.");
    connection = validateConnection(JSON.parse(await file.text()));
    sessionStorage.setItem("studio-engine", JSON.stringify(connection));
    await check();
  });
  $("engine-check").onclick = safe(check);
  $("analyze-song").onclick = safe(() => process("analyze"));
  $("separate").onclick = safe(() => process("separate"));
  $("transcribe").onclick = safe(() => process("transcribe"));
  $("restore-original").onclick = safe(() => replaceBuffer(originalBuffer));
  $("stems-download").onclick = safe(async () => {
    const files = {};
    for (const stem of current()?.stems || [])
      files[stem.name + ".wav"] = new Uint8Array(await stem.blob.arrayBuffer());
    const blob = await new Promise((resolve, reject) =>
      window.fflate.zip(files, { level: 0 }, (err, data) =>
        err
          ? reject(err)
          : resolve(new Blob([data], { type: "application/zip" })),
      ),
    );
    ctx.download(blob, `${current().name}-stems.zip`);
  });
  $("stems-delete").onclick = safe(async () => {
    const id = current()?.engineJob;
    if (!id) return;
    await api("/api/jobs/" + id, { method: "DELETE" });
    delete current().engineJob;
    save();
    renderStems();
    $("stem-progress").textContent =
      "Trabajo eliminado del motor. Los stems descargados en esta biblioteca se conservan.";
  });
  $("chords-to-chart").onclick = () => {
    $("chords-dialog").close();
    renderChart();
    $("chart-dialog").showModal();
  };
  $("auto-chart").onclick = () => {
    const c = chart();
    if (
      c.text &&
      !confirm("¿Reemplazar el texto por un chart nuevo del análisis?")
    )
      return;
    c.text = autoText(current());
    save();
    renderChart();
  };
  $("chart-text").oninput = () => {
    chart().text = $("chart-text").value;
    save();
    const position = $("chart-text").selectionStart;
    renderChart();
    $("chart-text").setSelectionRange(position, position);
  };
  $("chart-bold").onclick = () => wrapSelection("**");
  $("chart-section").onclick = () => wrapSelection("\n{comment: ", "}\n");
  $("insert-chord").onclick = safe(() => {
    const input = $("chart-text"),
      c = chart(),
      result = window.StageCore.insertSyllableChord(
        c.text,
        input.selectionStart,
        input.selectionEnd,
        $("manual-chord").value,
      );
    c.text = result.text;
    save();
    renderChart();
    input.focus();
    input.setSelectionRange(result.selectionStart, result.selectionStart);
  });
  $("chart-key").onchange = () => {
    chart().key = $("chart-key").value;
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
  $("chart-download").onclick = () => {
    const c = chart();
    const text =
      `{title: ${current().name}}\n{key: ${transposeKey(c.key, c.shift)}}\n` +
      c.text.replace(
        /\[([^\]]+)\]/g,
        (_, chord) => "[" + chordLabel(chord, c) + "]",
      );
    ctx.download(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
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
    seekWave: (e) => seek(wave.at(e.clientX)),
    seek,
    syncMetro: () => aligned.start(ctx.engine, s(), current()?.analysis),
    syncControls: () => {
      $("click-use-map").checked = s().clickUseMap;
      $("click-rate").value = s().clickRate;
      $("click-offset").value = s().clickOffset;
    },
  };
}
