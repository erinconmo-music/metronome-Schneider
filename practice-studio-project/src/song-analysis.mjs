// Independent signal analysis: onset periodicity and FFT pitch-class templates.
// These are estimates, not source separation, transcription or a trained model.
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const clamp = (x) => Math.max(0, Math.min(1, x));
function median(values) {
  const copy = [...values].sort((a, b) => a - b);
  return copy[Math.floor(copy.length / 2)] || 0;
}
export function estimateTempo(samples, rate) {
  const hop = Math.max(1, Math.round(rate / 100)),
    frameRate = rate / hop,
    envelope = [];
  let low = 0,
    previous = 0;
  for (let start = 0; start < samples.length; start += hop) {
    let energy = 0;
    for (let i = start; i < Math.min(start + hop, samples.length); i++) {
      const x = Number.isFinite(samples[i]) ? samples[i] : 0;
      low += 0.16 * (x - low);
      energy += low * low * 0.55 + (x - low) ** 2 * 0.45;
    }
    const now = Math.sqrt(energy / hop);
    envelope.push(Math.max(0, now - previous * 0.9));
    previous = now;
  }
  const background = median(envelope),
    threshold = background * 2.2,
    peaks = [];
  let max = 0;
  for (let i = 1; i < envelope.length - 1; i++)
    if (
      envelope[i] > threshold &&
      envelope[i] >= envelope[i - 1] &&
      envelope[i] > envelope[i + 1]
    ) {
      const weight = envelope[i] - background;
      if (peaks.length && i - peaks.at(-1).index < frameRate * 0.16) {
        if (weight > peaks.at(-1).weight)
          peaks[peaks.length - 1] = { index: i, weight };
      } else peaks.push({ index: i, weight });
      max = Math.max(max, weight);
    }
  if (peaks.length < 6 || max < 0.003)
    return { bpm: null, confidence: 0, offset: 0, alternatives: [], beats: [] };
  // Pair intervals vote for periods; use representative excerpts for long songs.
  let sampled = peaks;
  if (peaks.length > 1200) {
    const indices = new Set();
    for (const start of [
      0,
      Math.floor(peaks.length / 3),
      Math.floor((2 * peaks.length) / 3),
      peaks.length - 300,
    ])
      for (let i = start; i < Math.min(peaks.length, start + 300); i++)
        indices.add(i);
    sampled = [...indices].sort((a, b) => a - b).map((i) => peaks[i]);
  }
  const votes = new Map();
  for (let i = 0; i < sampled.length; i++)
    for (let j = i + 1; j < Math.min(i + 6, sampled.length); j++) {
      const distance = (sampled[j].index - sampled[i].index) / frameRate;
      if (distance > 3) break;
      for (let divisor = 1; divisor <= 4; divisor++) {
        const bpm = (60 * divisor) / distance;
        if (bpm < 55 || bpm > 200) continue;
        const bucket = Math.round(bpm);
        votes.set(
          bucket,
          (votes.get(bucket) || 0) +
            Math.sqrt(sampled[i].weight * sampled[j].weight) /
              (1 + 0.2 * (divisor - 1)),
        );
      }
    }
  const candidates = [...votes]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([bpm]) => bpm);
  const significant = peaks.filter((p) => p.weight > max * 0.1),
    referenceWeight = median(
      significant
        .map((p) => p.weight)
        .sort((a, b) => b - a)
        .slice(0, Math.max(1, Math.ceil(significant.length * 0.25))),
    ),
    total = significant.reduce((sum, p) => sum + p.weight, 0),
    duration = samples.length / rate;
  function fit(bpm) {
    const period = 60 / bpm,
      bins = 96,
      phases = new Float64Array(bins);
    for (const p of significant) {
      const phase = (((p.index / frameRate) % period) / period) * bins;
      const index = Math.round(phase) % bins;
      phases[index] += p.weight;
    }
    let phase = 0,
      best = -1;
    for (let i = 0; i < bins; i++) {
      let value = 0;
      for (let k = -3; k <= 3; k++)
        value += phases[(i + k + bins) % bins] * (1 - Math.abs(k) / 4);
      if (value > best) {
        best = value;
        phase = (i / bins) * period;
      }
    }
    const groups = new Map();
    let matched = 0,
      squaredError = 0;
    for (const p of significant) {
      const time = p.index / frameRate,
        beat = Math.round((time - phase) / period),
        error = time - (phase + beat * period);
      if (Math.abs(error) < Math.min(0.075, period * 0.13)) {
        matched += p.weight;
        squaredError += error * error * p.weight;
        groups.set(beat, Math.max(groups.get(beat) || 0, p.weight));
      }
    }
    const occupancy = Math.min(
        1,
        [...groups.values()].reduce(
          (sum, weight) =>
            sum + Math.min(1, weight / Math.max(1e-12, referenceWeight)),
          0,
        ) / Math.max(1, duration / period),
      ),
      coverage = matched / Math.max(1e-12, total);
    return {
      bpm,
      score: Math.sqrt(coverage * occupancy),
      offset: phase,
      error: Math.sqrt(squaredError / Math.max(1e-12, matched)),
    };
  }
  const fits = candidates.map(fit).sort((a, b) => b.score - a.score),
    best = fits[0];
  if (!best || best.score < 0.55)
    return {
      bpm: null,
      confidence: best?.score || 0,
      offset: 0,
      alternatives: [],
      beats: [],
    };
  // Refine period with a regression through matched onsets, preventing rounding drift.
  let n = 0,
    sumX = 0,
    sumY = 0,
    sumXX = 0,
    sumXY = 0;
  for (const p of significant) {
    const t = p.index / frameRate,
      b = Math.round(((t - best.offset) * best.bpm) / 60);
    if (Math.abs(t - (best.offset + (b * 60) / best.bpm)) < 0.07) {
      n++;
      sumX += b;
      sumY += t;
      sumXX += b * b;
      sumXY += b * t;
    }
  }
  const denominator = n * sumXX - sumX * sumX,
    period = denominator
      ? (n * sumXY - sumX * sumY) / denominator
      : 60 / best.bpm;
  const refined = period > 0 ? 60 / period : best.bpm;
  const bpm =
    Math.abs(refined - best.bpm) < 2
      ? Math.round(refined * 100) / 100
      : best.bpm;
  const fittedOffset = n ? (sumY - (60 / bpm) * sumX) / n : best.offset;
  const offset = ((fittedOffset % (60 / bpm)) + 60 / bpm) % (60 / bpm);
  const alternatives = [
    { bpm, score: Math.round(best.score * 100) / 100 },
    ...[bpm / 2, bpm * 2]
      .filter((value) => value >= 30 && value <= 300)
      .map((value) => {
        const candidate = fit(value);
        return {
          bpm: Math.round(value * 100) / 100,
          score: Math.round(candidate.score * 100) / 100,
        };
      }),
  ];
  return {
    bpm,
    confidence: Math.round(clamp(best.score) * 100) / 100,
    offset,
    alternatives,
    beats: Array.from(
      { length: Math.max(0, Math.floor(((duration - offset) * bpm) / 60) + 1) },
      (_, i) => offset + (i * 60) / bpm,
    ),
  };
}
function fftMagnitudes(samples, start, size, real, imag, window) {
  let rms = 0;
  for (let i = 0; i < size; i++) {
    const raw = samples[start + i],
      value = Number.isFinite(raw) ? raw : 0;
    real[i] = value * window[i];
    imag[i] = 0;
    rms += value * value;
  }
  for (let i = 1, j = 0; i < size; i++) {
    let bit = size >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const temp = real[i];
      real[i] = real[j];
      real[j] = temp;
    }
  }
  for (let length = 2; length <= size; length <<= 1) {
    const angle = (-2 * Math.PI) / length,
      cos = Math.cos(angle),
      sin = Math.sin(angle);
    for (let start = 0; start < size; start += length) {
      let wr = 1,
        wi = 0;
      for (let j = 0; j < length / 2; j++) {
        const even = start + j,
          odd = even + length / 2,
          tr = wr * real[odd] - wi * imag[odd],
          ti = wr * imag[odd] + wi * real[odd];
        real[odd] = real[even] - tr;
        imag[odd] = imag[even] - ti;
        real[even] += tr;
        imag[even] += ti;
        const next = wr * cos - wi * sin;
        wi = wr * sin + wi * cos;
        wr = next;
      }
    }
  }
  return Math.sqrt(rms / size);
}
const TYPES = [
  ["", [0, 4, 7]],
  ["m", [0, 3, 7]],
  ["sus2", [0, 2, 7]],
  ["sus4", [0, 5, 7]],
  ["dim", [0, 3, 6]],
  ["7", [0, 4, 7, 10]],
  ["maj7", [0, 4, 7, 11]],
  ["m7", [0, 3, 7, 10]],
];
function classify(chroma, bass) {
  const total = chroma.reduce((a, b) => a + b, 0);
  if (total <= 1e-6) return { chord: "N", confidence: 0 };
  const choices = [];
  for (let root = 0; root < 12; root++)
    for (const [suffix, intervals] of TYPES) {
      const tones = intervals.map((x) => chroma[(root + x) % 12]),
        cover = tones.reduce((a, b) => a + b, 0) / total,
        balance = Math.min(...tones) / (Math.max(...tones) || 1);
      const bassTotal = bass.reduce((a, b) => a + b, 0),
        bassShare = bassTotal ? bass[root] / bassTotal : 0;
      const score =
        cover * 0.74 +
        Math.sqrt(balance) * 0.22 +
        bassShare * 0.04 -
        (intervals.length - 3) * 0.045;
      choices.push({ root, suffix, intervals, score, cover, balance });
    }
  choices.sort((a, b) => b.score - a.score);
  const best = choices[0],
    margin = best.score - choices[1].score;
  if (
    best.cover < 0.52 ||
    best.balance < 0.1 ||
    best.score < 0.55 ||
    margin < 0.018
  )
    return { chord: "N", confidence: 0 };
  const bassRoot = bass.indexOf(Math.max(...bass)),
    bassTotal = bass.reduce((a, b) => a + b, 0);
  const inversion =
    bassRoot !== best.root &&
    best.intervals.some((x) => (best.root + x) % 12 === bassRoot) &&
    bass[bassRoot] / Math.max(1e-9, bassTotal) > 0.52
      ? "/" + NOTES[bassRoot]
      : "";
  return {
    chord: NOTES[best.root] + best.suffix + inversion,
    confidence: clamp((best.score - 0.45) * 1.5 + margin),
  };
}
export function analyzeHarmony(samples, rate, onProgress = () => {}) {
  const size = 4096,
    hop = Math.max(size / 2, Math.round(rate * 0.5)),
    real = new Float64Array(size),
    imag = new Float64Array(size),
    window = Float64Array.from(
      { length: size },
      (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1)),
    ),
    frames = [];
  const magnitudes = new Float64Array(size / 2),
    global = new Float64Array(12);
  for (let start = 0; start + size <= samples.length; start += hop) {
    const rms = fftMagnitudes(samples, start, size, real, imag, window),
      chroma = new Float64Array(12),
      bass = new Float64Array(12);
    if (rms > 0.004) {
      for (let k = 1; k < size / 2; k++)
        magnitudes[k] = Math.hypot(real[k], imag[k]);
      for (
        let k = Math.max(2, Math.floor((50 * size) / rate));
        k < Math.min(size / 2 - 1, Math.ceil((2100 * size) / rate));
        k++
      ) {
        const mag = magnitudes[k];
        if (mag < magnitudes[k - 1] || mag < magnitudes[k + 1]) continue;
        const denominator = magnitudes[k - 1] - 2 * mag + magnitudes[k + 1],
          fraction = denominator
            ? (0.5 * (magnitudes[k - 1] - magnitudes[k + 1])) / denominator
            : 0;
        const frequency =
            ((k + Math.max(-0.5, Math.min(0.5, fraction))) * rate) / size,
          midi = 69 + 12 * Math.log2(frequency / 440),
          rounded = Math.round(midi),
          distance = Math.abs(midi - rounded);
        if (distance > 0.42) continue;
        const value = Math.sqrt(mag) * Math.exp((-distance * distance) / 0.06),
          pc = ((rounded % 12) + 12) % 12;
        chroma[pc] += value;
        if (frequency < 260) bass[pc] += (value * (260 - frequency)) / 210;
      }
    }
    const sum = chroma.reduce((a, b) => a + b, 0);
    if (sum)
      for (let pc = 0; pc < 12; pc++) {
        chroma[pc] /= sum;
        global[pc] += chroma[pc];
      }
    frames.push({ time: start / rate, chroma, bass, rms });
    if (frames.length % 100 === 0)
      onProgress({
        stage: "harmony",
        percent: 35 + Math.round((start / samples.length) * 55),
      });
  }
  const labeled = frames.map((f, i) => {
    const chroma = new Float64Array(12),
      bass = new Float64Array(12);
    for (
      let j = Math.max(0, i - 1);
      j <= Math.min(frames.length - 1, i + 1);
      j++
    )
      for (let p = 0; p < 12; p++) {
        chroma[p] += frames[j].chroma[p];
        bass[p] += frames[j].bass[p];
      }
    return { ...classify(chroma, bass), time: f.time };
  });
  // A one-frame harmonic flicker cannot create a new section.
  for (let i = 1; i < labeled.length - 1; i++)
    if (
      labeled[i - 1].chord === labeled[i + 1].chord &&
      labeled[i].chord !== labeled[i - 1].chord
    )
      labeled[i] = {
        ...labeled[i],
        chord: labeled[i - 1].chord,
        confidence: Math.min(
          labeled[i - 1].confidence,
          labeled[i + 1].confidence,
        ),
      };
  const chords = [],
    duration = samples.length / rate;
  for (let i = 0; i < labeled.length; ) {
    let end = i + 1;
    while (end < labeled.length && labeled[end].chord === labeled[i].chord)
      end++;
    const start = labeled[i].time,
      stop = end < labeled.length ? labeled[end].time : duration;
    if (labeled[i].chord !== "N" && stop - start >= 0.9)
      chords.push({
        start,
        end: stop,
        chord: labeled[i].chord,
        confidence:
          labeled.slice(i, end).reduce((s, x) => s + x.confidence, 0) /
          (end - i),
      });
    i = end;
  }
  const major = [
      6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88,
    ],
    minor = [
      6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17,
    ],
    keys = [];
  function correlation(profile, root) {
    let a = 0,
      b = 0,
      c = 0;
    const mean = global.reduce((s, x) => s + x, 0) / 12,
      pm = profile.reduce((s, x) => s + x, 0) / 12;
    for (let p = 0; p < 12; p++) {
      const x = global[(root + p) % 12] - mean,
        y = profile[p] - pm;
      a += x * y;
      b += x * x;
      c += y * y;
    }
    return a / Math.max(1e-12, Math.sqrt(b * c));
  }
  for (let root = 0; root < 12; root++)
    for (const [profile, suffix] of [
      [major, ""],
      [minor, "m"],
    ])
      keys.push({
        key: NOTES[root] + suffix,
        score: correlation(profile, root),
      });
  keys.sort((a, b) => b.score - a.score);
  const roots = new Set(
    chords.map((event) => event.chord.match(/^[A-G][#b]?/)[0]),
  );
  const keyConfidence =
    roots.size >= 2 ? clamp((keys[0].score - keys[1].score) * 3) : 0;
  return {
    chords,
    key: roots.size >= 2 && keys[0].score > 0.35 ? keys[0].key : null,
    keyConfidence,
  };
}
export function analyzeSong(samples, sampleRate, onProgress = () => {}) {
  if (
    !(samples instanceof Float32Array) ||
    !Number.isFinite(sampleRate) ||
    sampleRate < 4000 ||
    sampleRate > 12000 ||
    samples.length > sampleRate * 1800
  )
    throw Error(
      "Audio de análisis inválido: mono Float32Array, 4–12 kHz y máximo 30 minutos.",
    );
  onProgress({ stage: "tempo", percent: 5 });
  const tempo = estimateTempo(samples, sampleRate);
  onProgress({ stage: "harmony", percent: 35 });
  const harmony = analyzeHarmony(samples, sampleRate, onProgress);
  onProgress({ stage: "done", percent: 100 });
  return { ...tempo, ...harmony, method: "browser-signal-v1", estimated: true };
}
