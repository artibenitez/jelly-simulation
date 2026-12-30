"""The box turns, in a real page: every button in every phase, twenty turns, presses in the middle, reduced motion, a phone that will not copy the picture, the screen rotated, the page put away and the chip lost in the middle of a turn; and the traps of Safari 26 in the programs. usage: turn.py OUTDIR [WEBDIR] [old|gpu]
No screenshot shows the new engine here (its canvas comes out black in this browser), so there the state is checked, not the look. Without a third word both engines; the older one is quick here and turns the same way, so most is played there, with the crown unhidden by hand."""
import sys,http.server,threading,functools,re,pathlib,io,time
from playwright.sync_api import sync_playwright
from PIL import Image
here=pathlib.Path(__file__).resolve().parent;out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);src=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else here.parent;which=sys.argv[3] if len(sys.argv)>3 else 'both'
w=out/'web';w.mkdir(exist_ok=True);h=(src/'index.html').read_text();i=h.rindex('window.__koi=');(w/'index.html').write_text((h[:i]+'window.__ev=s=>eval(s);'+h[i:]).replace('now-leg.since>400','now-leg.since>(window.__late||400)'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(w)));threading.Thread(target=s.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{s.server_port}/index.html'
ARGS=eval(re.search(r"args=(\[[^\]]*\])",(here/'capture.py').read_text())[1]);bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok  ' if v else 'FAIL',n,x,flush=True)
NOCOPY="{const d=CanvasRenderingContext2D.prototype,f=d.drawImage;d.drawImage=function(i,...a){if(i.id==='c')return;return f.call(this,i,...a)}}" # hands over nothing
SPY="""window.__made=[];window.__code=[];{const m=GPUDevice.prototype.createShaderModule;GPUDevice.prototype.createShaderModule=function(d){__code.push([d.label||'?',d.code]);return m.call(this,d)};const rd=GPUAdapter.prototype.requestDevice;GPUAdapter.prototype.requestDevice=async function(...a){const d=await rd.apply(this,a);let lose;const live=new Map();for(const k of['createTexture','createBuffer']){const f=d[k].bind(d);d[k]=o=>{const x=f(o),kill=x.destroy.bind(x);live.set(x,k==='createBuffer'?o.size:1);x.destroy=()=>{live.delete(x);kill()};return x}}window.__live=()=>[live.size,[...live.values()].reduce((a,b)=>a+b,0)];Object.defineProperty(d,'lost',{value:new Promise(r=>lose=r)});__made.push(()=>{d.destroy();lose({reason:'unknown',message:'test'})});return d}}"""
REST="""(()=>{const s=e=>[e.style.transform,e.style.opacity,e.style.visibility].join(''),g=$('ghost');return{side:TURN.side,show:TURN.show,wheel:TURN.wheel,busy:TURN.busy,phase:ROUND.phase,left:ROUND.left,koi:KOI.length,game,c:s(c),dialOn:$('dial').classList.contains('on'),ghost:g.hidden?0:1,big:g.width*g.height}})()"""
with sync_playwright() as p:
    br=p.chromium.launch(args=ARGS)
    class Page:
        def __init__(q,gpu=False,js='',size=(393,700),**o):
            q.x=br.new_context(viewport={'width':size[0],'height':size[1]},device_scale_factor=1,has_touch=True,**o);q.g=q.x.new_page();q.er=[];q.g.on('pageerror',lambda e:q.er.append(str(e)));js and q.g.add_init_script(js);q.g.goto(U+('' if gpu else '#webgl'))
            q.g.wait_for_function("window.__koi&&__koi().drawn>3"+("&&__koi().engine==='webgpu'" if gpu else ''),timeout=120000);gpu or q.ev("$('mode').hidden=false;$('old').hidden=true;0")
        def ev(q,x):return q.g.evaluate('s=>__ev(s)',x)
        def tap(q,sel):q.g.touchscreen.tap(*q.g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}",sel))
        def off(q):q.g.touchscreen.tap(20,40) # beside the wheel
        def rest(q,ms=20000):q.g.wait_for_function("__ev('!TURN.busy')",timeout=ms);q.g.wait_for_timeout(120);return q.ev(REST)
        def clean(q,r):
            want='wheel' if r['wheel'] else 'gauntlet' if r['side']=='arena' else 'garden'
            return not r['busy'] and not r['ghost'] and (r['big']<=1 or r['big']==45000) and r['c']=='' and r['dialOn']==r['wheel'] and r['show']==want and (r['side']=='arena')==(r['phase']!='off') and r['koi']=={'garden':14,'gauntlet':5,'wheel':8}[want]
        def light(q,f):
            im=Image.open(io.BytesIO(q.g.screenshot())).convert('RGB');im.save(out/f);return max(e[1] for e in im.crop((0,0,im.width,im.height-70)).getextrema())
    if which!='gpu':
        q=Page();r=q.ev(REST);ok('opens in the garden',r['show']=='garden' and q.clean(r),r)
        for ph in('off','intro','count','play','last','over'):
            if ph!='off':q.tap('#mode');q.rest();q.ev(f"roundTo('{ph}');ROUND.left=20;0")
            a=q.ev(REST);q.tap('#bead');q.g.wait_for_timeout(60);mid=q.ev('TURN.busy');b=q.rest();q.g.wait_for_timeout(700);b2=q.ev(REST);q.off();e=q.rest()
            ok(f'{ph}: to the wheel and back, and the round waits',mid and b['wheel'] and q.clean(b) and b2['phase']==a['phase'] and b2['left']==b['left'] and q.clean(e) and e['side']==a['side'] and e['phase'] in(a['phase'],'count','play','last','over'),[a['phase'],b2['phase'],e['phase'],round(a['left']-e['left'],2)])
            if ph!='off':q.tap('#mode');d=q.rest();ok(f'{ph}: the crown leads home',d['show']=='garden' and q.clean(d),'' if q.clean(d) else d)
        q.tap('#mode');q.rest();q.ev("roundTo('play');0");q.g.keyboard.press('Escape');q.g.wait_for_timeout(300);d=q.rest();ok('Escape in a round: the side and the game agree',q.clean(d),'' if q.clean(d) else d)
        if d['side']=='arena':
            if d['phase']=='off':q.ev("setGame(true)")
            q.tap('#mode');q.rest()
        q.tap('#bead');q.rest();q.g.keyboard.press('Escape');d=q.rest();ok('Escape at the wheel turns back',not d['wheel'] and q.clean(d))
        for n in range(20):
            q.tap('#mode' if n%3 else '#bead')
            for k in range(n%4):q.g.wait_for_timeout(90);q.tap(['#mode','#bead'][k%2])
            d=q.rest()
            if d['wheel']:q.off();d=q.rest()
            if not q.clean(d):break
        ok('twenty turns with presses in the middle: always lands, side, game and koi agree',n==19 and q.clean(d),d)
        if d['side']!='arena':q.tap('#mode');q.rest()
        q.ev("roundTo('play');0");a=q.ev("Object.assign(b,{x:W*.3,y:H*.4,z:R,vx:0,vy:0,vz:0});(()=>{const m=seen(),p=shown(m.x,m.y),r=c.getBoundingClientRect();return[p[0]+r.left,p[1]+r.top,r.width,$('stage').clientWidth]})()")
        cd=q.x.new_cdp_session(q.g);T=lambda t,*P:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in P]})
        T('touchStart',(a[0],a[1]));q.g.wait_for_timeout(300);T('touchMove',(250,300));q.g.wait_for_timeout(700);z=q.ev("(()=>{const m=seen(),p=shown(m.x,m.y);return[p[0],p[1],holder!==null]})()");T('touchEnd');ok('after all that a finger holds the marble right under it',z[2] and abs(z[0]-250)<1.5 and abs(z[1]-300)<1.5 and a[2]==a[3],z)
        q.tap('#mode');q.rest();q.ev('TURN.last=1.2;0');q.tap('#mode');q.g.wait_for_timeout(500);q.g.set_viewport_size({'width':760,'height':393});d=q.rest();s1=q.ev("[c.width,Math.round($('stage').clientWidth*devicePixelRatio)]");ok('rotated in the middle of a turn: lands, and fits',q.clean(d) and d['side']=='arena' and abs(s1[0]-s1[1])<4,s1)
        q.tap('#bead');q.g.wait_for_timeout(400);q.g.set_viewport_size({'width':393,'height':700});q.rest();q.off();d=q.rest();ok('and on the way to the wheel',q.clean(d) and not d['wheel'],'' if q.clean(d) else d)
        q.tap('#mode');q.g.wait_for_timeout(300);cd.send('Page.enable');cd.send('Page.setWebLifecycleState',{'state':'frozen'});time.sleep(2);cd.send('Page.setWebLifecycleState',{'state':'active'});d=q.rest();ok('put away in the middle: has landed when it comes back',q.clean(d) and d['side']=='front',d['side'])
        ok('no errors',not q.er,q.er[:3]);q.x.close()
        q=Page(reduced_motion='reduce');q.ev("window.__seen=[];(function l(){const E=[c,ghost];__seen.push([E.map(e=>e.style.transform).join(''),E.map(e=>+e.style.opacity||0).join()]);requestAnimationFrame(l)})();0");t=[];good=True
        for sel in('#bead','x','#mode','#mode'):
            t0=time.time();q.off() if sel=='x' else q.tap(sel);d=q.rest();t.append(round((time.time()-t0)*1000));good=good and q.clean(d)
        seen=q.g.evaluate('__seen');ok('reduced motion: never a turn, but a quick fade',good and not any('rotate' in x[0] for x in seen) and any(re.search(r'0\.[1-9]',x[1]) for x in seen) and not q.er,t);q.x.close()
        q=Page(js=NOCOPY);q.g.add_style_tag(content='.pane{display:none!important}');q.ev('TURN.last=3;0');low=[] # the dusk of a side that turns away is George\'s, and may be as dark as he likes: here it is the picture under it that counts
        for sel in('#mode','#mode','#bead'):
            q.tap(sel)
            for k in range(3):q.g.wait_for_timeout(250);low.append([round(q.ev('TURN.k'),2),q.light(f'nocopy{sel[1]}{k}.png')])
            d=q.rest()
        ok('no copy to be had: it still turns, lands, and the picture under the dusk is never black',q.clean(d) and d['wheel'] and all(l>40 for k,l in low if abs(k-.5)>.2 and k>0) and not q.er,low);q.x.close()
    if which!='old':
        q=Page(True,js=SPY+'window.__late=6000;',size=(320,560));q.g.wait_for_timeout(1500)
        code=q.g.evaluate('__code');traps=[]
        for n,t in code:
            t=re.sub(r'//[^\n]*|/\*.*?\*/','',t,flags=re.S);traps+=[(n,x) for x in re.findall(r'\boverride\b|\b_\w+',t)]
        ok('no program has an override constant or a name that begins with an underscore (Safari 26)',len(code)>8 and not traps,[len(code),traps[:5]])
        d=q.ev(REST);ok('new engine: opens in the garden, all its koi there',q.clean(d) and d['show']=='garden');None
        for sel,name in(('#mode','gauntlet'),('#mode','garden'),('#bead','wheel')):
            q.ev("TURN.last=8;0");q.tap(sel);q.g.wait_for_function("__ev('!wantStill&&TURN.k>.12&&TURN.k<.5')",timeout=60000);d=q.ev(REST);f=q.ev('KOI.filter(f=>f.fade>.9).length');ok(f'to the {name}: the old picture rides away, and the koi are there from the first moment',q.ev('!STILL.bad&&STILL.good>0') and d['ghost']==1 and not q.ev('BOOT.bad.length') and f>=d['koi']-2,[d['koi'],f,d['ghost']]);d=q.rest(60000);ok('  lands',q.clean(d) and d['show']==name)
        q.off();q.rest(60000);q.ev("TURN.last=4;0");q.tap('#mode');q.g.wait_for_timeout(700);q.g.evaluate('__made.at(-1)()');d=q.rest(60000);ok('the chip lost in the middle: lands all the same',q.clean(d) and d['side']=='arena',d['side'])
        q.g.wait_for_function('__made.length>1',timeout=60000);q.g.wait_for_timeout(8000);n=q.ev('stats.drawn');q.g.wait_for_timeout(5000);ok('and draws again with the new one',q.ev('stats.drawn')>n)
        # fifty turns: what the chip holds, and what the page holds, before and after
        L=lambda:q.g.evaluate('__live()');q.ev("TURN.last=.2;0");q.rest(60000)
        def go(n):
            for i in range(n):q.ev(["turnGame(true)","turnGame(false)","openWheel()","closeWheel()"][i%4]+",0");q.g.wait_for_timeout(30);q.rest(90000)
        go(4);q.g.wait_for_timeout(2500);a=L();go(48);q.g.wait_for_timeout(2500);z=L();d=q.ev(REST);ok('fifty turns: the chip holds what it held',a==z and d['big']<=1,[a,z,q.ev('STILL.good')])
        q.g.evaluate('__made.at(-1)()');q.tap('#mode');d=q.rest(60000);ok('lost just before a turn: does not wait for ever',q.clean(d) and d['side']=='front',d['side']);ok('no page errors',not q.er,q.er[:3]);q.x.close()
print('all ok' if not bad else f'{bad} FAILED');sys.exit(bad>0)
