"""One room, in a real page: the crown and the color wheel in every part of a round, the same water, marble and koi all the while; pressed in haste, rotated, put away, the chip lost in the middle; what the chip holds after fifty changes; and the traps of Safari 26 in the programs. usage: room.py OUTDIR [WEBDIR] [old|gpu]
No screenshot shows the new engine here (its canvas comes out black in this browser), so there the state is checked, not the look. What the buttons say, sound and focus: flow.py. The older engine has no koi and no gauntlet: only its marble and the wheel are played."""
import sys,http.server,threading,functools,re,pathlib,time
from playwright.sync_api import sync_playwright
here=pathlib.Path(__file__).resolve().parent;out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);src=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else here.parent;which=sys.argv[3] if len(sys.argv)>3 else 'both'
w=out/'web';w.mkdir(exist_ok=True);h=(src/'index.html').read_text();i=h.rindex('window.__koi=');(w/'index.html').write_text(h[:i]+'window.__ev=s=>eval(s);'+h[i:])
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(w)));threading.Thread(target=s.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{s.server_port}/index.html'
ARGS=eval(re.search(r"args=(\[[^\]]*\])",(here/'capture.py').read_text())[1]);bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok  ' if v else 'FAIL',n,x,flush=True)
SPY="""window.__made=[];window.__code=[];{const m=GPUDevice.prototype.createShaderModule;GPUDevice.prototype.createShaderModule=function(d){__code.push([d.label||'?',d.code]);return m.call(this,d)};const rd=GPUAdapter.prototype.requestDevice;GPUAdapter.prototype.requestDevice=async function(...a){const d=await rd.apply(this,a);let lose;const live=new Map();for(const k of['createTexture','createBuffer']){const f=d[k].bind(d);d[k]=o=>{const x=f(o),kill=x.destroy.bind(x);live.set(x,k==='createBuffer'?o.size:1);x.destroy=()=>{live.delete(x);kill()};return x}}window.__live=()=>[live.size,[...live.values()].reduce((a,b)=>a+b,0)];Object.defineProperty(d,'lost',{value:new Promise(r=>lose=r)});__made.push(()=>{d.destroy();lose({reason:'unknown',message:'test'})});return d}}"""
NOW="({place:ROOM.place,wheel:ROOM.wheel,phase:ROUND.phase,left:ROUND.left,age:ROUND.age,game,dial:$('dial').classList.contains('on'),b:[b.x,b.y,b.z],koi:KOI.length,here:KOI.filter(f=>f.fade>0&&!(f.rest>0)).length,room:koiRoom()})"
with sync_playwright() as p:
    br=p.chromium.launch(args=ARGS)
    class Page:
        def __init__(q,gpu,size,**o):
            q.x=br.new_context(viewport={'width':size[0],'height':size[1]},device_scale_factor=1,has_touch=True,**o);q.g=q.x.new_page();q.er=[];q.g.on('pageerror',lambda e:q.er.append(str(e)));gpu and q.g.add_init_script(SPY);q.g.goto(U+('' if gpu else '#webgl'))
            q.g.wait_for_function("window.__koi&&__koi().drawn>3"+("&&__koi().engine==='webgpu'" if gpu else ''),timeout=180000);gpu and q.ev("rungTo=()=>{};0") # what is slow here is this machine: the number of koi is not to follow it
        def ev(q,x):return q.g.evaluate('s=>__ev(s)',x)
        def tap(q,sel):q.g.touchscreen.tap(*q.g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}",sel))
        def off(q):q.g.touchscreen.tap(12,30) # beside the wheel
        def until(q,x,s=120):
            try:q.g.wait_for_function('s=>__ev(s)',arg=x,timeout=s*1000);return True
            except Exception:return False
        def drawn(q,n=3):k=q.ev('stats.drawn');return q.until(f'stats.drawn>={k+n}')
        def whole(q,d=None):
            d=d or q.ev(NOW);return d['wheel']==d['dial'] and (d['place']=='gauntlet')==d['game']==(d['phase']!='off') and not q.er
        def hold(q): # a finger on the marble, moved: does it lie right under it?
            a=q.ev("Object.assign(b,{x:W*.3,y:H*.4,z:R,vx:0,vy:0,vz:0});(()=>{const m=seen(),p=shown(m.x,m.y),r=c.getBoundingClientRect();return[p[0]+r.left,p[1]+r.top]})()");cd=q.x.new_cdp_session(q.g);T=lambda t,*P:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in P]});W,H=q.ev('[innerWidth,innerHeight]');to=(round(W*.6),round(H*.45))
            T('touchStart',a);q.drawn(2);T('touchMove',to);q.drawn(12);z=q.ev("(()=>{const m=seen(),p=shown(m.x,m.y),r=c.getBoundingClientRect();return[p[0]+r.left,p[1]+r.top,holder!==null]})()");T('touchEnd');return z[2] and abs(z[0]-to[0])<2 and abs(z[1]-to[1])<2,[round(z[0]-to[0],1),round(z[1]-to[1],1)]
        def away(q):
            cd=q.x.new_cdp_session(q.g);cd.send('Page.enable');cd.send('Page.setWebLifecycleState',{'state':'frozen'});time.sleep(2);cd.send('Page.setWebLifecycleState',{'state':'active'})
    if which!='gpu':
        q=Page(False,(393,700));ok('older engine: no crown, no gauntlet, its marble under the finger',q.ev("$('mode').hidden") and q.whole() and q.hold()[0],q.er[:2])
        q.tap('#bead');q.drawn();a=q.ev(NOW);q.off();q.drawn();b=q.ev(NOW);ok('the wheel comes and goes',a['wheel'] and q.whole(a) and not b['wheel'] and q.whole(b))
        for n in range(9):q.tap('#bead')
        q.g.keyboard.press('Escape');q.drawn();ok('pressed in haste: whole',q.whole());q.g.set_viewport_size({'width':760,'height':393});q.drawn();ok('rotated: the marble under the finger',*q.hold());ok('no errors',not q.er,q.er[:3]);q.x.close()
    if which!='old':
        q=Page(True,(320,560));code=q.g.evaluate('__code');traps=[]
        for n,t in code:
            t=re.sub(r'//[^\n]*|/\*.*?\*/','',t,flags=re.S);traps+=[(n,x) for x in re.findall(r'\boverride\b|\b_\w+',t)]
        ok('no program has an override constant or a name that begins with an underscore (Safari 26)',len(code)>8 and not traps,[len(code),traps[:5]])
        d=q.ev(NOW);ok('new engine: opens in the garden, dark, all its koi and the marble there',q.whole(d) and d['place']=='garden' and d['koi']==d['room']==14 and q.ev('!DAWN.at&&DAWN.k===0'),d)
        ok('the marble under the finger, in the garden, and the light has come',*(lambda z:(z[0] and q.ev('!!DAWN.at'),z[1]))(q.hold()))
        q.ev('window.__were=KOI.slice();0');q.tap('#mode');q.drawn(1);d=q.ev(NOW);ok('the crown: a round on the spot, the same koi, and not one is gone yet',q.whole(d) and d['phase']=='intro' and d['here']>=12 and q.ev('KOI.every((f,i)=>f===__were[i])'),d['here']);ok('  a while later five are left',q.until('KOI.filter(f=>f.fade>0).length===5'))
        for ph in('intro','count','play','last','over'):
            if q.ev('ROOM.place')=='garden':q.tap('#mode')
            q.ev(f"roundTo('{ph}');ROUND.left={'0' if ph in('last','over') else '20'};0");q.tap('#bead');q.drawn(2);a=q.ev(NOW);q.drawn(6);b=q.ev(NOW);same=(a['phase'],a['left'],a['b'])==(b['phase'],b['left'],b['b']) if ph!='over' else b['phase']=='over'
            q.off();q.drawn(1);e=q.ev(NOW);ok(f'{ph}: the wheel over it, and all stands; then it goes on',a['wheel'] and q.whole(a) and same and not e['wheel'] and q.whole(e) and e['place']=='gauntlet' and b['room']==5,[a['phase'],b['phase'],e['phase']])
            q.tap('#mode');q.drawn(1);d=q.ev(NOW);ok(f'{ph}: the crown ends it',d['place']=='garden' and q.whole(d))
        ok('and all fourteen come back',q.until('KOI.filter(f=>f.fade>.99||f.rest>0||f.mode!=="swim").length===14') and q.ev('KOI.every((f,i)=>f===__were[i])'))
        for n in range(24):
            q.tap('#mode' if n%3 else '#bead')
            if n%4==0:q.drawn(1)
        d=q.ev(NOW);ok('twenty-four presses in haste: whole',q.whole(d) and d['koi']==14,d);q.ev('setWheel(false);setPlace(false);tally();0')
        q.tap('#mode');q.g.set_viewport_size({'width':560,'height':320});q.drawn(4);ok('rotated as a round begins: fits, and the marble is under the finger',q.whole() and abs(q.ev("c.width-$('stage').clientWidth*devicePixelRatio"))<4,q.hold()[1]);q.tap('#bead');q.g.set_viewport_size({'width':320,'height':560});q.drawn(4);q.off();q.drawn(1);ok('and with the wheel up',q.whole() and not q.ev('ROOM.wheel'))
        q.away();ok('put away in a round: goes on when it comes back',q.drawn(3) and q.whole())
        q.tap('#mode');q.tap('#bead');q.g.evaluate('__made.at(-1)()');ok('the chip lost with the wheel up: draws again with a new one',q.until('window.__made.length>1') and q.drawn(4) and q.whole() and q.ev('ROOM.wheel'));q.off()
        L=lambda:q.g.evaluate('__live()')
        def go(n):
            for i in range(n):q.ev(["setPlace(true)","setWheel(true)","setWheel(false)","setPlace(false)"][i%4]+";tally();0");q.drawn(1)
        go(4);q.drawn(6);a=L();go(48);q.drawn(6);z=L();ok('fifty changes: the chip holds what it held',a==z and q.whole(),[a,z]);ok('no page errors',not q.er,q.er[:3]);q.x.close()
print('all ok' if not bad else f'{bad} FAILED');sys.exit(bad>0)
