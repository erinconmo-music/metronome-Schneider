import {setupWaveTimeline} from './wave-timeline.mjs';
import {chordLabel} from "./chart-format.mjs";
import { setupMusicLab } from "./music-lab.mjs";
import { setupSite } from "./site.mjs";
import { sampleChart, sampleAudio } from "./library-model.mjs";
import { setupStudioShell, icon } from "./studio-shell.mjs";
let studioShell = null;
let siteShell = null;
import { setupSongAnalysis } from "./analysis-controller.mjs";
import { AlignedClick, clickBuffer } from "./click.mjs";
import { trial, canAddSong, updateEdition, configureEdition, libraryName } from "./edition.mjs";
import { Waveform } from "./waveform.mjs";
import { setupVocal } from "./vocal.mjs";
import { setupAdvanced } from "./advanced.mjs";
import { analysisData, chartData } from "./validation.mjs";
import { clamp, time, defaults, settings, wav, exercise } from "./core.mjs";
import * as storage from "./storage.mjs";
import { Engine, renderAudio } from "./audio.mjs";
await configureEdition();
const $ = (id) => document.getElementById(id),
  engine = new Engine(),
  alignedClick = new AlignedClick();
let timelineEditor = null;
let advanced = null,
  songAnalysis = null,
  tempoRevision = 0;
const detailWave = new Waveform($("wave")),
  overviewWave = new Waveform($("wave-overview"), { overview: true });
let waveformBuffer = null;
let tracks = [],
  current = null,
  s = defaults(),
  laps = 0,
  loading = false,
  importing = false,
  exporting = false,
  saving = Promise.resolve(),
  pendingSave = null,
  storageAvailable = true,
  taps = [];
const status = (message, error = false) => {
  $("status").textContent = message;
  $("status").classList.toggle("error", error);
};
const protect =
  (fn) =>
  async (...args) => {
    try {
      await fn(...args);
    } catch (e) {
      status(e.message || "No se pudo completar la operación.", true);
    }
  };
function queueSave() {
  if (!current) return;
  current.settings = structuredClone(s);
  const snapshot = structuredClone(current);
  clearTimeout(pendingSave);
  pendingSave = setTimeout(() => {
    saving = saving
      .then(() => storage.put(snapshot))
      .catch(() =>
        status(
          "No se pudo guardar. Descarga un respaldo y comprueba el espacio disponible.",
          true,
        ),
      );
  }, 250);
}
async function flush() {
  clearTimeout(pendingSave);
  pendingSave = null;
  if (current && storageAvailable) {
    current.settings = structuredClone(s);
    const snapshot=structuredClone(current);
    await saving;
    await storage.put(snapshot);
  }
}
function download(blob, name) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function list() {
  const q = $("search").value.toLowerCase();
  $("library-list").replaceChildren();
  $("track-count").textContent =
    `${tracks.length} ${tracks.length === 1 ? "pista" : "pistas"}`;
  const visible = tracks.filter((t) => t.name.toLowerCase().includes(q));
  for (const t of visible) {
    const row = document.createElement("div");
    row.className = "track" + (current?.id === t.id ? " selected" : "");
    const btn = document.createElement("button");
    btn.className = "track-main";
    btn.title = t.name;
    const strong = document.createElement("strong");
    strong.textContent = t.name;
    const small = document.createElement("small");
    small.textContent = time(t.duration);
    btn.append(strong, small);
    btn.onclick = protect(() => load(t));
    const del = document.createElement("button");
    del.className = "track-delete";
    del.append(icon("close"));
    del.title = `Eliminar ${t.name} de la biblioteca`;
    del.setAttribute("aria-label", del.title);
    del.onclick = protect(async () => {
      if (
        !confirm(
          `¿Eliminar «${t.name}» de esta biblioteca? Conserva el original y respalda tus marcadores antes de eliminar.`,
        )
      )
        return;
      await flush();
      await storage.remove(t.id);
      tracks = tracks.filter((x) => x.id !== t.id);
      if (current?.id === t.id) {
        engine.pause();
        alignedClick.stop();
        songAnalysis?.cancel();
        current = null;
        engine.buffer = null;
        s = defaults();
        $("title").textContent = "Cada detalle cuenta.";
        $("subtitle").textContent = "Importa una pista y practica a tu ritmo.";
        $("file-info").textContent = "ARRASTRA TU AUDIO AQUÍ";
        $("empty-wave").hidden = false;
        ui();
      }
      list();
    });
    row.append(btn, del);
    $("library-list").append(row);
  }
  if (!visible.length) {
    const p = document.createElement("p");
    p.className = "library-empty";
    p.textContent = tracks.length
      ? "No hay coincidencias."
      : "Tu biblioteca empieza con una canción.";
    $("library-list").append(p);
  }
}
function syncMetro() {
  alignedClick.stop();
  if (s.metro && engine.running && !trial)
    alignedClick.start(engine, { ...s, clickUseMap: false }, null);
}
async function load(track, decodedBuffer) {
  if (loading || exporting) return;
  loading = true;
  document
    .querySelectorAll("[data-loaded]")
    .forEach((el) => (el.disabled = true));
  try {
    await flush();
    engine.pause();
    alignedClick.stop();
    await engine.init();
    const decoded =
      decodedBuffer ||
      (await engine.ctx.decodeAudioData(await track.blob.arrayBuffer()));
    if (
      decoded.duration > 1800 ||
      decoded.length * decoded.numberOfChannels * 4 > 256 * 1024 * 1024
    )
      throw new Error(
        "Audio demasiado largo: máximo 30 minutos y 256 MB decodificados.",
      );
    engine.buffer = decoded;
    engine.offset = 0;
    current = track;
    s = settings(track.settings, decoded.duration);
    laps = 0;
    engine.s = s;
    $("title").textContent = track.name;
    $("title").title = track.name;
    $("subtitle").textContent = "Ajusta el audio y prepara tu chart.";
    $("file-info").textContent =
      `${decoded.numberOfChannels === 1 ? "MONO" : "ESTÉREO"} · ${(decoded.sampleRate / 1000).toFixed(1)} kHz · ${time(decoded.duration)}`;
    $("empty-wave").hidden = true;
    ui();
    list();
    status("Pista lista. Los cambios se guardan en este navegador.");
  } finally {
    loading = false;
    document
      .querySelectorAll("[data-loaded]")
      .forEach((el) => (el.disabled = !current));
    updateEdition();
    if (current?.id === track.id) songAnalysis?.analyze();
  }
}
async function importFiles(files) {
  if (loading || importing || exporting) return;
  importing = true;
  try {
    const selected = Array.from(files).slice(0, 20);
    if (!canAddSong(tracks.length, trial))
      throw Error(
        "Prueba permite una canción. Elimina la pista de prueba para importar otra; tu biblioteca Full está separada.",
      );
    for (const f of selected) {
      if (!canAddSong(tracks.length, trial)) {
        status("Prueba permite una canción por biblioteca.", true);
        break;
      }
      if (f.size > 80 * 1024 * 1024) {
        status(`«${f.name}» supera el límite de 80 MB.`, true);
        continue;
      }
      if (!f.size) continue;
      try {
        await engine.init();
        status(`Leyendo ${f.name}…`);
        const audio = await engine.ctx.decodeAudioData(await f.arrayBuffer());
        if (
          audio.duration > 1800 ||
          audio.length * audio.numberOfChannels * 4 > 256 * 1024 * 1024
        )
          throw new Error("Máximo 30 minutos y 256 MB de audio decodificado.");
        const track = {
          id: crypto.randomUUID(),
          name: f.name.slice(0, 150),
          duration: audio.duration,
          blob: f,
          settings: settings({}, audio.duration),
        };
        tracks.push(track);
        await load(track, audio);
        if (storageAvailable) await storage.put(track);
      } catch (e) {
        status(
          `No se pudo importar «${f.name}». ${e.name === "EncodingError" ? "Formato no compatible con este navegador o archivo dañado." : e.message}`,
          true,
        );
      }
    }
    $("files").value = "";
  } finally {
    importing = false;
  }
}
function ui() {
  const dur = engine.buffer?.duration || 0;
  for (const id of [
    "tempo",
    "pitch",
    "cents",
    "volume",
    "pan",
    "mode",
    "a",
    "b",
    "bpm",
    "beats",
    "step",
    "every",
    "target",
    "clickRate",
    "clickOffset",
    "clickVolume",
  ])
    $(id).value = id === "clickOffset" ? Number(s[id]).toFixed(2) : s[id];
  $("a").max = dur;
  $("b").max = dur;
  $("tempo-value").value = Math.round(s.tempo);
  $("pitch-value").value = s.pitch > 0 ? "+" + s.pitch : s.pitch;
  $("volume-value").value = s.volume + "%";
  $("clickVolume-value").value = s.clickVolume + "%";
  $("pan-value").value =
    Math.abs(s.pan) < 0.01
      ? "Centro"
      : `${Math.round(Math.abs(s.pan) * 100)}% ${s.pan < 0 ? "I" : "D"}`;
  const knownTempo =
    current &&
    (current.bpmManual ||
      (current.analysis?.status === "ready" && current.analysis.bpm));
  $("bpm-effective").value = knownTempo
    ? Math.round((s.bpm * s.tempo * s.clickRate) / 100) + " BPM"
    : "Sin medir";
  if (!knownTempo) $("bpm").value = "";
  $("loop").setAttribute("aria-pressed", s.loop);
  $("loop").textContent = s.loop ? "Activado" : "Desactivado";
  $("metro").setAttribute("aria-pressed", s.metro);
  $("metro").textContent = s.metro ? "Activado" : "Activar";
  $("trainer").checked = s.trainer;
  $("notes").value = s.notes;
  $("clickRate").value = s.clickRate;
  $("clickOffset").value = Number(s.clickOffset).toFixed(2);
  $("duration").textContent = time(dur);
  $("total").textContent = " / " + time(dur);
  $("seek").max = dur || 1;
  $("loop-status").textContent = s.loop
    ? `A ${time(s.a)} — B ${time(s.b)}`
    : "Sin bucle activo";
  $("laps").textContent = `${laps} vueltas`;
  document
    .querySelectorAll("[data-loaded]")
    .forEach((el) => (el.disabled = !current || loading));
  $("play").textContent = engine.running ? "Ⅱ" : "▶";
  $("play").setAttribute(
    "aria-label",
    engine.running ? "Pausar" : "Reproducir",
  );
  document
    .querySelectorAll("[data-tempo]")
    .forEach((b) =>
      b.classList.toggle("active", Number(b.dataset.tempo) === s.tempo),
    );
  s.eq.forEach((v, i) => {
    $("eq-" + i).value = v;
    $("eq-value-" + i).value = (v > 0 ? "+" : "") + v;
  });
  renderMarks();
  studioShell?.refresh();
  advanced?.refresh();
  advanced?.syncControls();
  siteShell?.refresh();
  updateEdition();
  draw();
}
function renderMarks() {
  $("marks").replaceChildren();
  if (!s.marks.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent =
      "Señala una entrada, un pasaje o ese compás que quieres repetir.";
    $("marks").append(p);
  }
  for (const m of [...s.marks].sort((a, b) => a.at - b.at)) {
    const row = document.createElement("div");
    row.className = "mark";
    const jump = document.createElement("button");
    jump.textContent = `${time(m.at)} · ${m.name}`;
    jump.onclick = protect(() =>
      advanced ? advanced.seek(m.at) : engine.seek(m.at),
    );
    const remove = document.createElement("button");
    remove.append(icon("close"));
    remove.setAttribute("aria-label", `Eliminar marcador ${m.name}`);
    remove.onclick = () => {
      s.marks = s.marks.filter((x) => x.id !== m.id);
      queueSave();
      renderMarks();
    };
    row.append(jump, remove);
    $("marks").append(row);
  }
}
function draw() {
  if (waveformBuffer !== engine.buffer) {
    waveformBuffer = engine.buffer;
    detailWave.load(waveformBuffer);
    overviewWave.load(waveformBuffer);
    $("wave-zoom").value = 1;
  }
  const position = engine.position(),
    options = { position, marks: s.marks, loop: s.loop, a: s.a, b: s.b, chords:current?.analysis?.chords||[], chordLabel:c=>chordLabel(c,{shift:s.pitch,key:current?.chart?.key||current?.analysis?.key||"C"}) };
  detailWave.draw(options);
  overviewWave.draw({ ...options, viewport: detailWave.range(position) });
  $("wave-zoom-value").textContent = `${detailWave.zoom}×`;
  $("wave-window").textContent =
    `${time(detailWave.start)} – ${time(detailWave.start + detailWave.duration / detailWave.zoom)}`;
  advanced?.draw();
  timelineEditor?.refresh();
}
async function change(k, value) {
  if (k === "bpm") {
    tempoRevision++;
    if (current) current.bpmManual = true;
  }
  if (trial) return status("Los controles de audio están disponibles en Full.");
  if (k === "metro" && value && !current?.bpmManual && !current?.analysis?.bpm)
    return status(
      "Primero espera el análisis o indica un BPM con Tap tempo.",
      true,
    );
  const oldMode = s.mode,
    oldPosition = engine.position(),
    next = settings({ ...s, [k]: value }, engine.buffer?.duration || 0);
  if (
    (k === "a" || k === "b") &&
    current &&
    Math.abs(next[k] - Number(value)) > 0.01
  )
    status(
      "El final B debe ser posterior al inicio A y estar dentro de la pista.",
      true,
    );
  engine.update(next);
  s = next;
  if (s.mode !== oldMode && engine.running) {
    engine.pause();
    await engine.play(s);
  }
  if (s.loop && engine.running && (oldPosition < s.a || oldPosition >= s.b))
    await engine.seek(s.a);
  if (["a", "b", "loop", "trainer"].includes(k)) laps = 0;
  if (
    [
      "metro",
      "marks",
      "tempo",
      "bpm",
      "beats",
      "clickRate",
      "clickOffset",
      "clickUseMap",
      "clickVolume",
    ].includes(k)
  )
    syncMetro();
  queueSave();
  ui();
}
async function togglePlay() {
  if (!current || loading || trial) return;
  if (engine.running) {
    engine.pause();
    alignedClick.stop();
  } else {
    await engine.play(s);
    syncMetro();
  }
  ui();
}
function openMark() {
  if (!current) return;
  if (s.marks.length >= 200) {
    status("Máximo 200 marcadores por pista.", true);
    return;
  }
  $("mark-name").value = `Pasaje ${s.marks.length + 1}`;
  $("mark-dialog").showModal();
  $("mark-name").select();
}
for (const [i, name] of ["100", "300", "1k", "3k", "10k"].entries()) {
  const row = document.createElement("label");
  row.className = "eq-row";
  const text = document.createElement("span");
  text.textContent = name;
  const input = document.createElement("input");
  input.id = "eq-" + i;
  input.type = "range";
  input.min = -12;
  input.max = 12;
  input.step = 1;
  input.value = 0;
  input.setAttribute("aria-label", `Ecualizador ${name} Hz en decibelios`);
  const out = document.createElement("output");
  out.id = "eq-value-" + i;
  out.value = 0;
  input.oninput = protect(() =>
    change(
      "eq",
      s.eq.map((v, n) => (n === i ? Number(input.value) : v)),
    ),
  );
  row.append(text, input, out);
  $("eq").append(row);
}
for (const id of [
  "tempo",
  "pitch",
  "cents",
  "volume",
  "pan",
  "bpm",
  "beats",
  "step",
  "every",
  "target",
])
  $(id).addEventListener(
    "input",
    protect((e) => change(id, Number(e.target.value))),
  );
for (const id of ["mode", "a", "b"])
  $(id).addEventListener(
    "change",
    protect((e) =>
      change(id, id === "mode" ? e.target.value : Number(e.target.value)),
    ),
  );
for (const id of ["clickRate", "clickOffset", "clickVolume"])
  $(id).onchange = protect((e) => change(id, Number(e.target.value)));
$("set-downbeat").onclick = protect(async () => {
  if(!current)return;
  await change("clickOffset", 0);
  await change("marks", [...s.marks.filter(m=>m.kind!=="downbeat"),{id:"wls-downbeat",kind:"downbeat",name:"Tiempo 1",at:engine.position()}]);
});
$("clear-downbeat").onclick = protect(async () => {
  await change("marks",s.marks.filter(m=>m.kind!=="downbeat"));
});
$("download-click").onclick = protect(async () => {
  if (!current || trial) return;
  if (!current.bpmManual && !current.analysis?.bpm)
    throw Error("Indica un tempo medido o manual antes de descargar el click.");
  await engine.init();
  const duration = engine.buffer.duration,
    beats = Array.from(
      { length: Math.ceil((duration * s.bpm) / 60) },
      (_, i) => (i * 60) / s.bpm,
    );
  const buffer = clickBuffer(
    engine.ctx,
    beats,
    duration,
    s.clickRate,
    s.clickOffset,
    s.beats,
    s.clickVolume,
    s.marks.find(m=>m.kind==="downbeat")?.at ?? null,
  );
  const output = await renderAudio(
    buffer,
    {
      ...s,
      pitch: 0,
      cents: 0,
      mode: "stereo",
      eq: [0, 0, 0, 0, 0],
      volume: 100,
      pan: 0,
    },
    0,
    duration,
  );
  download(wav(output), "click-practice.wav");
});
$("files").onchange = protect((e) => importFiles(e.target.files));
$("search").oninput = list;
$("exercise").onclick = protect(async () => {
  if (loading || importing || exporting) return;
  if (!canAddSong(tracks.length, trial))
    return status("Prueba permite una canción.", true);
  await engine.init();
  const b = exercise(engine.ctx),
    blob = wav(b),
    track = {
      id: crypto.randomUUID(),
      name: "Étude · Do majeur",
      duration: b.duration,
      blob,
      settings: settings({ bpm: 120 }, b.duration),
    };
  if (storageAvailable) await storage.put(track);
  tracks.push(track);
  await load(track, b);
});
$("play").onclick = protect(togglePlay);
$("stop").onclick = protect(async () => {
  engine.pause();
  alignedClick.stop();
  await engine.seek(s.loop ? s.a : 0);
  ui();
});
$("back").onclick = protect(() => engine.seek(engine.position() - 5));
$("forward").onclick = protect(() => engine.seek(engine.position() + 5));
$("seek").oninput = protect((e) => engine.seek(Number(e.target.value)));
for (const [id, wave] of [
  ["wave", detailWave],
  ["wave-overview", overviewWave],
]) {
  const canvas = $(id);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    seekWave(e, wave);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) seekWave(e, wave);
  };
  canvas.onpointerup = (e) => {
    if (canvas.hasPointerCapture(e.pointerId))
      canvas.releasePointerCapture(e.pointerId);
  };
  canvas.onkeydown = protect(async (e) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      await advanced.seek(
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? engine.buffer?.duration || 0
            : engine.position() + (e.key === "ArrowLeft" ? -5 : 5),
      );
      draw();
    }
  });
}
timelineEditor=setupWaveTimeline({wave:detailWave,current:()=>current,settings:()=>s,duration:()=>engine.buffer?.duration||0,
  trial,pause:()=>{engine.pause();alignedClick.stop();},seek:at=>advanced?.seek(at).catch(e=>status(e.message,true)),draw,save:queueSave,marksChanged:()=>{renderMarks();syncMetro();}});
async function seekWave(e, wave) {
  if (!current) return;
  try {
    const target = wave.at(e.clientX);
    await advanced.seek(target);
    detailWave.range(target);
    draw();
  } catch (error) {
    status(error.message, true);
  }
}
$("wave-zoom").oninput = () => {
  detailWave.setZoom($("wave-zoom").value, engine.position());
  draw();
};
$("wave-fit").onclick = () => {
  detailWave.setZoom(1);
  $("wave-zoom").value = 1;
  draw();
};
$("set-a").onclick = protect(() =>
  change("a", Number(engine.position().toFixed(2))),
);
$("set-b").onclick = protect(() =>
  change("b", Number(engine.position().toFixed(2))),
);
$("loop").onclick = protect(() => change("loop", !s.loop));
$("metro").onclick = protect(() => change("metro", !s.metro));
$("trainer").onchange = protect((e) => change("trainer", e.target.checked));
$("clear-loop").onclick = protect(async () => {
  engine.update({ ...s, a: 0, b: engine.buffer?.duration || 0, loop: false });
  s = { ...s, a: 0, b: engine.buffer?.duration || 0, loop: false };
  laps = 0;
  queueSave();
  ui();
});
$("reset-tempo").onclick = protect(() => change("tempo", 100));
$("reset-pitch").onclick = protect(async () => {
  await change("pitch", 0);
  await change("cents", 0);
});
$("tempo-presets").onclick = protect((e) => {
  if (e.target.dataset.tempo)
    return change("tempo", Number(e.target.dataset.tempo));
});
$("reset-mix").onclick = protect(async () => {
  await change("eq", [0, 0, 0, 0, 0]);
  await change("volume", 75);
  await change("pan", 0);
  await change("mode", "stereo");
});
$("tap").onclick = protect(() => {
  const now = performance.now();
  taps = taps.filter((t) => now - t < 4000);
  taps.push(now);
  if (taps.length > 8) taps.shift();
  if (taps.length >= 2)
    return change(
      "bpm",
      Math.round(60000 / ((taps.at(-1) - taps[0]) / (taps.length - 1))),
    );
  status("Pulsa varias veces siguiendo el pulso original.");
});
$("notes").oninput = () => {
  s.notes = $("notes").value;
  queueSave();
};
$("add-mark").onclick = openMark;
$("mark-form").onsubmit = (e) => {
  e.preventDefault();
  const name = $("mark-name").value.trim();
  if (!name) return;
  s.marks.push({ id: crypto.randomUUID(), name, at: engine.position() });
  queueSave();
  renderMarks();
  $("mark-dialog").close();
};
$("help").onclick = () => $("help-dialog").showModal();
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
$("export-open").onclick = () => {
  $("export-loop").checked = s.loop;
  $("export-dialog").showModal();
};
$("download-original").onclick = () => {
  if (current && !trial) download(current.blob, current.name);
};
$("export").onclick = async () => {
  if (!current || exporting) return;
  exporting = true;
  const exportName = current.name;
  const button = $("export");
  button.disabled = true;
  $("export-status").textContent = "Procesando el audio…";
  try {
    const snapshot = structuredClone(s),
      from = $("export-loop").checked ? s.a : 0,
      to = $("export-loop").checked ? s.b : engine.buffer.duration;
    const buffer = engine.buffer;
    engine.pause();
    alignedClick.stop();
    ui();
    const output = await renderAudio(buffer, snapshot, from, to);
    download(wav(output), `${exportName.replace(/\.[^.]+$/, "")}-practice.wav`);
    $("export-status").textContent = "WAV creado y enviado a tus descargas.";
  } catch (e) {
    $("export-status").textContent = "No se pudo exportar: " + e.message;
  } finally {
    exporting = false;
    button.disabled = trial;
  }
};
$("save-session").onclick = () => {
  if (current)
    download(
      new Blob(
        [
          JSON.stringify(
            {
              format: "schneider-practice",
              version: 1,
              track: current.name,
              duration: current.duration,
              settings: s,
              analysis: current.analysis,
              chart: current.chart,
            },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
      "practice-session.json",
    );
};
$("load-session").onchange = protect(async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file || !current) return;
  if (file.size > 12 * 1024 * 1024)
    throw new Error("El respaldo supera 12 MB.");
  const data = JSON.parse(await file.text());
  if (
    data.format !== "schneider-practice" ||
    data.version !== 1 ||
    !data.settings ||
    typeof data.settings !== "object"
  )
    throw new Error("Respaldo de práctica inválido.");
  if (
    data.track !== current.name ||
    Math.abs(data.duration - current.duration) > 0.1
  ) {
    if (
      !confirm(
        "Este respaldo pertenece a otra pista. ¿Aplicar los ajustes a la pista actual?",
      )
    )
      return;
  }
  const active = engine.running;
  engine.pause();
  s = settings(data.settings, current.duration);
  if (data.analysis)
    current.analysis = analysisData(data.analysis, current.duration);
  if (data.chart) current.chart = chartData(data.chart);
  engine.s = s;
  laps = 0;
  if (active) await engine.play(s);
  syncMetro();
  queueSave();
  ui();
  status("Ajustes y marcadores restaurados.");
});
for (const event of ["dragenter", "dragover"])
  $("dropzone").addEventListener(event, (e) => {
    e.preventDefault();
    $("dropzone").classList.add("drag");
  });
$("dropzone").ondragleave = () => $("dropzone").classList.remove("drag");
$("dropzone").ondrop = protect((e) => {
  e.preventDefault();
  $("dropzone").classList.remove("drag");
  return importFiles(e.dataTransfer.files);
});
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => e.preventDefault());
window.addEventListener(
  "keydown",
  protect(async (e) => {
    if (
      document.body.classList.contains("site-shell") &&
      document.body.dataset.site !== "workspace"
    )
      return;
    if (
      document.querySelector(
        "#vocal-dialog[open],#lab-dialog[open],#resources-dialog[open]",
      )
    )
      return;
    const editable =
      e.target.isContentEditable ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || editable || !current)
      return;
    const k = e.key.toLowerCase();
    if (k === " ") {
      e.preventDefault();
      e.stopImmediatePropagation();
      await togglePlay();
      return;
    }
    if (
      document.querySelector("dialog[open]") ||
      trial ||
      e.target.tagName === "CANVAS"
    )
      return;
    if (["arrowleft", "arrowright", "a", "b", "l", "m"].includes(k))
      e.preventDefault();
    if (k === "arrowleft") await engine.seek(engine.position() - 5);
    if (k === "arrowright") await engine.seek(engine.position() + 5);
    if (k === "a") await change("a", engine.position());
    if (k === "b") await change("b", engine.position());
    if (k === "l") await change("loop", !s.loop);
    if (k === "m") openMark();
  }),
  true,
);
engine.onend = () => {
  alignedClick.stop();
  ui();
};
engine.onwrap = (count) => {
  laps += count;
  $("laps").textContent = `${laps} vueltas`;
  if (s.trainer) {
    const before = laps - count,
      increments = Math.floor(laps / s.every) - Math.floor(before / s.every);
    if (increments > 0 && s.tempo < s.target) {
      const next = Math.min(s.target, s.tempo + s.step * increments);
      change("tempo", next).catch((e) => status(e.message, true));
    }
  }
};
new ResizeObserver(draw).observe($("wave"));
let last = 0;
function frame(now) {
  if (now - last > 40) {
    engine.tick();
    $("position").textContent = time(engine.position());
    $("seek").value = engine.position();
    draw();
    last = now;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.addEventListener("pagehide", () => {
  if (current) {
    clearTimeout(pendingSave);
    current.settings = structuredClone(s);
    storage.put(current).catch(() => {});
  }
  engine.pause();
  alignedClick.stop();
});
advanced = await setupAdvanced({
  engine,
  get current() {
    return current;
  },
  get s() {
    return s;
  },
  change,
  download,
  queueSave,
  flushChart: async () => {
    if(!storageAvailable)throw Error("Almacenamiento local no disponible.");
    await flush();
  },
  importFiles,
  load,
  status,
  protect,
  syncMetro,
  renderAudio,
  togglePlay,
  trial,
  persist: (track) => storage.put(track),
});
songAnalysis = setupSongAnalysis({
  autoStart: true,
  engine,
  trial,
  chooseTempo: protect((bpm) => change("bpm", bpm)),
  get current() {
    return current;
  },
  get tempoRevision() {
    return tempoRevision;
  },
  refresh: ui,
  save: queueSave,
  applyTempo(bpm, offset) {
    s = settings({ ...s, bpm, clickOffset: offset }, engine.buffer.duration);
    engine.update(s);
    if (current) current.bpmManual = false;
    syncMetro();
  },
  onResult: () => advanced?.analysisReady?.(),
});
await setupVocal();
engine.ontransport = syncMetro;
ui();
try {
  tracks = await storage.all();
  list();
  updateEdition();
  if (tracks.length)
    status("Biblioteca recuperada. Selecciona una pista para continuar.");
} catch {
  storageAvailable = false;
  status(
    "El almacenamiento local está bloqueado. Puedes practicar, pero debes descargar tus respaldos.",
    true,
  );
  list();
}

for (const control of document.querySelectorAll('button,input[type="range"]')) {
  if (!control.title)
    control.title =
      control.getAttribute("aria-label") ||
      control.textContent.trim() ||
      "Ajustar valor";
}
const badge = $("edition-badge");
badge.href = "./account.html";
updateEdition();

await setupMusicLab({
  current: () => current,
  settings: () => s,
  tracks: () => tracks,
  openTrack: async (track) => {
    await load(track);
  },
  download,
});
studioShell = setupStudioShell({
  onVocalOpen: () => {
    engine.pause();
    ui();
  },
});
siteShell = await setupSite({
  current: () => current,
  settings: () => s,
  tracks: () => tracks,
  save: queueSave,
  libraryScope: libraryName,
  trial,
  pause() {
    engine.pause();
    alignedClick.stop();
  },
  async openSong(song) {
    let track = tracks.find(
      (t) => t.id === song.id || t.id === `wsl-sample-${song.id}`,
    );
    if (!track) {
      if (!song.sample)
        throw Error("Esta canción ya no está en tu biblioteca.");
      if (!canAddSong(tracks.length, trial))
        throw Error(
          "Prueba permite una canción. Abre tu canción actual o usa Full de evaluación.",
        );
      await engine.init();
      const buffer = sampleAudio(engine.ctx, song);
      track = {
        id: `wsl-sample-${song.id}`,
        name: song.title,
        blob: wav(buffer),
        duration: buffer.duration,
        bpmManual: true,
        chart: sampleChart(song),
        editorial: {
          artist: song.artist,
          genre: song.genre,
          instrumentation: song.instrumentation,
          format: song.format,
          cover: song.cover,
          meter: song.meter,
        },
        settings: settings({ bpm: song.bpm }, buffer.duration),
      };
      if (storageAvailable) await storage.put(track);
      tracks.push(track);
      await load(track, buffer);
    } else if (current?.id !== track.id) await load(track);
    if (current?.id !== track.id)
      throw Error(
        "Espera a que termine la operación de audio y vuelve a abrir la canción.",
      );
  },
});
siteShell.refresh();
