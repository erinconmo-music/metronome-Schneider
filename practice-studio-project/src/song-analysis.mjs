// Independent onset/tempo estimation only. Harmony is exclusively LV-Chordia.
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
