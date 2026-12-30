"""Waking up in a real page: all well, the check page, a program refused, a program that never comes, a black picture. usage: boot.py OUTDIR"""
import sys,pathlib,re
here=pathlib.Path(__file__).resolve().parent;out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
import http.server,threading,functools
from playwright.sync_api import sync_playwright
ARGS=re.search(r"args=(\[[^\]]*\])",(here/'capture.py').read_text())
w=out/'web';w.mkdir(exist_ok=True);h=(here.parent/'index.html').read_text();(w/'index.html').write_text(h.replace("60,'building the programs'","6,'building the programs'"))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(w)));threading.Thread(target=s.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{s.server_port}/index.html';bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok  ' if v else 'FAIL',n,x,flush=True)
P="const D=GPUDevice.prototype,o=D.createRenderPipelineAsync;D.createRenderPipelineAsync=function(d){if(d.label==='scene')return %s;return o.call(this,d)};"
CASES={'well':('',''),'check':('','#check'),'refused':(P%"Promise.reject(Error('scene refused, a test'))",''),'never':(P%"new Promise(()=>{})",''),'black':("window.__skip=['tube']",''),'refused, checked':(P%"Promise.reject(Error('scene refused, a test'))",'#check')}
with sync_playwright() as p:
    br=p.chromium.launch(args=eval(ARGS[1]) if ARGS else [])
    for n,(js,tail) in CASES.items():
        g=br.new_context(viewport={'width':393,'height':660},device_scale_factor=1).new_page()
        if js:g.add_init_script(js)
        g.goto(U+tail);seen=''
        for i in range(60):
            g.wait_for_timeout(500);t=g.evaluate("(()=>{const e=document.getElementById('boot');return e&&!e.hidden?e.textContent:''})()");seen=max(seen,t,key=len);e=g.evaluate("window.__koi?__koi().engine:''")
            if n=='well' and e=='webgpu' and not t:break
            if n in('refused','never','black') and e=='webgl':break
            if n=='check' and 'brightest' in t:break
            if n=='refused, checked' and 'older engine' in t:break
        old=not g.evaluate("document.getElementById('old').hidden")
        if n=='well':ok('all well: a picture, and no words left over',e=='webgpu' and not old,seen[:40].replace('\n',' '))
        elif n=='check':ok('the check page tells every step',all(k in t for k in('adapter','device','built scene','fluid','brightest')),'\n'+t)
        elif n=='refused, checked':ok('and says who refused','scene refused' in t)
        else:ok(n+': the plain marble, with a word why',e=='webgl' and old,[e,old,g.url[-8:]])
        g.wait_for_timeout(400);g.screenshot(path=str(out/(n.replace(', ','_')+'.png')));g.context.close()
print('all ok' if not bad else f'{bad} FAILED')
