const paths = {
  speed: "M4 17a9 9 0 1 1 16 0M12 12l5-5M5 17h14",
  pitch: "M9 3 7 21M17 3l-2 18M3 9h18M2 15h18",
  loop: "m17 3 4 4-4 4M3 11V7h18M7 21l-4-4 4-4m14 0v4H3",
  click: "M9 3h6l5 18H4ZM12 16l5-9M8 17h8",
  sound: "m4 9 5-4v14l-5-4H1V9Zm9-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16",
  chevron: "m7 9 5 5 5-5",
  undo: "M4 9h9a7 7 0 0 1 0 14M4 9l5-5M4 9l5 5",
  redo: "M20 9h-9a7 7 0 0 0 0 14m9-14-5-5m5 5-5 5",
  alignLeft: "M4 5h16M4 10h10M4 15h16M4 20h10",
  alignCenter: "M4 5h16M7 10h10M4 15h16M7 20h10",
  alignRight: "M4 5h16M10 10h10M4 15h16M10 20h10",
  alignFull: "M4 5h16M4 10h16M4 15h16M4 20h16",
  play: "m9 5 11 7-11 7Z",
  pause: "M8 5v14M16 5v14",
  stop: "M6 6h12v12H6Z",
  back: "m10 6-6 6 6 6M5 12h10a5 5 0 0 1 0 10",
  forward: "m14 6 6 6-6 6M19 12h-10a5 5 0 0 0 0 10",
  library: "M4 5h16M4 12h16M4 19h16",
  close: "m6 6 12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  download: "M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4",
  music:
    "M9 18V5l11-2v13M9 8l11-2M9 18c0 2-6 3-6 0s6-2 6 0m11-2c0 2-6 3-6 0s6-2 6 0",
};
export function icon(name) {
  const ns = "http://www.w3.org/2000/svg",
    svg = document.createElementNS(ns, "svg"),
    p = document.createElementNS(ns, "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", "ui-icon");
  p.setAttribute("d", paths[name] || paths.music);
  svg.append(p);
  return svg;
}
const el = (tag, text, className) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (className) n.className = className;
  return n;
};
export function setupStudioShell({ onVocalOpen = () => {} } = {}) {
  const $ = (id) => document.getElementById(id);
  if (document.body.classList.contains("studio-shell")) return { refresh() {} };
  document.body.classList.add("studio-shell");
  for (const [selector, label] of [
    [".controls-grid > .panel:first-child", "Tempo"],
    [".controls-grid > .panel:nth-child(2)", "Afinación"],
    [".loop-panel", "Bucle A–B"],
    [".mixer", "Mezcla y metrónomo"],
  ]) {
    const panel = document.querySelector(selector);
    if (!panel || panel.parentElement.classList.contains("control-disclosure"))
      continue;
    const details = el("details", undefined, "control-disclosure"),
      summary = el("summary", label);
    panel.before(details);
    details.append(summary, panel);
  }

  const header = document.querySelector("body > header"),
    nav = header.querySelector("nav");
  header.querySelector(".private")?.remove();
  const brand = header.querySelector(".brand");
  const logo = document.createElement("img");
  logo.src = "./brand.svg";
  logo.alt = "";
  logo.width = 34;
  logo.height = 34;
  brand.querySelector(".logo")?.replaceChildren(logo);
  brand.setAttribute("aria-label", "WorshipStudioLab inicio");
  const word = brand.lastElementChild;
  word.replaceChildren(document.createTextNode("WorshipStudioLab"));
  const libraryButton = el("button", undefined, "library-toggle");
  libraryButton.type = "button";
  libraryButton.id = "library-toggle";
  libraryButton.title = "Mostrar u ocultar biblioteca";
  libraryButton.setAttribute("aria-label", "Mis audios");
  libraryButton.setAttribute("aria-controls", "studio-library");
  libraryButton.append(icon("library"));
  header.prepend(libraryButton);
  const practice = el("button", "Practicar", "workspace-tab");
  practice.id = "practice-view";
  practice.type = "button";
  const chart = $("chart-open"),
    vocal = $("openVocal"),
    help = $("help"),
    external = nav.querySelector("a");
  chart.classList.add("workspace-tab");
  vocal.classList.add("workspace-tab");
  chart.textContent = "Chart Studio";
  vocal.textContent = "Registro vocal";
  const more = el("details", undefined, "app-menu"),
    summary = el("summary", "Ayuda");
  summary.title = "Guía y herramientas";
  const menu = el("div", undefined, "app-menu-body");
  menu.append(help);
  const credits=el("a","Créditos y licencias");credits.href="./licenses.html";menu.append(credits);
  if (external) menu.append(external);
  menu.append($("edition-badge"));
  more.append(summary, menu);
  nav.replaceChildren(
    ...[practice, chart, $("lab-open"), $("resources-open"), vocal].filter(
      Boolean,
    ),
  );
  header.append(more);
  const chartActions = document.querySelector(".chart-actions"),
    downloadMenu = el("details", undefined, "chart-download-menu"),
    downloadSummary = el("summary", "Descargar"),
    downloadBody = el("div", undefined, "chart-download-options");
  downloadBody.append($("chart-download"), $("chart-word"), $("chart-print"));
  downloadMenu.append(downloadSummary, downloadBody);
  chartActions.querySelector(".file-button").after(downloadMenu);
  const closeWorkspace = () => {
    for (const d of document.querySelectorAll(
      "#chart-dialog[open],#vocal-dialog[open],#lab-dialog[open],#resources-dialog[open]",
    ))
      d.close();
  };
  practice.onclick = closeWorkspace;
  for (const [b, id] of [
    [chart, "chart-dialog"],
    [vocal, "vocal-dialog"],
    [$("lab-open"), "lab-dialog"],
    [$("resources-open"), "resources-dialog"],
  ]) {
    if (!b) continue;
    const previous = b.onclick;
    b.onclick = (...args) => {
      for (const d of document.querySelectorAll(
        "#chart-dialog[open],#vocal-dialog[open],#lab-dialog[open],#resources-dialog[open]",
      ))
        if (d.id !== id) d.close();
      if (id !== "chart-dialog") onVocalOpen();
      return previous?.(...args);
    };
  }
  const syncWorkspace = () => {
    const mode =
      document.body.dataset.site === "home"
        ? "home"
        : document.body.dataset.site === "library"
          ? "resources"
          : $("lab-dialog")?.open
            ? "lab"
            : $("resources-dialog")?.open
              ? "resources"
              : $("vocal-dialog")?.open
                ? "voice"
                : $("chart-dialog")?.open
                  ? "chart"
                  : "practice";
    document.body.dataset.workspace = mode;
    const sidebar = document.querySelector(".library");
    if (sidebar)
      sidebar.inert =
        mode !== "practice" || document.body.dataset.library === "closed";
    practice.setAttribute("aria-pressed", String(mode === "practice"));
    chart.setAttribute("aria-pressed", String(mode === "chart"));
    vocal.setAttribute("aria-pressed", String(mode === "voice"));
    $("lab-open")?.setAttribute("aria-pressed", String(mode === "lab"));
    $("resources-open")?.setAttribute(
      "aria-pressed",
      String(mode === "resources"),
    );
  };
  const observer = new MutationObserver(syncWorkspace);
  for (const id of [
    "chart-dialog",
    "vocal-dialog",
    "lab-dialog",
    "resources-dialog",
  ])
    if ($(id)) {
      observer.observe($(id), { attributes: true, attributeFilter: ["open"] });
      $(id).addEventListener("close", syncWorkspace);
    }
  syncWorkspace();
  document.querySelector(".session-heading")?.remove();
  document.querySelectorAll(".eyebrow,.tool-tag").forEach((n) => n.remove());
  const main = document.querySelector("main"),
    heading = document.querySelector(".song-heading"),
    transport = document.querySelector(".transport"),
    toolbar = document.querySelector(".studio-toolbar");
  const facts = toolbar.querySelector(".song-facts");
  heading.append(facts);
  const harmonyAccess = el("div", undefined, "harmony-access");
  harmonyAccess.append(
    $("harmony-open"),
    $("reanalyze-audio"),
    $("cancel-audio-analysis"),
    $("audio-analysis-progress"),
    $("audio-analysis-status"),
  );

  $("dropzone").before(harmonyAccess);
  const analysis = el("details", undefined, "analysis-tools"),
    analysisSummary = el("summary", "Análisis");
  analysisSummary.title =
    "Resultados, alternativas de tempo y volver a analizar";
  analysis.append(analysisSummary);
  for (const n of [...toolbar.children]) {
    if (n.id || n.children.length || n.textContent.trim()) analysis.append(n);
  }
  toolbar.replaceChildren(analysis);
  heading.append(analysis);
  transport.append($("export-open"));
  heading.after(transport);
  const controls = document.querySelector(".controls-grid");
  transport.after(controls);
  const disclosures = [...document.querySelectorAll(".control-disclosure")];
  for (const [i, d] of disclosures.entries()) {
    d.dataset.control = ["tempo", "pitch", "loop", "sound"][i];
    if (i > 1) controls.append(d);
  }
  const sound = document.querySelector('[data-control="sound"]'),
    clickPanel = $("metro").closest("section"),
    click = el("details", undefined, "control-disclosure");
  click.dataset.control = "click";
  const effectivePulse = el("p", "Click a esta velocidad: ", "effective-pulse");
  effectivePulse.append($("bpm-effective"));
  clickPanel.querySelector(".bpm-row").after(effectivePulse);
  clickPanel.querySelector("small")?.remove();

  const clickExtras = $("clickRate").closest("section");
  if (clickExtras !== clickPanel) {
    clickPanel.append(...clickExtras.childNodes);
    clickExtras.remove();
  }

  click.append(el("summary", "Click"), clickPanel);
  controls.insertBefore(click, sound);
  const titles = {
    tempo: "Velocidad",
    pitch: "Afinación",
    loop: "Bucle",
    click: "Click",
    sound: "Sonido",
  };
  for (const d of controls.children) {
    const summary = d.querySelector("summary");
    summary.replaceChildren(
      icon(
        {
          tempo: "speed",
          pitch: "pitch",
          loop: "loop",
          click: "click",
          sound: "sound",
        }[d.dataset.control],
      ),
      el("span", titles[d.dataset.control], "control-name"),
      el("output", "—"),
      icon("chevron"),
    );
    summary.title = `Ajustar ${titles[d.dataset.control].toLowerCase()}`;
    summary.onclick = (event) => {
      event.preventDefault();
      d.open = !d.open;
    };
    const close = el("button", undefined, "close-control");
    close.type = "button";
    close.setAttribute(
      "aria-label",
      `Cerrar ajustes de ${titles[d.dataset.control].toLowerCase()}`,
    );
    close.title = "Cerrar ajustes";
    close.append(icon("close"));
    close.onclick = () => {
      d.open = false;
      summary.focus();
    };
    summary.nextElementSibling.prepend(close);

    d.addEventListener("toggle", () => {
      if (d.open)
        for (const other of controls.children)
          if (other !== d) other.open = false;
    });
  }
  const notes = $("notes").closest("label"),
    noteDetails = el("details", undefined, "track-notes");
  noteDetails.append(el("summary", "Notas de práctica"));
  notes.before(noteDetails);
  noteDetails.append(notes);
  const markHeading = document.querySelector(".marks-panel .panel-heading"),
    markerNav = document.querySelector(".marker-navigation");
  if (markerNav) markHeading.append(markerNav);
  const library = document.querySelector(".library");
  library.id = "studio-library";
  const scrim = el("button", undefined, "library-scrim");
  scrim.type = "button";
  scrim.tabIndex = -1;
  scrim.setAttribute("aria-label", "Cerrar biblioteca");
  scrim.hidden = true;
  document.body.append(scrim);
  let wide = window.innerWidth >= 1100;
  const setLibrary = (open) => {
    document.body.dataset.library = open ? "open" : "closed";
    libraryButton.setAttribute("aria-expanded", String(open));
    library.inert = !open;
    scrim.hidden = wide || !open;
  };
  setLibrary(wide);
  libraryButton.onclick = () => {
    closeWorkspace();
    setLibrary(document.body.dataset.library !== "open");
  };
  scrim.onclick = () => setLibrary(false);
  library.addEventListener("click", (e) => {
    if (!wide && e.target.closest(".track-main")) setLibrary(false);
  });
  window.addEventListener("resize", () => {
    const next = window.innerWidth >= 1100;
    if (next !== wide) {
      wide = next;
      setLibrary(wide);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      for (const d of controls.children) d.open = false;
      if (!wide) setLibrary(false);
    }
  });
  document.addEventListener("click", (e) => {
    if (!controls.contains(e.target))
      for (const d of controls.children) d.open = false;
    if (!more.contains(e.target)) more.open = false;
  });
  // Canvas navigation replaces the redundant third visible seek strip; its original contract remains for updates.
  $("seek").closest("label").hidden = true;
  $("seek").tabIndex = -1;
  const empty = $("empty-wave");
  empty.replaceChildren(
    icon("music"),
    el("h2", "Empieza con una canción"),
    el("p", "Importa tu audio para escuchar, ajustar y preparar tu chart."),
  );
  const emptyActions = el("div", undefined, "empty-actions"),
    importAudio = el("button", "Importar audio", "primary"),
    example = el("button", "Probar ejercicio");
  importAudio.onclick = () => $("files").click();
  example.onclick = () => $("exercise").click();
  emptyActions.append(importAudio, example);
  empty.append(emptyActions);
  document.querySelector(".overview-label").textContent = "Vista general";
  document.querySelector(".library-foot p")?.remove();
  const iconize = (id, name, label) => {
    const b = $(id);
    b.replaceChildren(icon(name));
    if (label) b.append(el("span", label));
    b.title = b.getAttribute("aria-label") || label;
  };
  iconize("back", "left", "5 s");
  iconize("forward", "right", "5 s");
  iconize("stop", "stop");
  $("stop").setAttribute("aria-label", "Detener");
  $("stop").title = "Detener y volver al inicio";
  $("export-open").textContent = "Descargar";
  $("export-open").prepend(icon("download"));
  $("add-mark").textContent = "Añadir marcador";
  $("add-mark").prepend(icon("plus"));
  for (const [id, label] of [
    ["title", "Importa una canción"],
    ["subtitle", "Tu audio, tu ritmo."],
  ])
    if (!document.body.classList.contains("has-track"))
      $(id).textContent = label;
  function refresh() {
    iconize(
      "play",
      $("play").getAttribute("aria-label") === "Pausar" ? "pause" : "play",
    );
    const value = {
      tempo: $("tempo-value").value + "%",
      pitch: $("pitch-value").value + " st",
      loop:
        $("loop").getAttribute("aria-pressed") === "true" ? "Activado" : "A–B",
      click:
        $("metro").getAttribute("aria-pressed") === "true"
          ? $("bpm-effective").value
          : "Apagado",
      sound: $("volume-value").value,
    };
    for (const d of controls.children)
      d.querySelector("summary output").textContent = value[d.dataset.control];
  }
  const closeIcons = () => {
    for (const b of document.querySelectorAll(
      "button.close,.track-delete,.mark>button:last-child",
    )) {
      if (!b.querySelector("svg")) b.replaceChildren(icon("close"));
    }
  };
  for (const [i, b] of [
    ...document.querySelectorAll(".marker-navigation button"),
  ].entries()) {
    b.setAttribute("aria-label", i ? "Marcador siguiente" : "Marcador anterior");
    b.replaceChildren(
      icon(i ? "right" : "left"),
      el("span", i ? "Siguiente" : "Anterior"),
    );
  }
  $("add-mark").title = "Añadir marcador en esta posición";
  const originalRefresh = refresh;
  refresh = function () {
    originalRefresh();
    closeIcons();
  };
  refresh();
  return { refresh };
}
