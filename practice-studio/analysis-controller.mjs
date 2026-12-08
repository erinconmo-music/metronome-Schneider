// Browser worker orchestration: cancellation is tied to the selected track.
export function setupSongAnalysis(ctx) {
  let worker = null,
    serial = 0;
  const $ = (id) => document.getElementById(id);
  const show = (message, percent = null) => {
    $("audio-analysis-status").textContent = message;
    $("audio-analysis-progress").hidden = percent === null;
    if (percent !== null) $("audio-analysis-progress").value = percent;
  };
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
    worker?.terminate();
    worker = null;
  }
  function analyze(force = false) {
    cancel();
    const track = ctx.current,
      buffer = ctx.engine.buffer;
    if (!track || !buffer) return;
    if (
      !force &&
      track.analysis?.source === "browser-v1" &&
      track.analysis.status === "ready"
    ) {
      if (!track.bpmManual && track.analysis.bpm)
        ctx.applyTempo(track.analysis.bpm, track.analysis.offset || 0);
      if (
        track.analysis.key &&
        track.chart &&
        track.chart.keySource !== "manual"
      ) {
        track.chart.key = track.analysis.key;
        track.chart.keySource = "analysis";
      }
      renderChoices(track.analysis);
      ctx.refresh();
      show(
        track.analysis.bpm
          ? `Análisis guardado · ${track.analysis.chords?.length || 0} cambios de acorde`
          : "Tempo no concluyente · ajusta BPM o usa Tap",
      );
      return;
    }
    const id = serial,
      revision = ctx.tempoRevision;
    track.analysis = {
      ...(track.analysis || {}),
      status: "running",
      source: "browser-v1",
    };
    renderChoices(null);
    show("Preparando análisis local…", 0);
    ctx.refresh();
    try {
      const stride = Math.max(1, Math.ceil(buffer.sampleRate / 11025)),
        rate = buffer.sampleRate / stride;
      const samples = new Float32Array(Math.ceil(buffer.length / stride));
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) =>
        buffer.getChannelData(c),
      );
      for (let i = 0; i < samples.length; i++) {
        let sum = 0,
          count = 0;
        for (
          let j = i * stride;
          j < Math.min(buffer.length, (i + 1) * stride);
          j++
        ) {
          // Equal-power energy is not used here: preserve actual mixture phase.
          for (const channel of channels) {
            sum += channel[j];
            count++;
          }
        }
        samples[i] = count ? sum / count : 0;
      }
      worker = new Worker(
        new URL("./song-analysis-worker.mjs?v=3.5.0", import.meta.url),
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
            `Analizando ${data.progress.stage === "tempo" ? "tempo" : data.progress.stage === "harmony" ? "armonía" : "audio"}…`,
            data.progress.percent,
          );
          return;
        }
        if (data.error) {
          fail(data.error);
          return;
        }
        if (!data.result) return;
        const result = data.result;
        track.analysis = { ...result, status: "ready", source: "browser-v1" };
        renderChoices(result);
        if (revision === ctx.tempoRevision && !track.bpmManual && result.bpm) {
          ctx.applyTempo(result.bpm, result.offset || 0);
        }
        if (result.key && track.chart?.keySource !== "manual" && track.chart) {
          track.chart.key = result.key;
          track.chart.keySource = "analysis";
        }
        show(
          result.bpm
            ? `Tempo estimado ${result.bpm} BPM · ${result.chords.length} cambios de acorde · revisa el resultado`
            : "Tempo no concluyente. Ajusta BPM o usa Tap.",
        );
        $("reanalyze-audio").disabled = false;
        ctx.save();
        ctx.refresh();
        ctx.onResult?.(result);
        cancel();
      };
      $("reanalyze-audio").disabled = true;
      worker.postMessage({ id, samples, sampleRate: rate }, [samples.buffer]);
    } catch (error) {
      track.analysis.status = "error";
      show("Análisis no disponible: " + error.message);
      $("reanalyze-audio").disabled = false;
      ctx.refresh();
      cancel();
    }
  }
  $("reanalyze-audio").onclick = () => analyze(true);
  window.addEventListener("pagehide", cancel);
  return { analyze, cancel };
}
