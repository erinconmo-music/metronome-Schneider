"""Local, authenticated audio worker. No cloud inference, no third-party app access."""
from pathlib import Path
import os, secrets, json, uuid, threading, time, traceback
from concurrent.futures import ThreadPoolExecutor
from fastapi import FastAPI, Request, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / '.data'
DATA.mkdir(mode=0o700, exist_ok=True)
KEY_FILE = DATA / 'engine-key'
if not KEY_FILE.exists():
    KEY_FILE.write_text(secrets.token_urlsafe(32)); KEY_FILE.chmod(0o600)
KEY = KEY_FILE.read_text().strip()
ORIGINS = {'https://erinconmo-music.github.io', 'http://127.0.0.1:4173', 'http://127.0.0.1:8769', 'http://localhost:8769'}
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
jobs = {}
executor = ThreadPoolExecutor(max_workers=1)
lock = threading.Lock()
MAX_SIZE = 80 * 1024 * 1024
MAX_SECONDS = 1800

@app.middleware('http')
async def boundaries(request: Request, call_next):
    origin = request.headers.get('origin')
    if origin and origin not in ORIGINS:
        return JSONResponse({'detail':'Origen no autorizado'},status_code=403)
    if request.method == 'OPTIONS':
        response = JSONResponse({})
    elif request.url.path.startswith('/api/'):
        if not secrets.compare_digest(request.headers.get('authorization',''), 'Bearer '+KEY):
            return JSONResponse({'detail':'Conecta el motor con tu archivo de conexión local.'},status_code=401)
        response = await call_next(request)
    else:
        response = await call_next(request)
    if origin:
        response.headers['Access-Control-Allow-Origin'] = origin
        response.headers['Vary'] = 'Origin'
        response.headers['Access-Control-Allow-Headers'] = 'Authorization,Content-Type'
        response.headers['Access-Control-Allow-Methods'] = 'GET,POST,DELETE,OPTIONS'
        response.headers['Access-Control-Allow-Private-Network'] = 'true'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Cache-Control'] = 'no-store' if request.url.path.startswith('/api/') else 'no-cache'
    return response

@app.get('/api/health')
def health():
    return {'ok':True,'version':'2.0.0','separator':'Demucs 4.0.1','profiles':['standard','hifi'],'transcriber':'faster-whisper','analysis':'librosa','local':True}

def load_audio(path):
    import av, numpy as np
    chunks=[]; frames=0
    with av.open(str(path)) as container:
        if not container.streams.audio: raise ValueError('El archivo no contiene audio.')
        resampler=av.AudioResampler(format='fltp',layout='stereo',rate=44100)
        for frame in container.decode(audio=0):
            for part in resampler.resample(frame):
                a=part.to_ndarray(); frames+=a.shape[-1]
                if frames>MAX_SECONDS*44100: raise ValueError('Audio demasiado largo; máximo 30 minutos.')
                chunks.append(a)
        for part in resampler.resample(None): chunks.append(part.to_ndarray())
    if not chunks: raise ValueError('No se pudo decodificar audio.')
    audio=np.concatenate(chunks,axis=1)
    if not np.isfinite(audio).all(): raise ValueError('El audio contiene muestras inválidas.')
    return audio,44100

def analyze(audio,sr):
    import numpy as np, librosa
    mono=librosa.resample(audio.mean(axis=0),orig_sr=sr,target_sr=22050)
    hop=512
    tempo,frames=librosa.beat.beat_track(y=mono,sr=22050,hop_length=hop,trim=True)
    beats=librosa.frames_to_time(frames,sr=22050,hop_length=hop).tolist()
    bpm=float(np.asarray(tempo).reshape(-1)[0])
    chroma=librosa.feature.chroma_stft(y=mono,sr=22050,n_fft=4096,hop_length=1024)
    profiles=[np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]),np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])]
    names=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
    avg=chroma.mean(axis=1); ranked=[]
    for mode,profile in enumerate(profiles):
        for root in range(12):
            score=float(np.corrcoef(avg,np.roll(profile,root))[0,1]);ranked.append((score,names[root]+('m' if mode else '')))
    ranked.sort(reverse=True)
    qualities={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'maj7':[0,4,7,11],'m7':[0,3,7,10],'dim':[0,3,6],'sus4':[0,5,7],'sus2':[0,2,7]}
    templates=[]
    for root in range(12):
        for quality,pcs in qualities.items():
            t=np.zeros(12);t[[(root+p)%12 for p in pcs]]=1;t/=np.linalg.norm(t);templates.append((names[root]+quality,t))
    duration=audio.shape[1]/sr
    edges=sorted(set([0.,duration]+[round(b,4) for b in beats if 0<b<duration]))
    if len(edges)<4: edges=np.arange(0,duration+.5,.5).clip(0,duration).tolist()
    chords=[]
    for start,end in zip(edges,edges[1:]):
        if end-start<.08:continue
        begin=int(start*22050/1024);finish=max(begin+1,int(end*22050/1024))
        vector=np.mean(chroma[:,begin:finish],axis=1);norm=float(np.linalg.norm(vector))
        if norm<1e-8: name='N';score=0.
        else:
            score,name=max((float(np.dot(vector/norm,t)),name) for name,t in templates)
            if score<.65:name='N'
        if chords and chords[-1]['chord']==name:chords[-1]['end']=round(end,4)
        else:chords.append({'start':round(start,4),'end':round(end,4),'chord':name,'confidence':round(score,3)})
    return {'bpm':round(bpm,2),'beats':beats,'key':ranked[0][1] if np.isfinite(ranked[0][0]) else 'C','keyConfidence':round(max(0,ranked[0][0]),3) if np.isfinite(ranked[0][0]) else 0,'chords':chords,'duration':duration,'method':'librosa beat tracker + chroma templates; estimación editable'}

def separate(audio,sr,folder,profile):
    import torch, numpy as np, soundfile as sf
    from demucs.pretrained import get_model
    from demucs.apply import apply_model
    torch.set_num_threads(min(6,os.cpu_count() or 2))
    model=get_model('htdemucs_ft' if profile=='hifi' else 'htdemucs');model.eval()
    wave=torch.from_numpy(audio).float();ref=wave.mean(0);mean=ref.mean();std=ref.std()
    normalized=(wave-mean)/(std+1e-8)
    with torch.inference_mode():
        out=apply_model(model,normalized[None],device='cpu',shifts=2 if profile=='hifi' else 1,split=True,overlap=.5 if profile=='hifi' else .25,progress=False)[0]
    out=out*std+mean
    result=[]
    for name,stem in zip(model.sources,out):
        path=folder/(name+'.wav');sf.write(path,stem.cpu().numpy().T,sr,subtype='FLOAT' if profile=='hifi' else 'PCM_24');result.append({'name':name,'file':path.name,'sampleRate':sr,'format':'WAV float32' if profile=='hifi' else 'WAV PCM24'})
    return result

def transcribe(path,folder):
    from faster_whisper import WhisperModel
    model=WhisperModel('small',device='cpu',compute_type='int8',download_root=str(DATA/'models'))
    import librosa
    audio,sr=load_audio(path)
    mono=librosa.resample(audio.mean(axis=0),orig_sr=sr,target_sr=16000)
    segments,info=model.transcribe(mono,word_timestamps=True,beam_size=5,vad_filter=True,condition_on_previous_text=False)
    result=[]
    for segment in segments:
        for word in segment.words or []:
            result.append({'start':round(word.start,3),'end':round(word.end,3),'text':word.word.strip(),'confidence':round(word.probability,3)})
    return {'words':result,'language':info.language,'method':'Whisper small; tiempos de palabra estimados, revisar canto y sílabas'}

def process(job_id,action,profile):
    job=jobs[job_id];folder=DATA/job_id
    try:
        job.update(status='running',stage='Decodificando audio')
        audio,sr=load_audio(folder/'input.audio')
        job['stage']='Analizando tempo, pulsos, tonalidad y acordes'
        result={'analysis':analyze(audio,sr)}
        if action=='separate':
            job['stage']='Separando stems '+('HI-FI (Demucs FT)' if profile=='hifi' else '(Demucs)')
            result['stems']=separate(audio,sr,folder,profile)
        if action=='transcribe':
            import soundfile as sf
            path=folder/'transcription.wav';sf.write(path,audio.mean(0),sr)
            job['stage']='Transcribiendo voz; la primera ejecución descarga el modelo'
            result['lyrics']=transcribe(path,folder)
        (folder/'result.json').write_text(json.dumps(result,allow_nan=False))
        job.update(status='complete',stage='Completado',result=result)
    except Exception as error:
        job.update(status='failed',stage='No se pudo completar',error=str(error)[:500])
    finally: job['finished']=time.time()

@app.post('/api/jobs')
async def create_job(audio: UploadFile=File(...),action:str=Form('analyze'),profile:str=Form('standard')):
    if action not in {'analyze','separate','transcribe'} or profile not in {'standard','hifi'}: raise HTTPException(400,'Operación no válida')
    with lock:
        if any(j['status'] in {'queued','running'} for j in jobs.values()):raise HTTPException(429,'Ya hay un procesamiento en curso. Espera a que termine.')
        if sum(p.stat().st_size for p in DATA.rglob('*') if p.is_file())>8*1024**3:raise HTTPException(507,'El motor supera 8 GB. Elimina trabajos terminados antes de continuar.')
        job_id=uuid.uuid4().hex;folder=DATA/job_id;folder.mkdir(mode=0o700)
        jobs[job_id]={'id':job_id,'status':'queued','stage':'Recibiendo audio','profile':profile}
    try:
        size=0
        with (folder/'input.audio').open('wb') as handle:
            while chunk:=await audio.read(1024*1024):
                size+=len(chunk)
                if size>MAX_SIZE:raise HTTPException(413,'Máximo 80 MB por archivo')
                handle.write(chunk)
        if not size:raise HTTPException(400,'Archivo vacío')
        executor.submit(process,job_id,action,profile)
        return {'id':job_id}
    except Exception:
        import shutil
        jobs.pop(job_id,None);shutil.rmtree(folder,ignore_errors=True);raise

@app.get('/api/jobs/{job_id}')
def job_status(job_id:str):
    if job_id not in jobs:raise HTTPException(404,'Trabajo no encontrado; vuelve a procesar si reiniciaste el motor.')
    return jobs[job_id]

@app.get('/api/jobs/{job_id}/files/{name}')
def job_file(job_id:str,name:str):
    if job_id not in jobs or jobs[job_id]['status']!='complete':raise HTTPException(404,'Archivo no disponible')
    allowed={x['file'] for x in jobs[job_id]['result'].get('stems',[])}|{'result.json'}
    if name not in allowed:raise HTTPException(404,'Archivo no disponible')
    return FileResponse(DATA/job_id/name,filename=name)

@app.delete('/api/jobs/{job_id}')
def delete_job(job_id:str):
    import shutil
    if job_id not in jobs:raise HTTPException(404,'Trabajo no encontrado')
    if jobs[job_id]['status'] in {'queued','running'}:raise HTTPException(409,'Espera a que termine el trabajo.')
    shutil.rmtree(DATA/job_id);jobs.pop(job_id);return {'ok':True}

@app.get('/')
def metronome_page():return FileResponse(ROOT/'integration/index.html')

@app.get('/metronome.mjs')
def metronome_script():return FileResponse(ROOT/'integration/metronome.mjs',media_type='text/javascript')

if (ROOT/'dist').exists():app.mount('/practice-studio',StaticFiles(directory=ROOT/'dist',html=True),name='app')

if __name__=='__main__':
    import uvicorn
    connection={'url':'http://127.0.0.1:8769','token':KEY}
    path=DATA/'connection.json';path.write_text(json.dumps(connection));path.chmod(0o600)
    visible=ROOT/'Conexion motor local.json';visible.write_text(json.dumps(connection));visible.chmod(0o600)
    if '--open' in __import__('sys').argv:
        import webbrowser,urllib.parse
        link='http://127.0.0.1:8769/practice-studio/#engine='+urllib.parse.quote(json.dumps(connection))
        threading.Timer(1,lambda:webbrowser.open(link)).start()
    print('Motor local listo. Abre http://127.0.0.1:8769/practice-studio/ . Conecta con .data/connection.json. No compartas ese archivo.',flush=True)
    uvicorn.run(app,host='127.0.0.1',port=8769,access_log=False)
