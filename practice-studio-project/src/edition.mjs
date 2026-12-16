import { getCloud, accountAccess } from "./cloud.mjs";
// Online plans are administrator-assigned. Payments do not grant them automatically.
export const isTrialPath = (path) => /(?:^|\/)trial\.html$/.test(path);
export const canAddSong = (count, trial) => !trial || count < 1;
export let trial =
  typeof location !== "undefined" && isTrialPath(location.pathname);
export let libraryName = trial
  ? "wls-lyrics-pilot-trial-v1"
  : "wls-lyrics-pilot-v1";
export let onlineEdition = false;
export async function configureEdition() {
  try {
    const cloud = await getCloud();
    if (!cloud) return;
    onlineEdition = true;
    const account = await accountAccess(cloud.client);
    const m = account?.member;
    trial =
      isTrialPath(location.pathname) ||
      !(m?.active && (m.role === "admin" || m.plan === "full"));
    libraryName = "wls-lyrics-pilot-online-" + (account?.user?.id || "guest") + "-v1";
  } catch {
    onlineEdition = true;
    trial = true;
    libraryName = "wls-lyrics-pilot-online-guest-v1";
  }
}
export function updateEdition() {
  document.body.classList.toggle("trial-edition", trial);
  const badge = document.getElementById("edition-badge");
  badge.textContent = trial
    ? "PRUEBA · 1 canción"
    : onlineEdition
      ? "FULL · tu cuenta"
      : "WLS · Piloto letra + acordes";
  if (onlineEdition) {
    badge.href = "./account.html";
    const a = document.querySelector("#trial-notice a");
    if (a) {
      a.href = "./account.html";
      a.textContent = "Ver mi acceso";
    }
  }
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
