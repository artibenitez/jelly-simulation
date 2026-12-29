"""usage: capture.py gpu|gl OUTDIR [WEBDIR]  Plays a throw and a swipe, saves m1..m6.png and mm.png (all six), prints state and page errors.
The browser flags matter: without the Vulkan ones WebGPU never finishes a frame here."""
import functools as _f,builtins
print=_f.partial(builtins.print,flush=True)
import sys,http.server,threading,functools
from playwright.sync_api import sync_playwright as P
from PIL import Image
import pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
mode=sys.argv[1] if len(sys.argv)>1 else 'gpu'
S=sys.argv[2].rstrip('/')+'/'
pathlib.Path(S).mkdir(parents=True,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(pathlib.Path(sys.argv[3]).resolve() if len(sys.argv)>3 else ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start()
import base64,io
def grab(g,f):
    if mode=='gl':g.screenshot(path=f);return 'gl'
    d=g.evaluate("""()=>new Promise(r=>{window.__cap=o=>{let s='';for(let i=0;i<o.d.length;i+=32768)s+=String.fromCharCode(...o.d.subarray(i,i+32768));r({w:o.w,h:o.h,row:o.row,bgra:o.bgra,d:btoa(s)})}})""")
    im=Image.frombuffer('RGBA',(d['w'],d['h']),base64.b64decode(d['d']),'raw','BGRA' if d['bgra'] else 'RGBA',d['row'],1).convert('RGB');im.save(f);return im.getextrema()
with P() as p:
    br=p.chromium.launch(args=['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-vulkan=swiftshader','--use-angle=vulkan']);x=br.new_context(viewport={'width':393,'height':760},device_scale_factor=2,has_touch=True);g=x.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if 'GPU stall' not in m.text else 0)
    g.add_init_script("window.__still=1;window.V=[];navigator.vibrate=n=>{V.push(n);return true}")
    g.goto(f'http://127.0.0.1:{s.server_port}/index.html'+('#webgl' if mode=='gl' else ''));J=lambda:g.evaluate('__jelly()')
    g.wait_for_timeout(15000);print(grab(g,S+'m1.png'));s1=J();print(s1);print(er[:3])
    g.mouse.move(s1['x'],s1['y']);g.mouse.down();print('held',J()['holder']);g.mouse.move(200,500,steps=3);g.mouse.move(330,120,steps=2);g.mouse.up()
    for i in(2,3):g.wait_for_timeout(700);print(grab(g,S+f'm{i}.png'))
    print(J(),g.evaluate('V'));g.wait_for_timeout(9000);s1=J()
    sx=50 if s1['x']>196 else 345
    g.mouse.move(sx,s1['y']);g.mouse.down();g.wait_for_timeout(300);g.mouse.move((sx+s1['x'])/2,s1['y']);g.wait_for_timeout(150);g.mouse.move(s1['x'],s1['y'])
    for i in(4,5,6):g.wait_for_timeout(500);print(grab(g,S+f'm{i}.png'))
    print('err',er[:4])
    o=Image.new('RGB',(786*3+20,1520*2+10),'#444')
    for i in range(6):o.paste(Image.open(S+f'm{i+1}.png'),((i%3)*796,(i//3)*1530))
    o.save(S+'mm.png')
    Image.open(S+'m1.png').crop((150,700,650,1200)).save(S+'mz.png')
