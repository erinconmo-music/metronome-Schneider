import {decodeAdaptive} from "./chord-decoder.mjs";
import {verifiedBytes,parseJson} from "./vendor/lv-chordia/assets.js";
import {HEADS} from "./vendor/lv-chordia/artifacts.js";
import soxrFactory from "./vendor/wls-soxr/soxr-factory.mjs";
import { SOXR_SHA256 } from "./vendor/wls-soxr/identity.mjs";
import * as ort from "./vendor/ort/ort.wasm.min.mjs";
import { createLVChordia, ARTIFACTS } from "./vendor/lv-chordia/index.js";
import { estimateTempo } from "./song-analysis.mjs";
import {
  normalizeLVChords,
  estimateKeyFromChords,
  LV_SOURCE,
  LV_REVISION,
} from "./lv-chord-adapter.mjs";
ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;
ort.env.wasm.wasmPaths = new URL("./vendor/ort/", import.meta.url).href;
const artifacts = Object.fromEntries(
  Object.entries(ARTIFACTS).map(([name, asset]) => [
    name,
    {
      ...asset,
      url: new URL(
        "./vendor/lv-chordia/assets/" +
          (name === "model"
            ? "lv_chordia.onnx"
            : name === "chords"
              ? "chords.json"
              : "dsp/manifest.json"),
        import.meta.url,
      ).href,
    },
  ]),
);
let engine;
self.onmessage = async ({ data: { id, samples, sampleRate, decodingPenalty = 30 } }) => {
  const progress = (stage, percent) =>
    self.postMessage({ id, progress: { stage, percent } });
  try {
    if (
      !(samples instanceof Float32Array) ||
      sampleRate !== 22050 ||
      samples.length < sampleRate * 0.5 ||
      samples.length > sampleRate * 1800
    )
      throw Error("Usa audio de 0,5 segundos a 30 minutos.");
    let energy = 0;
    for (const n of samples) {
      if (!Number.isFinite(n))
        throw Error("El audio contiene muestras inválidas.");
      energy += n * n;
    }
    progress("tempo", 3);
    const tempo = estimateTempo(samples, sampleRate);
    // Silence is absence of evidence, never a default C chord or 100 BPM.
    if (Math.sqrt(energy / samples.length) < 0.0001) {
      self.postMessage({
        id,
        result: {
          ...tempo,
          chords: [],
          key: null,
          keyConfidence: null,
          source: LV_SOURCE,
          engine: "lv-chordia",
          modelRevision: LV_REVISION,
          duration: samples.length / sampleRate,
          estimated: true,
        },
      });
      return;
    }
    engine ||= createLVChordia({
      ort,
      artifacts,
      executionProviders: ["wasm"],
      soxrWasmSha256: SOXR_SHA256,
      soxrFactory: async options => { const m=await soxrFactory(options);m.AsciiToString=m.UTF8ToString;return m; },
    });
    const milestones = {
      model: 8,
      tuning: 20,
      cqt: 35,
      inference: 65,
      decoding: 90,
      complete: 100,
    };
    const started = performance.now();
    const output = await engine.analyze(samples, {
      onProgress: (p) => progress(p.stage, milestones[p.stage] || 5),
    });
    const rawChords=decodingPenalty===30?output.rawChords:decodeAdaptive(
      HEADS.map(([name])=>output.probabilities[name]),HEADS.map(([,width])=>[output.frames,width]),
      parseJson(await verifiedBytes(artifacts.chords,fetch)),decodingPenalty);
    const chords = normalizeLVChords(rawChords,samples.length/sampleRate);
    self.postMessage({
      id,
      result: {
        ...tempo,
        ...estimateKeyFromChords(chords),
        decodingPenalty,
        chords,
        duration: samples.length / sampleRate,
        estimated: true,
        source: LV_SOURCE,
        engine: "lv-chordia",
        modelRevision: LV_REVISION,
        analysisSeconds: (performance.now() - started) / 1000,
        tuning: output.tuning,
      },
    });
  } catch (error) {
    self.postMessage({
      id,
      error:
        "No se pudo completar el análisis de WorshipStudioLab. Reintenta con esta pestaña abierta. " +
        (error.message || "Error de análisis."),
    });
  }
};
