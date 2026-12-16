import http.client
import importlib.util
import json
import tempfile
import threading
import unittest
from pathlib import Path

spec=importlib.util.spec_from_file_location('pilot',Path(__file__).resolve().parents[1]/'tools/lyrics-server.py')
pilot=importlib.util.module_from_spec(spec)
spec.loader.exec_module(pilot)

class LocalServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory()
        pilot.DIST=Path(cls.temp.name)
        (pilot.DIST/'index.html').write_text('local fixture')
        cls.server=pilot.ThreadingHTTPServer(('127.0.0.1',0),pilot.Handler)
        pilot.PORT=cls.server.server_port
        pilot.ORIGIN=f'http://127.0.0.1:{pilot.PORT}'
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True)
        cls.thread.start()
    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.temp.cleanup()
    def request(self,path,method='GET',headers=None,body=None):
        client=http.client.HTTPConnection('127.0.0.1',pilot.PORT)
        client.request(method,path,body=body,headers=headers or {})
        response=client.getresponse();data=response.read();status=response.status;client.close()
        return status,data
    def test_static_and_health(self):
        self.assertEqual(self.request('/')[0],200)
        status,data=self.request('/api/lyrics/health')
        self.assertEqual(status,200);self.assertTrue(json.loads(data)['local'])
    def test_host_origin_and_csrf(self):
        self.assertEqual(self.request('/api/lyrics/health',headers={'Host':'attacker.example'})[0],403)
        self.assertEqual(self.request('/api/lyrics/health',headers={'Origin':'https://attacker.example'})[0],403)
        self.assertEqual(self.request('/api/lyrics/jobs','POST',body=b'x'*50)[0],403)
        self.assertEqual(self.request('/api/lyrics/jobs','POST',headers={'Origin':'https://attacker.example','X-WLS-Pilot':pilot.TOKEN},body=b'x'*50)[0],403)
    def test_upload_limit_and_paths(self):
        headers={'Origin':pilot.ORIGIN,'X-WLS-Pilot':pilot.TOKEN}
        self.assertEqual(self.request('/api/lyrics/jobs','POST',headers=headers,body=b'x')[0],413)
        self.assertEqual(self.request('/%2e%2e/tools/lyrics-server.py')[0],403)
        self.assertEqual(self.request('/api/lyrics/jobs/unknown',headers={'X-WLS-Pilot':pilot.TOKEN})[0],404)
        self.assertEqual(self.request('/api/lyrics/jobs/unknown')[0],403)
    def test_worker_cleanup_on_cancel(self):
        with tempfile.NamedTemporaryFile(delete=False) as file:
            path=file.name
        job={'id':'cancel-test','state':'cancelled','cancel':threading.Event()}
        job['cancel'].set();pilot.ACTIVE=job['id']
        pilot.process_job(job,path,'es')
        self.assertFalse(Path(path).exists());self.assertIsNone(pilot.ACTIVE)

if __name__=='__main__':unittest.main()
