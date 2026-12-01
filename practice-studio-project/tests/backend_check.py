from pathlib import Path
import sys,json,time,wave
import numpy as np,requests,soundfile as sf
ROOT=Path(__file__).resolve().parent.parent
DATA=ROOT/'.data';base='http://127.0.0.1:8769';key=(DATA/'engine-key').read_text().strip();auth={'Authorization':'Bearer '+key}
checks=[]
def check(name,ok,extra=None):
 checks.append({'test':name,'pass':bool(ok),'detail':extra});assert ok,name
check('API rejects missing authentication',requests.get(base+'/api/health').status_code==401)
check('API rejects foreign origin',requests.get(base+'/api/health',headers={**auth,'Origin':'https://evil.example'}).status_code==403)
check('Authenticated health',requests.get(base+'/api/health',headers=auth).status_code==200)
check('API rejects unknown operation',requests.post(base+'/api/jobs',headers=auth,data={'action':'shell'},files={'audio':('x.wav',b'x')}).status_code==400)
sr=44100;duration=8;t=np.arange(sr*duration)/sr;audio=np.zeros_like(t)
for n in range(16):
 start=int(n*.5*sr);size=int(.055*sr);audio[start:start+size]+=.45*np.exp(-np.arange(size)/(sr*.01))*np.sin(2*np.pi*1000*np.arange(size)/sr)
for start,notes in [(0,[261.6256,329.6276,391.9954]),(2,[220,261.6256,329.6276]),(4,[174.6141,220,261.6256]),(6,[195.9977,246.9417,293.6648])]:
 sl=slice(int(start*sr),int((start+2)*sr));u=t[sl]-start
 for f in notes:audio[sl]+=.08*np.sin(2*np.pi*f*u)*(.7+.3*np.exp(-u*2))
fixture=DATA/'audio-fixture.wav';sf.write(fixture,np.stack([audio,audio],axis=1),sr)
action=sys.argv[1] if len(sys.argv)>1 else 'analyze';profile=sys.argv[2] if len(sys.argv)>2 else 'standard'
with fixture.open('rb') as f:r=requests.post(base+'/api/jobs',headers=auth,data={'action':action,'profile':profile},files={'audio':('fixture.wav',f)})
r.raise_for_status();job_id=r.json()['id'];print('Job submitted',action,profile,flush=True);last=None
for _ in range(1200):
 job=requests.get(base+'/api/jobs/'+job_id,headers=auth).json()
 if job.get('stage')!=last:print(job.get('stage'),flush=True);last=job.get('stage')
 if job['status'] in ['complete','failed']:break
 time.sleep(1)
check(action+' completes',job['status']=='complete',job.get('error'))
a=job['result']['analysis'];check('beat map contains detected pulses',len(a['beats'])>=8,len(a['beats']));check('tempo estimate matches 120 BPM test pattern',abs(a['bpm']-120)<5,a['bpm']);check('chord map covers audio',len(a['chords'])>=2,len(a['chords']))
if action=='separate':
 stems=job['result']['stems'];check('four real stems',len(stems)==4)
 for stem in stems:
  response=requests.get(base+f'/api/jobs/{job_id}/files/'+stem['file'],headers=auth);response.raise_for_status();path=DATA/(profile+'-'+stem['file']);path.write_bytes(response.content);data,rate=sf.read(path);check(stem['name']+' has samples',np.isfinite(data).all() and len(data)==sr*duration and rate==sr,{'frames':len(data),'rms':float(np.sqrt(np.mean(data**2))),'subtype':sf.info(path).subtype})
check('API blocks filename traversal',requests.get(base+f'/api/jobs/{job_id}/files/engine-key',headers=auth).status_code==404)
(ROOT/'evidence'/('backend-'+action+'-'+profile+'.json')).write_text(json.dumps({'checks':checks,'result':job['result']},indent=2));print('PASS',len(checks),'checks',flush=True)
