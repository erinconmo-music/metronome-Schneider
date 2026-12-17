import {preferredKey} from "./chart-format.mjs";
import { prepareAnalysisPCM } from "./analysis-pcm.mjs";
import { LV_SOURCE, preserveCorrections } from "./lv-chord-adapter.mjs";
// Browser worker orchestration: cancellation is tied to the selected track.
export function setupSongAnalysis(ctx) {
  let worker = null,
    serial = 0,
    watchdog = null;
  const $ = (id) => document.getElementById(id);
  const show = (message, percent = null) => {
    $("audio-analysis-status").textContent = message;
    $("audio-analysis-progress").hidden = percent === null;
    if (percent !== null) $("audio-analysis-progress").value = percent;
  };
  function summary(result) {
    const count = (result.chords || []).filter(
      (c) => c.chord && c.chord !== "N" && c.chord !== "N.C.",
    ).length;
    return `${count ? `${count} ${count === 1 ? "cambio" : "cambios"} de acorde ${count === 1 ? "listo" : "listos"}` : "No se identificaron acordes"}${result.key ? ` · tonalidad ${result.key}` : ""}${result.bpm ? ` · ${result.bpm} BPM` : " · tempo no concluyente"}${result.correctionsPreserved ? " · correcciones conservadas" : ""}. Escucha y revisa.`;
  }
  function renderChoices(result) {
    const root = $("tempo-candidates");
    root.replaceChildren();
    for (const item of result?.alternatives || []) {
      if (item.bpm === result.bpm) continue;
      const button = document.createElement("button");
      button.textContent = `Usar ${item.bpm} BPM`;
      button.title = "Alternativa de pulso: mitad o doble de la estimación";
      button.disabled = !!ctx.trial;
      button.onclick = () => ctx.chooseTempo(item.bpm);
      root.append(button);
    }
  }
  function cancel() {
    serial++;
    clearTimeout(watchdog);
    watchdog = null;
    worker?.terminate();
    worker = null;
    $("reanalyze-audio").disabled = false;
    $("cancel-audio-analysis").hidden = true;
  }
  async function analyze(force = false) {
    cancel();
    const track = ctx.current,
      buffer = ctx.engine.buffer;
    if (!track || !buffer) return;
    if (
      !force &&
      track.analysis?.source === LV_SOURCE &&
      track.analysis.status === "ready" &&
      Array.isArray(track.analysis.chords)
    ) {
      if (!track.bpmManual && track.analysis.bpm)
        ctx.applyTempo(track.analysis.bpm, track.analysis.offset || 0);
      if (
        track.analysis.key &&
        track.chart &&
        track.chart.keySource !== "manual"
      ) {
        track.chart.key = preferredKey(track.analysis.key);
        track.chart.keySource = "analysis";
      }
      renderChoices(track.analysis);
      ctx.refresh();
      show("Análisis guardado · " + summary(track.analysis));
      return;
    }
    const id = serial,
      revision = ctx.tempoRevision;
    track.analysis = {
      ...(track.analysis?.source === LV_SOURCE ||
      track.analysis?.manualTimeline ||
      track.analysis?.chords?.some((c) => c.manual || c.timingEdited)
        ? track.analysis
        : {}),
      status: "running",
      source: LV_SOURCE,
    };
    renderChoices(null);
    show("Preparando análisis local…", 0);
    $("cancel-audio-analysis").hidden = false;
    ctx.refresh();
    try {
      const samples = await (ctx.preparePCM || prepareAnalysisPCM)(buffer);
      if (id !== serial || ctx.current?.id !== track.id) return;
      worker = new Worker(
        new URL("./song-analysis-worker.mjs", import.meta.url),
        { type: "module" },
      );
      const fail = (message) => {
        if (id !== serial || ctx.current?.id !== track.id) return;
        track.analysis.status = "error";
        show(message);
        $("reanalyze-audio").disabled = false;
        ctx.save();
        ctx.refresh();
        cancel();
      };
      watchdog = setTimeout(
        () =>
          fail(
            "El análisis tardó demasiado. Reintenta con esta pestaña abierta o usa un fragmento más corto.",
          ),
        ctx.timeoutMS ?? 600000,
      );
      watchdog.unref?.();
      worker.onerror = () =>
        fail(
          "No se pudo analizar en este navegador. Reintenta o ajusta BPM con Tap.",
        );
      worker.onmessage = (event) => {
        const data = event.data;
        if (id !== serial || data.id !== id || ctx.current?.id !== track.id)
          return;
        if (data.progress) {
          show(
            `${Math.round(data.progress.percent || 0)}% · ${{ tempo: "tempo", model: "cargando modelo", tuning: "afinación", cqt: "preparando armonía", inference: "reconociendo acordes", decoding: "ordenando cambios", complete: "listo" }[data.progress.stage] || "analizando"}…`,
            data.progress.percent,
          );
          return;
        }
        if (data.error) {
          fail(data.error);
          return;
        }
        if (!data.result) return;
        const result = preserveCorrections(track.analysis, data.result);
        track.analysis = { ...result, status: "ready", source: LV_SOURCE };
        renderChoices(result);
        if (revision === ctx.tempoRevision && !track.bpmManual && result.bpm) {
          ctx.applyTempo(result.bpm, result.offset || 0);
        }
        if (result.key && track.chart?.keySource !== "manual" && track.chart) {
          track.chart.key = preferredKey(result.key);
          track.chart.keySource = "analysis";
        }
        show(summary(result));
        $("reanalyze-audio").disabled = false;
        ctx.save();
        ctx.refresh();
        ctx.onResult?.(result);
        cancel();
      };
      $("reanalyze-audio").disabled = true;
      worker.postMessage(
        { id, samples, sampleRate: 22050, decodingPenalty: 30 },
        [samples.buffer],
      );
    } catch (error) {
      if (id !== serial || ctx.current?.id !== track.id) return;
      track.analysis.status = "error";
      show("Análisis no disponible: " + error.message);
      $("reanalyze-audio").disabled = false;
      ctx.refresh();
      cancel();
    }
  }
  $("cancel-audio-analysis").onclick = () => {
    const track = ctx.current;
    cancel();
    if (track?.analysis?.status === "running")
      track.analysis.status = "pending";
    show("Análisis detenido. Puedes volver a analizar cuando quieras.");
    ctx.save();
    ctx.refresh();
  };
  $("reanalyze-audio").onclick = () => analyze(true);
  window.addEventListener("pagehide", cancel);
  if (ctx.autoStart && ctx.current && ctx.engine.buffer) void analyze();
  return { analyze, cancel };
}
