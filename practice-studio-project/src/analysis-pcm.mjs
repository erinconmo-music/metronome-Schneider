// Canonical input conversion; offline Web Audio applies its bandlimited resampler.
export async function prepareAnalysisPCM(
  buffer,
  Offline = globalThis.OfflineAudioContext ||
    globalThis.webkitOfflineAudioContext,
) {
  if (
    !buffer ||
    !Number.isFinite(buffer.sampleRate) ||
    buffer.sampleRate < 4000 ||
    buffer.sampleRate > 192000 ||
    !Number.isInteger(buffer.length) ||
    buffer.length < 1 ||
    buffer.length > buffer.sampleRate * 1800 ||
    buffer.numberOfChannels < 1 ||
    buffer.numberOfChannels > 32
  )
    throw Error("Audio no válido o de más de 30 minutos.");
  const mono = new Float32Array(buffer.length);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const values = buffer.getChannelData(channel);
    for (let i = 0; i < mono.length; i++) {
      if (!Number.isFinite(values[i]))
        throw Error("El audio contiene muestras no válidas.");
      mono[i] += values[i] / buffer.numberOfChannels;
    }
  }
  if (buffer.sampleRate === 22050) return mono;
  if (!Offline)
    throw Error(
      "Este navegador no permite preparar el audio. Prueba una versión actual de Safari, Chrome o Firefox.",
    );
  const offline = new Offline(
    1,
    Math.round((mono.length * 22050) / buffer.sampleRate),
    22050,
  );
  const source = offline.createBufferSource(),
    input = offline.createBuffer(1, mono.length, buffer.sampleRate);
  input.copyToChannel(mono, 0);
  source.buffer = input;
  source.connect(offline.destination);
  source.start();
  const rendered = await offline.startRendering();
  return new Float32Array(rendered.getChannelData(0));
}
