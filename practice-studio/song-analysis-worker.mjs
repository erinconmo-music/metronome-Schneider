import { analyzeSong } from "./song-analysis.mjs?v=3.4.0";
self.onmessage = (event) => {
  const { id, samples, sampleRate } = event.data || {};
  try {
    const result = analyzeSong(samples, sampleRate, (progress) =>
      self.postMessage({ id, progress }),
    );
    self.postMessage({ id, result });
  } catch (error) {
    self.postMessage({
      id,
      error: error.message || "No se pudo analizar el audio.",
    });
  }
};
