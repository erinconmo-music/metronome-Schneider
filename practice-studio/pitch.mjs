// Original YIN-style period estimator. No recording, model, or network dependency.
export const midiToHz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export function pitchInfo(hz) {
  if (!Number.isFinite(hz) || hz <= 0) return null;
  const exact = 69 + 12 * Math.log2(hz / 440),
    midi = Math.round(exact);
  return {
    midi,
    cents: Math.round((exact - midi) * 100),
    hz,
    note: midiLabel(midi),
  };
}
export function midiLabel(midi) {
  if (!Number.isFinite(midi)) return "—";
  const n = Math.round(midi);
  return (
    ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"][
      ((n % 12) + 12) % 12
    ] +
    (Math.floor(n / 12) - 1)
  );
}
export function detectPitch(
  input,
  sampleRate,
  { minHz = 50, maxHz = 2100, minRms = 0.008 } = {},
) {
  if (!input?.length || !Number.isFinite(sampleRate) || sampleRate < 4000)
    return null;
  const stride = Math.max(1, Math.floor(sampleRate / 22050)),
    rate = sampleRate / stride;
  const data = new Float32Array(Math.floor(input.length / stride));
  let mean = 0,
    energy = 0;
  for (let i = 0; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < stride; j++) sum += input[i * stride + j];
    data[i] = sum / stride;
    mean += data[i];
  }
  mean /= data.length;
  for (let i = 0; i < data.length; i++) {
    data[i] -= mean;
    energy += data[i] ** 2;
  }
  const rms = Math.sqrt(energy / data.length);
  if (!Number.isFinite(rms) || rms < minRms) return null;
  const size = Math.floor(data.length / 2),
    maxLag = Math.min(size - 1, Math.ceil(rate / minHz)),
    minLag = Math.max(2, Math.floor(rate / maxHz));
  if (maxLag <= minLag) return null;
  const cmnd = new Float64Array(maxLag + 1);
  cmnd[0] = 1;
  let running = 0,
    candidate = 0;
  for (let lag = 1; lag <= maxLag; lag++) {
    let difference = 0;
    for (let i = 0; i < size; i++) difference += (data[i] - data[i + lag]) ** 2;
    running += difference;
    cmnd[lag] = running ? (difference * lag) / running : 1;
  }
  for (let lag = minLag; lag < maxLag; lag++) {
    if (cmnd[lag] < 0.12) {
      while (lag + 1 <= maxLag && cmnd[lag + 1] < cmnd[lag]) lag++;
      candidate = lag;
      break;
    }
  }
  if (!candidate) return null;
  const left = cmnd[Math.max(0, candidate - 1)],
    center = cmnd[candidate],
    right = cmnd[Math.min(maxLag, candidate + 1)];
  const denominator = 2 * (2 * center - right - left),
    adjustment = denominator ? (right - left) / denominator : 0;
  const hz = rate / (candidate + Math.max(-1, Math.min(1, adjustment)));
  if (hz < minHz || hz > maxHz) return null;
  return {
    ...pitchInfo(hz),
    rms,
    confidence: Math.max(0, Math.min(1, 1 - center)),
  };
}
export class VocalRangeTracker {
  constructor(holdMs = 350) {
    this.holdMs = holdMs;
    this.reset();
  }
  reset() {
    this.low = null;
    this.high = null;
    this.candidate = null;
    this.since = 0;
    this.stable = null;
  }
  update(pitch, now) {
    if (!pitch || pitch.confidence < 0.88) {
      this.candidate = this.stable = null;
      return false;
    }
    if (this.candidate !== pitch.midi) {
      this.candidate = pitch.midi;
      this.since = now;
      this.stable = null;
      return false;
    }
    if (now - this.since < this.holdMs) return false;
    this.stable = pitch.midi;
    this.low = this.low === null ? pitch.midi : Math.min(this.low, pitch.midi);
    this.high =
      this.high === null ? pitch.midi : Math.max(this.high, pitch.midi);
    return true;
  }
}
export function fittingTranspositions(songLow, songHigh, voiceLow, voiceHigh) {
  if (
    ![songLow, songHigh, voiceLow, voiceHigh].every(Number.isFinite) ||
    songLow > songHigh ||
    voiceLow > voiceHigh
  )
    return [];
  return Array.from({ length: 25 }, (_, i) => i - 12)
    .filter(
      (shift) => songLow + shift >= voiceLow && songHigh + shift <= voiceHigh,
    )
    .sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
}
