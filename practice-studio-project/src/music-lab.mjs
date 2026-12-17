import { KEY_ROOTS, notePC, chordLabel } from "./chart-format.mjs";
import { PianoSampler } from "./piano-sampler.mjs";
import { loadCommerce } from "./cloud.mjs";
import { readCatalog, filterCatalog } from "./catalog.mjs";
import {
  NOTES,
  CHORD_TYPES,
  chordNotes,
  chordName,
  noteName,
  scaleChords,
  SCALE_MODES,
  scaleNames,
} from "./music-theory.mjs";
import { Metronome } from "./metronome.mjs";
import { icon } from "./studio-shell.mjs";
import { commerceSettings } from "./editorial.mjs";
const make = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
export async function setupMusicLab(ctx) {
  const response = await fetch("./lab.html");
  if (!response.ok)
    throw Error("No se pudieron cargar las herramientas. Recarga la página.");
  const template = document.createElement("template");
  template.innerHTML = await response.text();
  document.body.append(template.content);
  const $ = (id) => document.getElementById(id),
    lab = $("lab-dialog"),
    resources = $("resources-dialog");
  for (const [id, text, dialog] of [
    ["lab-open", "Herramientas", lab],
    ["resources-open", "Biblioteca", resources],
  ]) {
    const button = make("button", text, "workspace-tab");
    button.id = id;
    button.type = "button";
    button.onclick = () => {
      dialog.show();
      if (dialog === resources) renderLocal();
    };
    document.querySelector("header nav").append(button);
  }
  for (const d of [lab, resources])
    d.querySelector("[data-close]").onclick = () => d.close();
  let audio = null,
    metro = new Metronome(),
    running = false,
    metroStart = 0,
    bpm = 100,
    taps = [],
    raf = null;
  const piano = new PianoSampler();
  const voices = new Map(),
    held = new Map(),
    requests = new Map();
  let noteSerial = 0;
  const error = (e) => {
    $("lab-error").textContent =
      e.message ||
      "No se pudo iniciar el audio. Comprueba el volumen y vuelve a intentarlo.";
  };
  const safe =
    (fn) =>
    (...args) =>
      Promise.resolve()
        .then(() => fn(...args))
        .catch(error);
  async function ready() {
    audio ??= new AudioContext();
    await audio.resume();
    return audio;
  }
  function release(key) {
    requests.delete(key);
    const v = voices.get(key);
    if (!v) return;
    voices.delete(key);
    const t = audio.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setTargetAtTime(0, t, 0.035);
    try {
      v.o.stop(t + 0.2);
    } catch {}
    for (const b of held.get(key) || []) b.classList.remove("sounding");
    held.delete(key);
  }
  function stopNotes() {
    for (const key of new Set([...voices.keys(), ...requests.keys()]))
      release(key);
  }
  async function sound(midi, key, duration = 0) {
    release(key);
    const token = ++noteSerial;
    requests.set(key, token);
    const a = await ready();
    if (requests.get(key) !== token || !lab.open || document.hidden) return;
    const g = a.createGain();
    const o =
      $("lab-tone").value === "piano"
        ? await piano.createVoice(a, midi)
        : a.createOscillator();
    if (requests.get(key) !== token || !lab.open || document.hidden) {
      o.disconnect();
      return;
    }
    if ($("lab-tone").value !== "piano") {
      o.type = $("lab-tone").value;
      o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    }

    const volume = Number($("lab-volume").value) / 100;
    g.gain.setValueAtTime(0, a.currentTime);
    g.gain.linearRampToValueAtTime(volume * 0.15, a.currentTime + 0.012);
    o.connect(g);
    g.connect(a.destination);
    o.start();
    const voice = { o, g };
    voices.set(key, voice);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
      if (voices.get(key) === voice) voices.delete(key);
    };
    const targets = [...lab.querySelectorAll(`[data-midi="${midi}"]`)];
    for (const b of targets) b.classList.add("sounding");
    held.set(key, targets);
    setTimeout(() => {
      if (voices.get(key) === voice) release(key);
    }, duration || 12000);
    $("lab-piano-status").textContent = noteName(midi);
  }
  function beat() {
    if (!running || !audio) return;
    const phase =
      Math.floor(
        (Math.max(0, audio.currentTime - metroStart) *
          bpm *
          Number($("lab-rate").value)) /
          60,
      ) % Number($("lab-beats").value);
    [...$("lab-beats-display").children].forEach((n, i) =>
      n.classList.toggle("lit", i === phase),
    );
    raf = requestAnimationFrame(beat);
  }
  function stopMetro() {
    running = false;
    metro.stop();
    cancelAnimationFrame(raf);
    $("lab-metro-play").textContent = "Iniciar metrónomo";
    $("lab-metro-play").setAttribute("aria-pressed", "false");
    for (const b of $("lab-beats-display").children) b.classList.remove("lit");
  }
  function restart() {
    metro.stop();
    cancelAnimationFrame(raf);
    $("lab-beats-display").replaceChildren(
      ...Array.from({ length: Number($("lab-beats").value) }, () =>
        make("span"),
      ),
    );
    $("lab-bpm-display").value = String(
      Math.round(bpm * Number($("lab-rate").value)),
    );
    if (running) {
      metro.start(
        audio,
        bpm * Number($("lab-rate").value),
        Number($("lab-beats").value),
        Number($("lab-sub").value),
      );
      metroStart = audio.currentTime + 0.05;
      beat();
    }
  }
  $("lab-metro-play").onclick = safe(async () => {
    if (running) {
      stopMetro();
      return;
    }
    await ready();
    if (!lab.open) return;
    running = true;
    $("lab-metro-play").textContent = "Detener metrónomo";
    $("lab-metro-play").setAttribute("aria-pressed", "true");
    restart();
  });
  for (const id of ["lab-bpm", "lab-beats", "lab-rate", "lab-sub"])
    $(id).onchange = () => {
      bpm = Math.round(
        Math.max(30, Math.min(300, Number($("lab-bpm").value) || 100)),
      );
      $("lab-bpm").value = bpm;
      restart();
    };
  $("lab-tap").onclick = () => {
    const t = performance.now();
    taps = taps
      .filter((v) => t - v < 4000)
      .concat(t)
      .slice(-8);
    if (taps.length > 1) {
      bpm = Math.round(
        Math.max(
          30,
          Math.min(300, (60000 * (taps.length - 1)) / (taps.at(-1) - taps[0])),
        ),
      );
      $("lab-bpm").value = bpm;
      restart();
    }
  };
  $("lab-song-tempo").onclick = () => {
    const song = ctx.current();
    if (!song || (!song.bpmManual && !song.analysis?.bpm)) {
      $("lab-metro-status").textContent =
        "Importa y analiza un audio en Practicar para usar su tempo.";
      return;
    }
    bpm = ctx.settings().bpm;
    $("lab-bpm").value = bpm;
    restart();
    $("lab-metro-status").textContent =
      `Tempo del audio: ${bpm} BPM. Este metrónomo es independiente; usa Click para sincronizar con la canción.`;
  };
  function keyboard(root, start, end, selected = []) {
    root.replaceChildren();
    const whites = [];
    for (let n = start; n <= end; n++)
      if (!NOTES[n % 12].includes("#")) whites.push(n);
    root.style.setProperty("--white-count", whites.length);
    let white = 0;
    for (let n = start; n <= end; n++) {
      const black = NOTES[n % 12].includes("#"),
        button = make(
          "button",
          noteName(n),
          black ? "piano-key black" : "piano-key white",
        );
      button.type = "button";
      button.dataset.midi = n;
      button.setAttribute("aria-label", noteName(n));
      button.setAttribute("aria-pressed", String(selected.includes(n)));
      if (black)
        button.style.left = `${((white - 0.31) * 100) / whites.length}%`;
      else white++;
      button.onpointerdown = safe(async (e) => {
        e.preventDefault();
        button.setPointerCapture?.(e.pointerId);
        await sound(n, "pointer-" + e.pointerId);
      });
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
        button.addEventListener(event, (e) =>
          release("pointer-" + e.pointerId),
        );
      button.onclick = (e) => {
        if (e.detail === 0) safe(() => sound(n, "accessible-" + n, 650))();
      };
      root.append(button);
    }
  }
  function drawPiano() {
    stopNotes();
    const start = (Number($("lab-octave").value) + 1) * 12;
    keyboard($("lab-keyboard"), start, start + 24);
  }
  $("lab-octave").onchange = drawPiano;
  const keymap = [
    "a",
    "w",
    "s",
    "e",
    "d",
    "f",
    "t",
    "g",
    "y",
    "h",
    "u",
    "j",
    "k",
  ];
  document.addEventListener("keydown", (e) => {
    if (
      !lab.open ||
      $("lab-piano").hidden ||
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.isContentEditable ||
      /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
    )
      return;
    const n = keymap.indexOf(e.key.toLowerCase());
    if (n < 0) return;
    e.preventDefault();
    safe(() =>
      sound((Number($("lab-octave").value) + 1) * 12 + n, "key-" + e.code),
    )();
  });
  document.addEventListener("keyup", (e) => release("key-" + e.code));
  for (const id of ["lab-root", "lab-scale-root"])
    KEY_ROOTS.forEach((n) => {
      const o = make("option", n);
      o.value = n;
      $(id).append(o);
    });
  for (const [id, t] of Object.entries(CHORD_TYPES)) {
    const o = make("option", t.name);
    o.value = id;
    $("lab-quality").append(o);
  }
  $("lab-quality").value = "major";
  function selectedNotes() {
    return chordNotes(
      notePC($("lab-root").value),
      $("lab-quality").value,
      Number($("lab-inversion").value) || 0,
      Number($("lab-chord-octave").value) || 4,
    );
  }
  function renderChord(reset = false) {
    if (reset) {
      $("lab-inversion").replaceChildren();
      CHORD_TYPES[$("lab-quality").value].intervals.forEach((_, i) => {
        const o = make("option", i ? `${i}.ª inversión` : "Estado fundamental");
        o.value = i;
        $("lab-inversion").append(o);
      });
    }
    const notes = selectedNotes();
    $("lab-chord-name").value = chordLabel(chordName(
      notePC($("lab-root").value),
      $("lab-quality").value,
      Number($("lab-inversion").value),
    ), {key:$("lab-root").value});
    $("lab-chord-notes").textContent = notes.map(n=>chordLabel(noteName(n),{key:$("lab-root").value})).join(" · ");
    keyboard(
      $("lab-chord-keyboard"),
      Math.floor(notes[0] / 12) * 12,
      Math.ceil((notes.at(-1) + 1) / 12) * 12,
      notes,
    );
  }
  $("lab-root").onchange = () => {
    renderChord();
    renderLibrary();
  };
  $("lab-quality").onchange = () => renderChord(true);
  $("lab-inversion").onchange = () => renderChord();
  $("lab-chord-octave").onchange = () => {
    stopNotes();
    renderChord();
  };
  let sequence = 0;
  async function playChord(arpeggio = false) {
    stopNotes();
    const token = ++sequence;
    for (const [i, n] of selectedNotes().entries()) {
      if (arpeggio) await new Promise((r) => setTimeout(r, i ? 150 : 0));
      if (token !== sequence || !lab.open || $("lab-chords").hidden) return;
      await sound(n, "chord-" + n, arpeggio ? 900 : 1400);
    }
  }
  $("lab-play-chord").onclick = safe(() => playChord());
  $("lab-play-arpeggio").onclick = safe(() => playChord(true));
  async function copyText(text, status) {
    try {
      await navigator.clipboard.writeText(text);
      $(status).textContent = "Copiado.";
    } catch {
      $(status).textContent =
        "El navegador no permitió copiar. Selecciona el texto y usa Copiar en el menú del dispositivo.";
    }
  }
  $("lab-copy-chord").onclick = () =>
    copyText($("lab-chord-name").value, "lab-chord-status");
  function renderLibrary() {
    $("lab-chord-library").replaceChildren();
    const root = notePC($("lab-root").value);
    for (const [id, t] of Object.entries(CHORD_TYPES)) {
      const b = make("button");
      b.append(make("strong", chordLabel(chordName(root, id), {key:$("lab-root").value})), make("small", t.name));
      b.onclick = () => {
        $("lab-quality").value = id;
        renderChord(true);
        $("lab-chord-name").scrollIntoView({ block: "nearest" });
      };
      $("lab-chord-library").append(b);
    }
  }
  $("lab-scale-mode").replaceChildren(
    ...Object.entries(SCALE_MODES).map(([id, mode]) => {
      const o = make("option", mode.name);
      o.value = id;
      return o;
    }),
  );
  function renderScale() {
    $("lab-scale-notes").textContent = scaleNames(
      notePC($("lab-scale-root").value),
      $("lab-scale-mode").value,
      $("lab-scale-root").value,
    ).join(" · ");
    $("lab-scale").replaceChildren();
    for (const item of scaleChords(
      notePC($("lab-scale-root").value),
      $("lab-scale-mode").value,
      $("lab-scale-harmony").value,
      $("lab-scale-root").value,
    )) {
      const b = make("button");
      b.append(make("small", item.degree), make("strong", item.name));
      b.onclick = () => {
        $("lab-root").value = /^([A-G](?:#|b)?)/.exec(item.name)?.[1] || NOTES[item.root];
        $("lab-quality").value = item.type;
        renderChord(true);
        renderLibrary();
      };
      $("lab-scale").append(b);
    }
  }
  for (const id of ["lab-scale-root", "lab-scale-mode", "lab-scale-harmony"])
    $(id).onchange = renderScale;
  for (const b of lab.querySelectorAll("[data-lab]"))
    b.onclick = () => {
      stopMetro();
      stopNotes();
      sequence++;
      for (const other of lab.querySelectorAll("[data-lab]")) {
        const selected = other === b;
        other.setAttribute("aria-pressed", String(selected));
        $("lab-" + other.dataset.lab).hidden = !selected;
      }
    };
  function stopAll() {
    stopMetro();
    stopNotes();
    sequence++;
  }
  new MutationObserver(() => {
    if (!lab.open) stopAll();
  }).observe(lab, { attributes: true, attributeFilter: ["open"] });
  window.addEventListener("blur", stopNotes);
  window.addEventListener("pagehide", stopAll);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
  });
  let resourceTab = "mine",
    catalog = [],
    catalogState = "loading";
  function renderLocal() {
    const root = $("resource-local-list"),
      query = $("resource-query").value.toLocaleLowerCase();
    root.replaceChildren();
    const songs = ctx
      .tracks()
      .filter((t) => t.chart?.document || t.chart?.text)
      .filter((t) => t.name.toLocaleLowerCase().includes(query));
    if (!songs.length) {
      root.append(
        make(
          "p",
          query
            ? "No hay charts con ese nombre."
            : "Tus charts aparecerán aquí al editar una canción en Chart Studio.",
          "resource-empty",
        ),
      );
      return;
    }
    for (const t of songs) {
      const row = make("article", undefined, "resource-row"),
        info = make("div");
      info.append(
        make("h4", t.name),
        make(
          "p",
          `${t.chart?.key || "Sin tonalidad"} · Chart editable · Guardado en este navegador`,
        ),
      );
      const b = make("button", "Abrir chart");
      b.onclick = async () => {
        b.disabled = true;
        try {
          await ctx.openTrack(t);
          resources.close();
          document.getElementById("chart-open").click();
        } catch (e) {
          $("resource-local-list").append(make("p", e.message));
        } finally {
          b.disabled = false;
        }
      };
      row.append(info, b);
      root.append(row);
    }
  }
  $("resource-query").oninput = renderLocal;
  function renderCatalog() {
    const root = $("resource-catalog");
    root.replaceChildren();
    if (catalogState !== "ready") {
      root.append(
        make(
          "p",
          catalogState === "loading"
            ? "Cargando publicaciones…"
            : "No se pudo cargar la colección. Comprueba tu conexión y vuelve a abrir la biblioteca.",
          "resource-empty",
        ),
      );
      return;
    }
    $("catalog-format-controls").querySelector("label").hidden =
      catalog.length === 0;
    $("catalog-filter-controls").hidden = catalog.length === 0;
    const items = filterCatalog(catalog, {
      format: $("resource-format").value,
      query: $("catalog-query").value,
      month: $("catalog-month").value,
    });
    if (!items.length) {
      root.append(make("div", undefined, "resource-empty"));
      root.firstChild.append(
        make(
          "h4",
          catalog.length
            ? "No hay publicaciones con estos filtros."
            : "La primera colección está en preparación.",
        ),
        make(
          "p",
          catalog.length
            ? "Prueba otro nombre, formato o mes."
            : "Aquí encontrarás las nuevas publicaciones, organizadas por canción, artista y tipo de chart. Tus charts personales ya están en Mis charts.",
        ),
      );
      return;
    }
    for (const x of items) {
      const row = make("article", undefined, "resource-row"),
        info = make("div");
      info.append(
        make(
          "small",
          x.format === "lead-sheet"
            ? "Lead sheet"
            : x.format === "full-chart"
              ? "Chart completo"
              : "Letra con acordes",
        ),
        make("h4", x.title),
        make(
          "p",
          [x.artist, x.key, x.instrumentation, x.difficulty, x.published]
            .filter(Boolean)
            .join(" · "),
        ),
      );
      const link = make("a", "Ver publicación");
      link.href = `#publication/${encodeURIComponent(x.id)}`;
      link.target = "_self";
      link.rel = "noopener noreferrer";
      row.append(info, link);
      root.append(row);
    }
  }
  let catalogRequest = 0;
  async function loadCatalog() {
    const request = ++catalogRequest;
    catalogState = "loading";
    renderCatalog();
    try {
      const r = await fetch("./content/catalog.json", { cache: "no-cache" });
      if (!r.ok) throw Error();
      const text = await r.text();
      if (text.length > 1000000) throw Error();
      catalog = readCatalog(JSON.parse(text), location.href);
      const selectedMonth = $("catalog-month").value;
      $("catalog-month").replaceChildren();
      for (const month of [
        "all",
        ...new Set(
          catalog.map((x) => x.published?.slice(0, 7)).filter(Boolean),
        ),
      ]) {
        const o = make("option", month === "all" ? "Todos los meses" : month);
        o.value = month;
        $("catalog-month").append(o);
      }
      if (
        [...$("catalog-month").options].some((o) => o.value === selectedMonth)
      )
        $("catalog-month").value = selectedMonth;
      if (request !== catalogRequest) return;
      catalogState = "ready";
    } catch {
      catalogState = "error";
    }
    renderCatalog();
  }
  $("resource-format").onchange = renderCatalog;
  $("catalog-query").oninput = renderCatalog;
  $("catalog-month").onchange = renderCatalog;
  for (const b of resources.querySelectorAll("[data-resource]"))
    b.onclick = () => {
      resourceTab = b.dataset.resource;
      resources.dataset.section = resourceTab;
      $("resources-heading").textContent =
        resourceTab === "services"
          ? "Charts para tu equipo"
          : "Biblioteca de recursos";
      if (resourceTab === "services") {
        $("resources-heading").tabIndex = -1;
        $("resources-heading").focus();
      }
      for (const other of resources.querySelectorAll("[data-resource]")) {
        other.setAttribute("aria-pressed", String(other === b));
        $("resource-" + other.dataset.resource).hidden = other !== b;
      }
      if (resourceTab === "mine") renderLocal();
      if (resourceTab === "editions") loadCatalog();
    };
  $("service-form").onsubmit = (e) => {
    e.preventDefault();
    const tier = document.querySelector('input[name="service"]:checked').value;
    let ref = $("service-reference").value.trim();
    if (ref) {
      try {
        const u = new URL(ref);
        if (!["https:", "http:"].includes(u.protocol)) throw Error();
      } catch {
        $("service-status").textContent =
          "La referencia debe ser un enlace http o https válido.";
        return;
      }
    }
    $("service-summary").value =
      `Solicitud de transcripción · WorshipStudioLab\n${tier === "full" ? "Chart Profesional · USD 19,99" : "Letra con acordes · USD 4,99"}\nCanción: ${$("service-song").value.trim()}\nArtista: ${$("service-artist").value.trim()}\nReferencia: ${ref || "Por facilitar"}\nDetalles: ${$("service-notes").value.trim() || "Por confirmar"}\n\nAlcance, entrega y contratación pendientes de confirmación. No se ha enviado ni cobrado esta solicitud.`;
    $("service-result").hidden = false;
    $("service-summary").focus();
    $("service-status").textContent =
      "Resumen listo. Puedes copiarlo o descargarlo.";
    renderCheckout(tier);
  };
  $("service-copy").onclick = () =>
    copyText($("service-summary").value, "service-status");
  $("service-download").onclick = () =>
    ctx.download(
      new Blob([$("service-summary").value], {
        type: "text/plain;charset=utf-8",
      }),
      "WorshipStudioLab-solicitud.txt",
    );
  let commerce = null;
  const checkout = make("section", undefined, "service-checkout");
  checkout.setAttribute("aria-label", "Contratación externa");
  $("service-result").append(checkout);
  function renderCheckout(tier) {
    checkout.replaceChildren();
    const url = tier === "full" ? commerce?.fullURL : commerce?.basicURL;
    if (url) {
      const a = make("a", "Abrir encargo en Gumroad", "site-button primary");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      checkout.append(
        a,
        make(
          "p",
          "Revisa allí el alcance, el anticipo y la entrega antes de contratar. El pago se realiza en Gumroad; este resumen todavía no se ha enviado.",
          "small-note",
        ),
      );
    } else
      checkout.append(
        make(
          "p",
          "El pago estará disponible aquí cuando se habilite la contratación.",
          "small-note",
        ),
      );
    if (commerce?.supportEmail) {
      const a = make("a", "Contactar con soporte");
      a.href = `mailto:${commerce.supportEmail}`;
      checkout.append(a);
    }
  }
  loadCommerce()
    .then((x) => {
      if (x) commerce = commerceSettings(x);
    })
    .catch(() => {});
  drawPiano();
  renderChord(true);
  renderLibrary();
  renderScale();
  restart();
  return { stopAll, renderLocal };
}
