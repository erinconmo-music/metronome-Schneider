import { setupAdvanced } from "./advanced.mjs";
import { analysisData, chartData } from "./validation.mjs";
import { clamp, time, defaults, settings, wav, exercise } from "./core.mjs";
import * as storage from "./storage.mjs";
import { Engine, Metronome, renderAudio } from "./audio.mjs";
const $ = (id) => document.getElementById(id),
  engine = new Engine(),
  metro = new Metronome();
let advanced = null;
let tracks = [],
  current = null,
  s = defaults(),
  laps = 0,
  peaks = [],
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
    await saving;
    await storage.put(current);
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
    const strong = document.createElement("strong");
    strong.textContent = t.name;
    const small = document.createElement("small");
    small.textContent = time(t.duration);
    btn.append(strong, small);
    btn.onclick = protect(() => load(t));
    const del = document.createElement("button");
    del.className = "track-delete";
    del.textContent = "×";
    del.title = `Eliminar ${t.name} de la biblioteca`;
    del.setAttribute("aria-label", del.title);
    del.onclick = protect(async () => {
      if (
        !confirm(
          `¿Eliminar «${t.name}» de esta biblioteca? Conserva el original y respalda tus marcas antes de eliminar.`,
        )
      )
        return;
      await flush();
      await storage.remove(t.id);
      tracks = tracks.filter((x) => x.id !== t.id);
      if (current?.id === t.id) {
        engine.pause();
        metro.stop();
        current = null;
        engine.buffer = null;
        peaks = [];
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
  metro.stop();
  if (advanced) {
    advanced.syncMetro();
    return;
  }
  if (s.metro && engine.running)
    metro.start(engine.ctx, (s.bpm * s.tempo) / 100, Math.round(s.beats));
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
    metro.stop();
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
    peaks = [];
    const a = decoded.getChannelData(0),
      bins = 1500,
      step = Math.max(1, Math.floor(a.length / bins));
    for (let i = 0; i < a.length; i += step) {
      let max = 0;
      for (
        let j = i;
        j < Math.min(a.length, i + step);
        j += Math.max(1, Math.floor(step / 100))
      )
        max = Math.max(max, Math.abs(a[j]));
      peaks.push(max);
    }
    engine.s = s;
    $("title").textContent = track.name;
    $("subtitle").textContent =
      "Escucha el detalle. Repite el pasaje. Hazlo tuyo.";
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
  }
}
async function importFiles(files) {
  if (loading || importing || exporting) return;
  importing = true;
  try {
    const selected = Array.from(files).slice(0, 20);
    for (const f of selected) {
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
        if (storageAvailable) await storage.put(track);
        tracks.push(track);
        await load(track, audio);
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
  ])
    $(id).value = s[id];
  $("a").max = dur;
  $("b").max = dur;
  $("tempo-value").value = Math.round(s.tempo);
  $("pitch-value").value = s.pitch > 0 ? "+" + s.pitch : s.pitch;
  $("volume-value").value = s.volume + "%";
  $("pan-value").value =
    Math.abs(s.pan) < 0.01
      ? "Centro"
      : `${Math.round(Math.abs(s.pan) * 100)}% ${s.pan < 0 ? "I" : "D"}`;
  $("bpm-effective").value = Math.round((s.bpm * s.tempo) / 100) + " BPM";
  $("loop").setAttribute("aria-pressed", s.loop);
  $("loop").textContent = s.loop ? "Activado" : "Desactivado";
  $("metro").setAttribute("aria-pressed", s.metro);
  $("metro").textContent = s.metro ? "Activado" : "Activar";
  $("trainer").checked = s.trainer;
  $("notes").value = s.notes;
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
  advanced?.refresh();
  advanced?.syncControls();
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
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Eliminar marca ${m.name}`);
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
  if (advanced) {
    advanced.draw();
    return;
  }
  const canvas = $("wave"),
    rect = canvas.getBoundingClientRect(),
    dpr = devicePixelRatio || 1;
  if (!rect.width) return;
  const w = rect.width,
    h = rect.height;
  if (
    canvas.width !== Math.round(w * dpr) ||
    canvas.height !== Math.round(h * dpr)
  ) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (!engine.buffer) return;
  const dur = engine.buffer.duration,
    pos = engine.position();
  ctx.strokeStyle = "#30373e";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();
  if (s.loop) {
    ctx.fillStyle = "#ffae7610";
    ctx.fillRect((s.a / dur) * w, 0, ((s.b - s.a) / dur) * w, h);
  }
  const count = Math.floor(w / 3);
  for (let i = 0; i < count; i++) {
    const amp = peaks[Math.floor((i / count) * peaks.length)] || 0,
      y = Math.max(2, amp * (h - 24) * 0.8);
    ctx.fillStyle = i / count < pos / dur ? "#ffae76" : "#6a767f";
    ctx.fillRect(i * 3, h / 2 - y / 2, 2, y);
  }
  for (const m of s.marks) {
    const x = (m.at / dur) * w;
    ctx.fillStyle = "#a3c6dc";
    ctx.fillRect(x, 0, 1, h);
    ctx.fillRect(x, 0, 6, 6);
  }
  if (s.loop) {
    for (const [v, name] of [
      [s.a, "A"],
      [s.b, "B"],
    ]) {
      const x = (v / dur) * w;
      ctx.fillStyle = "#ffae76";
      ctx.fillRect(x, 0, 1, h);
      ctx.fillText(name, Math.min(w - 12, x + 5), 14);
    }
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect((pos / dur) * w, 0, 1, h);
}
async function change(k, value) {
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
      "tempo",
      "bpm",
      "beats",
      "clickRate",
      "clickOffset",
      "clickUseMap",
    ].includes(k)
  )
    syncMetro();
  queueSave();
  ui();
}
async function togglePlay() {
  if (!current || loading) return;
  if (engine.running) {
    engine.pause();
    metro.stop();
  } else {
    await engine.play(s);
    syncMetro();
  }
  ui();
}
function openMark() {
  if (!current) return;
  if (s.marks.length >= 200) {
    status("Máximo 200 marcas por pista.", true);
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
$("files").onchange = protect((e) => importFiles(e.target.files));
$("search").oninput = list;
$("exercise").onclick = protect(async () => {
  if (loading || importing || exporting) return;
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
  metro.stop();
  await engine.seek(s.loop ? s.a : 0);
  ui();
});
$("back").onclick = protect(() => engine.seek(engine.position() - 5));
$("forward").onclick = protect(() => engine.seek(engine.position() + 5));
$("seek").oninput = protect((e) => engine.seek(Number(e.target.value)));
$("wave").onclick = protect((e) => {
  if (advanced) return advanced.seekWave(e);
  if (!current) return;
  const r = $("wave").getBoundingClientRect();
  return engine.seek(((e.clientX - r.left) / r.width) * engine.buffer.duration);
});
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
    metro.stop();
    ui();
    const output = await renderAudio(buffer, snapshot, from, to);
    download(wav(output), `${exportName.replace(/\.[^.]+$/, "")}-practice.wav`);
    $("export-status").textContent = "WAV creado y enviado a tus descargas.";
  } catch (e) {
    $("export-status").textContent = "No se pudo exportar: " + e.message;
  } finally {
    exporting = false;
    button.disabled = false;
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
  status("Ajustes y marcas restaurados.");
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
      /INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName) ||
      document.querySelector("dialog[open]") ||
      !current
    )
      return;
    const k = e.key.toLowerCase();
    if ([" ", "arrowleft", "arrowright", "a", "b", "l", "m"].includes(k))
      e.preventDefault();
    if (k === " ") await togglePlay();
    if (k === "arrowleft") await engine.seek(engine.position() - 5);
    if (k === "arrowright") await engine.seek(engine.position() + 5);
    if (k === "a") await change("a", engine.position());
    if (k === "b") await change("b", engine.position());
    if (k === "l") await change("loop", !s.loop);
    if (k === "m") openMark();
  }),
);
engine.onend = () => {
  metro.stop();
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
  metro.stop();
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
  importFiles,
  load,
  status,
  protect,
  syncMetro,
  renderAudio,
  togglePlay,
  persist: (track) => storage.put(track),
});
engine.ontransport = syncMetro;
ui();
try {
  tracks = await storage.all();
  list();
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
