import { Engine, graph, renderAudio } from "./audio.mjs";
import { settings } from "./core.mjs";
const results = document.querySelector("#results"),
  status = document.querySelector("#status");
let passed = 0,
  failed = 0;
function assert(x, msg) {
  if (!x) throw new Error(msg);
}
async function test(name, fn) {
  const li = document.createElement("li");
  results.append(li);
  try {
    const detail = await fn();
    li.textContent = `PASS · ${name} · ${detail || ""}`;
    passed++;
  } catch (e) {
    li.textContent = `FAIL · ${name} · ${e.message}`;
    failed++;
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function frequency(buffer, c = 0) {
  const a = buffer.getChannelData(c),
    start = Math.floor(buffer.sampleRate * 0.5),
    end = Math.min(a.length, Math.floor(buffer.sampleRate * 1.5));
  let crosses = 0;
  for (let i = start; i < end - 1; i++)
    if (a[i] <= 0 && a[i + 1] > 0) crosses++;
  return crosses / ((end - start) / buffer.sampleRate);
}
function rms(buffer, c = 0) {
  const a = buffer.getChannelData(c);
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * a[i];
  return Math.sqrt(sum / a.length);
}
document.querySelector("#run").onclick = async () => {
  document.querySelector("#run").disabled = true;
  status.textContent = "En ejecución";
  const engine = new Engine();
  await engine.init();
  const ctx = engine.ctx,
    buffer = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const a = buffer.getChannelData(c);
    for (let i = 0; i < a.length; i++)
      a[i] =
        0.15 *
        Math.sin((2 * Math.PI * (c === 0 ? 440 : 660) * i) / ctx.sampleRate);
  }
  for (const [tempo, pitch, expected] of [
    [50, 0, 440],
    [150, 0, 440],
    [75, 12, 880],
    [125, -12, 220],
  ])
    await test(`tempo ${tempo}% / afinación ${pitch} st`, async () => {
      const out = await renderAudio(
        buffer,
        settings({ tempo, pitch, volume: 100 }, 3),
        0,
        3,
      );
      const f = frequency(out);
      assert(
        Math.abs(f - expected) < 12,
        `frecuencia ${f}, esperada ${expected}`,
      );
      assert(
        Math.abs(out.duration - 3 / (tempo / 100)) < 0.001,
        "duración incorrecta",
      );
      assert(rms(out) > 0.03, "salida silenciosa");
      return `${f.toFixed(1)} Hz, ${out.duration.toFixed(3)} s, RMS ${rms(out).toFixed(3)}`;
    });
  await test("Selección exportada A–B", async () => {
    const out = await renderAudio(buffer, settings({}, 3), 0.5, 1.5);
    assert(Math.abs(out.duration - 1) < 0.001, "duración");
    return out.duration + " s";
  });
  for (const [mode, expected] of [
    ["left", 440],
    ["right", 660],
  ])
    await test(`Ruta de canal ${mode}`, async () => {
      const out = await renderAudio(buffer, settings({ mode }, 3), 0, 3);
      assert(
        Math.abs(frequency(out, 0) - expected) < 10,
        "canal izquierdo incorrecto",
      );
      assert(
        Math.abs(frequency(out, 1) - expected) < 10,
        "canal derecho incorrecto",
      );
      return `${frequency(out, 0)} / ${frequency(out, 1)} Hz`;
    });
  await test("Cancelación central de señal mono", async () => {
    const mono = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    mono.copyToChannel(buffer.getChannelData(0).subarray(0, mono.length), 0);
    const out = await renderAudio(mono, settings({ mode: "center" }, 2), 0, 2);
    assert(rms(out) < 0.00001, "no cancela centro");
    return `RMS ${rms(out)}`;
  });
  await test("Ecualización y volumen producen cambios medibles", async () => {
    const a = await renderAudio(buffer, settings({ volume: 100 }, 3), 0, 3),
      b = await renderAudio(
        buffer,
        settings({ volume: 25, eq: [-12, -12, -12, -12, -12] }, 3),
        0,
        3,
      );
    assert(rms(b) < rms(a) * 0.3, "no se reduce nivel");
    return `${rms(a).toFixed(3)} a ${rms(b).toFixed(3)}`;
  });
  await test("Transporte: reproducción, pausa, búsqueda y bucle", async () => {
    engine.buffer = buffer;
    const s = settings({ tempo: 100, a: 0.3, b: 0.6, loop: true }, 3);
    engine.offset = 0.3;
    let wraps = 0;
    engine.onwrap = (n) => (wraps += n);
    await engine.play(s);
    await wait(1000);
    engine.tick();
    const p = engine.position();
    assert(p >= 0.3 && p < 0.6, "fuera del bucle");
    assert(wraps >= 2, "no contabiliza vueltas");
    engine.pause();
    const paused = engine.position();
    await wait(120);
    assert(engine.position() === paused, "pausa avanza");
    await engine.seek(0.4);
    assert(engine.position() === 0.4, "búsqueda incorrecta");
    return `${wraps} vueltas, posición ${p.toFixed(3)}`;
  });
  engine.pause();
  await ctx.close();
  status.textContent = `FINAL: ${passed} correctas · ${failed} fallidas`;
};
