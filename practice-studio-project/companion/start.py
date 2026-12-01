"""Open the existing local worker or start it without exposing its secret."""
from pathlib import Path
import json,subprocess,sys,urllib.request,urllib.parse,webbrowser
root=Path(__file__).resolve().parent.parent
connection_file=root/'.data/connection.json'
try:
    connection=json.loads(connection_file.read_text())
    request=urllib.request.Request(connection['url']+'/api/health',headers={'Authorization':'Bearer '+connection['token']})
    with urllib.request.urlopen(request,timeout=2) as response:
        if response.status==200:
            webbrowser.open(connection['url']+'/practice-studio/#engine='+urllib.parse.quote(json.dumps(connection)))
            raise SystemExit(0)
except (OSError,ValueError,KeyError):pass
subprocess.run([sys.executable,str(root/'companion/server.py'),'--open'],cwd=root,check=True)
