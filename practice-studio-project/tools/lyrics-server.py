"""Loopback-only pilot host. Not a production multi-user transcription service."""
import hmac
import json
import os
import secrets
import subprocess
import sys
import tempfile
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
PORT = int(os.environ.get("WLS_LYRICS_PORT", "4338"))
ORIGIN = f"http://127.0.0.1:{PORT}"
TOKEN = secrets.token_urlsafe(32)
MAX_UPLOAD = 80*1024*1024
LOCK = threading.RLock()
JOBS = {}
ACTIVE = None


def process_job(job, path, language):
    try:
        with LOCK:
            if job["cancel"].is_set():
                return
            proc = subprocess.Popen([sys.executable, str(ROOT/"tools/lyrics-worker.py"), path, language], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
            job["process"] = proc
            job["audio_path"] = path
        timer = threading.Timer(3600, proc.kill)
        timer.start()
        try:
            for line in proc.stdout:
                try:
                    value = json.loads(line)
                except ValueError:
                    continue
                with LOCK:
                    if not job["cancel"].is_set():
                        job.update({key:value[key] for key in ("state", "progress", "message", "result") if key in value})
            proc.wait()
            with LOCK:
                if job["state"] not in ("done", "error", "cancelled"):
                    job.update(state="error", message="El motor se detuvo o alcanzó el límite de una hora. Puedes reintentar.")
        finally:
            timer.cancel()
            proc.stdout.close()
    except Exception:
        with LOCK:
            job.update(state="error", message="No se pudo iniciar el motor local.")
    finally:
        Path(path).unlink(missing_ok=True)
        with LOCK:
            job.pop("process", None)
            job.pop("audio_path", None)
            job["finished"] = time.monotonic()
            global ACTIVE
            if ACTIVE == job["id"]:
                ACTIVE = None


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def log_message(self, *_):
        pass  # Do not log titles, lyrics, audio names or request tokens.

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def json_response(self, status, body):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def host_ok(self):
        return self.headers.get("Host") == f"127.0.0.1:{PORT}"

    def authorized(self):
        return self.host_ok() and self.headers.get("Origin") == ORIGIN and hmac.compare_digest(self.headers.get("X-WLS-Pilot", ""), TOKEN)

    def do_GET(self):
        if not self.host_ok():
            return self.json_response(403, {"error":"Host no permitido."})
        path = urlsplit(self.path).path
        if path == "/api/lyrics/health":
            origin = self.headers.get("Origin")
            if origin and origin != ORIGIN:
                return self.json_response(403, {"error":"Origen no permitido."})
            return self.json_response(200, {"local":True, "token":TOKEN, "model":"Whisper small multilingüe", "maxMinutes":30})
        if path.startswith("/api/lyrics/jobs/"):
            if not hmac.compare_digest(self.headers.get("X-WLS-Pilot", ""), TOKEN):
                return self.json_response(403, {"error":"Sesión de piloto inválida."})
            with LOCK:
                for key in list(JOBS):
                    if JOBS[key].get("finished", time.monotonic()) < time.monotonic()-3600:
                        JOBS.pop(key)
                job = JOBS.get(path.rsplit("/",1)[-1])
                if not job:
                    return self.json_response(404, {"error":"Trabajo no disponible."})
                return self.json_response(200, {k:v for k,v in job.items() if k in ("id","state","progress","message","result")})
        if path.startswith("/api/"):
            return self.json_response(404, {"error":"Ruta no disponible."})
        target = (DIST/unquote(path).lstrip("/")).resolve()
        if not target.is_relative_to(DIST.resolve()):
            return self.json_response(403, {"error":"Ruta no permitida."})
        return super().do_GET()

    def do_POST(self):
        global ACTIVE
        self.connection.settimeout(60)
        if not self.authorized():
            self.close_connection = True
            return self.json_response(403, {"error":"Abre el piloto desde su dirección local."})
        path = urlsplit(self.path).path
        if path.startswith("/api/lyrics/cancel/"):
            with LOCK:
                job = JOBS.get(path.rsplit("/",1)[-1])
                if job:
                    job["cancel"].set()
                    job.update(state="cancelled", message="Transcripción cancelada.")
                    if job.get("process"):
                        job["process"].kill()
            return self.json_response(200, {"cancelled":True})
        if path != "/api/lyrics/jobs":
            return self.json_response(404, {"error":"Ruta no disponible."})
        if self.headers.get("Transfer-Encoding"):
            return self.json_response(400, {"error":"Se requiere tamaño de archivo."})
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if not 44 <= length <= MAX_UPLOAD:
            self.close_connection = True
            return self.json_response(413, {"error":"Usa un audio de hasta 80 MB."})
        language = self.headers.get("X-WLS-Language", "es")
        if language not in ("es", "en", "pt", "auto"):
            return self.json_response(400, {"error":"Idioma no permitido."})
        with LOCK:
            if ACTIVE:
                self.close_connection = True
                return self.json_response(409, {"error":"Ya hay una transcripción en curso. Espera o detenla."})
            identifier = secrets.token_urlsafe(18)
            ACTIVE = identifier
        temp_path = None
        try:
            with tempfile.NamedTemporaryFile(prefix="wls-pilot-", suffix=".audio", delete=False) as audio:
                temp_path = audio.name
                remaining = length
                while remaining:
                    chunk = self.rfile.read(min(1024*1024, remaining))
                    if not chunk:
                        raise ValueError("Carga incompleta")
                    audio.write(chunk)
                    remaining -= len(chunk)
            job = {"id":identifier,"state":"queued","progress":0,"message":"Preparando transcripción…","cancel":threading.Event()}
            with LOCK:
                # Keep only the latest result; raw audio is always temporary.
                JOBS.clear()
                JOBS[identifier] = job
            threading.Thread(target=process_job,args=(job,temp_path,language),daemon=True).start()
            self.json_response(202, {"id":identifier})
        except Exception:
            if temp_path:
                Path(temp_path).unlink(missing_ok=True)
            with LOCK:
                ACTIVE = None
            self.json_response(400, {"error":"La carga no pudo completarse."})


if __name__ == "__main__":
    if not (DIST/"index.html").is_file():
        sys.exit("Ejecuta npm run build antes de iniciar el piloto.")
    print(f"WLS · Piloto letra + acordes: {ORIGIN}/#practice", flush=True)
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    server.daemon_threads = True
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        with LOCK:
            for job in JOBS.values():
                job["cancel"].set()
                if job.get("process"):
                    job["process"].kill()
                if job.get("audio_path"):
                    Path(job["audio_path"]).unlink(missing_ok=True)
        server.server_close()
