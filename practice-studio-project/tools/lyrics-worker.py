"""Local ASR worker. No reference lyrics are fed into speech recognition."""
import json
import os
import sys
from pathlib import Path


def emit(**value):
    print(json.dumps(value, ensure_ascii=False), flush=True)


def run(audio_path, language):
    import av
    import numpy as np
    from faster_whisper import WhisperModel
    from huggingface_hub import snapshot_download
    emit(state="loading", progress=0, message="Cargando modelo local (la primera vez se descarga)…")
    # Fixed upstream model revision, multilingual, CPU on Mac; no audio upload.
    folder = snapshot_download("Systran/faster-whisper-small", revision="536b0662742c02347bc0e980a01041f333bce120", cache_dir=str(Path(os.environ.get("WLS_MODEL_CACHE", Path.home()/"Library/Caches/WLS-lyrics-models"))), allow_patterns=["model.bin", "config.json", "tokenizer.json", "vocabulary.*", "preprocessor_config.json"])
    model = WhisperModel(folder, device="cpu", compute_type="int8", cpu_threads=4)
    emit(state="decoding", progress=0, message="Preparando audio completo…")
    chunks, count = [], 0
    resampler = av.AudioResampler(format="s16", layout="mono", rate=16000)
    with av.open(audio_path) as container:
        for frame in container.decode(audio=0):
            for out in resampler.resample(frame):
                data = out.to_ndarray().flatten()
                count += data.size
                if count > 1800*16000:
                    raise ValueError("El piloto admite canciones de hasta 30 minutos.")
                chunks.append(data)
        for out in resampler.resample(None):
            data = out.to_ndarray().flatten()
            count += data.size
            if count > 1800*16000:
                raise ValueError("El piloto admite canciones de hasta 30 minutos.")
            chunks.append(data)
    if not count:
        raise ValueError("El archivo no contiene audio.")
    audio = np.concatenate(chunks).astype(np.float32)/32768.0
    duration = len(audio)/16000
    segments, info = model.transcribe(audio, language=None if language == "auto" else language,
        beam_size=5, word_timestamps=True, vad_filter=False, condition_on_previous_text=False,
        temperature=0.0)
    rows = []
    for segment in segments:
        timed = [{"word": w.word.strip(), "start": w.start, "end": w.end, "probability": w.probability} for w in (segment.words or []) if w.word.strip()]
        if timed:
            rows.append({"start": segment.start, "end": segment.end, "text": segment.text.strip(), "words": timed})
        if len(rows)>2000 or sum(len(row["words"]) for row in rows)>18000:
            raise ValueError("La transcripción supera el límite del piloto.")
        emit(state="transcribing", progress=min(99, round(100*segment.end/max(1,duration))), message="Transcribiendo la grabación completa…")
    if not rows:
        raise ValueError("No se reconocieron palabras en este audio.")
    emit(state="done", progress=100, result={"segments": rows, "language": info.language, "duration": duration, "model": "faster-whisper-small@536b066"})


if __name__ == "__main__":
    try:
        run(sys.argv[1], sys.argv[2])
    except Exception as error:
        # Paths/audio contents/credentials are never returned to a browser.
        emit(state="error", message="No se pudo transcribir: " + (str(error) if isinstance(error, ValueError) else type(error).__name__ + ". Comprueba conexión/modelo y dependencias del piloto."))
        sys.exit(1)
