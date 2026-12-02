// Product preview only. This static build has no paid entitlement service.
export const isTrialPath = (path) => /(?:^|\/)trial\.html$/.test(path);
export const canAddSong = (count, trial) => !trial || count < 1;
export const trial =
  typeof location !== "undefined" && isTrialPath(location.pathname);
export const libraryName = trial
  ? "schneider-practice-trial-v1"
  : "schneider-practice-v1";
export function updateEdition() {
  document.body.classList.toggle("trial-edition", trial);
  const badge = document.getElementById("edition-badge");
  badge.textContent = trial
    ? "PRUEBA · 1 canción"
    : "FULL · evaluación abierta";
  const roots = document.querySelectorAll(
    ".controls-grid, .loop-panel, .mixer, .transport, .marks-panel, #export-dialog",
  );
  for (const control of document.querySelectorAll(
    ".dialog-transport button,#chart-audio-link",
  )) {
    if (trial) {
      control.disabled = true;
      control.title = "Reproducción y vínculo al audio disponibles en Full.";
    }
  }
  for (const root of roots)
    for (const control of root.querySelectorAll(
      "button,input,select,textarea",
    )) {
      if (control.hasAttribute("data-close")) continue;
      control.dataset.audioEdit = "";
      if (trial) {
        control.disabled = true;
        control.title =
          "Disponible en Full. Puedes explorar la onda y Chart Studio en Prueba.";
      }
    }
}
