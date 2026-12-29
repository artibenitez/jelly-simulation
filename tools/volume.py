"""usage: volume.py OUTDIR [WEBDIR] [yaw ...]  The flat jelly (top) and the volume (bottom) at the same moments: at rest, then just after a throw from each angle. One page, both fluids running. Saves side.png."""
import sys,pathlib
from PIL import Image
D=pathlib.Path(sys.argv[1]);D.mkdir(parents=True,exist_ok=True);web=sys.argv[2] if len(sys.argv)>2 else str(pathlib.Path(__file__).resolve().parent.parent);yaws=[float(a) for a in sys.argv[3:]] or [0,.52,.87]
src=(pathlib.Path(__file__).parent/'capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")]
sys.argv=['x','gpu',str(D),web]
# our own clock: every frame is 1/60 s and waits until the last one is drawn, so slow software drawing cannot make the jelly miss time. __ms=0 all but stops it (1 ms a frame)
CLOCK='''window.__ms=1000/60;window.__n=0;{let clock=1000,open=0;const raf=requestAnimationFrame.bind(window),sub=GPUQueue.prototype.submit;GPUQueue.prototype.submit=function(...a){sub.apply(this,a);open++;const f=()=>open--;this.onSubmittedWorkDone().then(f,f)};
let seen=0;window.requestAnimationFrame=cb=>raf(function go(){if(open>0)return raf(go);clock+=__ms;__n++;cb(clock)})}'''
head=head.replace("    g.goto(","    g.add_init_script(CLOCK);g.goto(")
exec(compile(head+'''
    N=[];g.evaluate("window.__both=1");ticks="n=>new Promise(r=>{const e=__n+n,f=()=>__n<e?setTimeout(f,5):r();f()})"
    def pair(n):
        g.evaluate('window.__ms=0;window.__clean=1')
        for m,v in (('flat','1'),('vol','0')):
            g.evaluate("window.__flat="+v);g.evaluate(ticks,2);grab(g,S+n+'-'+m+'.png')
        g.evaluate('window.__ms=1000/60;window.__clean=0');N.append(n)
    g.wait_for_timeout(3000);g.evaluate(ticks,60);pair('rest');g.focus('#c')
    for y in yaws:
        g.evaluate("y=>{window.__cam={yaw:y,pitch:y?.18:0}}",y)
        s=J();[g.keyboard.press(k) for k in ['ArrowUp' if s['y']>380 else 'ArrowDown']*3+['ArrowLeft' if s['x']>196 else 'ArrowRight']*2]
        g.evaluate(ticks,16);pair('y%d'%round(y*57.3));q=J();print(y,round(q['x']),round(q['y']),round(q['z']),round(q['vx']),round(q['vy']))
    print('frames',g.evaluate('__n'));print('errors',er[:5])
    w,h=Image.open(S+'rest-vol.png').size;o=Image.new('RGB',((w+10)*len(N),h*2+10),'#444')
    for i,n in enumerate(N):
        for j,m in enumerate(('flat','vol')):o.paste(Image.open(S+n+'-'+m+'.png'),(i*(w+10),j*(h+10)))
    o.save(S+'side.png');print(o.size)
''','volume','exec'))
