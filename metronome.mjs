import { Metronome } from "./practice-studio/audio.mjs";
const $ = (id) => document.getElementById(id),
  metro = new Metronome();
let ctx = null,
  running = false,
  bpm = 100,
  beats = 4,
  multiplier = 1,
  subdivisions = 1,
  taps = [],
  start = 0;
try {
  const saved = JSON.parse(
    localStorage.getItem("schneider-metronome-v2") || "{}",
  );
  bpm = Math.min(300, Math.max(30, Number(saved.bpm) || 100));
  beats = Math.min(12, Math.max(1, Number(saved.beats) || 4));
  multiplier = [0.5, 1, 2].includes(saved.multiplier) ? saved.multiplier : 1;
  subdivisions = [1, 2, 3, 4].includes(saved.subdivisions)
    ? saved.subdivisions
    : 1;
} catch {}
function render() {
  $("bpm").value = bpm;
  $("bpm-range").value = bpm;
  $("number").textContent = bpm;
  $("beats").value = beats;
  $("division").value = multiplier;
  $("subdivision").value = subdivisions;
  $("start").textContent = running ? "Pausar" : "Reproducir";
  $("effective").textContent =
    `${Math.round(bpm * multiplier)} pulsos por minuto`;
  localStorage.setItem(
    "schneider-metronome-v2",
    JSON.stringify({ bpm, beats, multiplier, subdivisions }),
  );
  $("lights").replaceChildren();
  for (let i = 0; i < beats; i++) {
    const light = document.createElement("span");
    light.className = "beat-light";
    $("lights").append(light);
  }
}
function restart() {
  metro.stop();
  if (running) {
    metro.start(ctx, bpm * multiplier, beats, subdivisions);
    start = ctx.currentTime + 0.05;
  }
  render();
}
$("start").onclick = async () => {
  try {
    ctx ??= new AudioContext();
    await ctx.resume();
    running = !running;
    restart();
  } catch (e) {
    $("error").textContent = e.message;
  }
};
for (const id of ["bpm", "bpm-range"])
  $(id).oninput = (e) => {
    bpm = Math.round(
      Math.min(300, Math.max(30, Number(e.target.value) || 100)),
    );
    restart();
  };
$("beats").onchange = (e) => {
  beats = Math.round(Math.min(12, Math.max(1, Number(e.target.value) || 4)));
  restart();
};
$("subdivision").onchange = (e) => {
  subdivisions = Number(e.target.value);
  restart();
};
$("division").onchange = (e) => {
  multiplier = Number(e.target.value);
  restart();
};
$("tap").onclick = () => {
  const now = performance.now();
  taps = taps.filter((t) => now - t < 4000);
  taps.push(now);
  if (taps.length > 8) taps.shift();
  if (taps.length > 1) {
    bpm = Math.min(
      300,
      Math.max(
        30,
        Math.round(60000 / ((taps.at(-1) - taps[0]) / (taps.length - 1))),
      ),
    );
    restart();
  }
};
$("minus").onclick = () => {
  bpm = Math.max(30, bpm - 1);
  restart();
};
$("plus").onclick = () => {
  bpm = Math.min(300, bpm + 1);
  restart();
};
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !/INPUT|BUTTON|SELECT/.test(e.target.tagName)) {
    e.preventDefault();
    $("start").click();
  }
});
window.addEventListener("pagehide", () => metro.stop());
function frame() {
  if (running && ctx) {
    const phase =
      (Math.max(0, ctx.currentTime - start) * bpm * multiplier) / 60;
    const beat = Math.floor(phase) % beats;
    $("pendulum").style.transform =
      `rotate(${Math.cos(phase * Math.PI) * 30}deg)`;
    [...$("lights").children].forEach((n, i) =>
      n.classList.toggle("lit", i === beat),
    );
  } else [...$("lights").children].forEach((n) => n.classList.remove("lit"));
  requestAnimationFrame(frame);
}
render();
frame();
