"""usage: scorecam.py OUTDIR [wall 0-4] [yaw,pitch]  Drops the marble through a hoop and photographs the score by an exact clock: before, the stop, the break, the dark, the new hoop. Saves all.png"""
import sys,pathlib,tempfile
here=pathlib.Path(__file__).resolve().parent;src=(here/'capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")]
out=sys.argv[1];wall=sys.argv[2] if len(sys.argv)>2 else '4';ang=(sys.argv[3] if len(sys.argv)>3 else '0,0').split(',')
t=tempfile.mkdtemp();h=(here.parent/'index.html').read_text();i=h.rindex('window.__jelly=');(pathlib.Path(t)/'index.html').write_text(h[:i]+'window.__ev=s=>eval(s);'+h[i:])
sys.argv=['x','gpu',out,t]
exec(compile(head+f'''
    WALL={wall};ANG=[{ang[0]},{ang[1]}]
'''+'''
    ev=lambda s:g.evaluate('s=>__ev(s)',s)
    g.wait_for_timeout(3000);g.evaluate("window.requestAnimationFrame=()=>0");g.wait_for_timeout(1500)
    ev("window.NOW=performance.now()+1000;window.go=async n=>{for(let i=0;i<n;i++){NOW+=1000/60;await gpu.dev.queue.onSubmittedWorkDone();await new Promise(r=>setTimeout(r,1));frame(NOW)}await gpu.dev.queue.onSubmittedWorkDone()};prev=NOW;0")
    ev(f"hid=true;Object.assign(cam,{{yaw:{ANG[0]},pitch:{ANG[1]}}});hoop=null;spawn({WALL});appear();0");ims=[]
    def shot(n,frames):
        ev(f"go({frames})");ev("window.__cap=null;0")
        d=g.evaluate("""()=>new Promise(r=>{window.__cap=o=>{let s='';for(let i=0;i<o.d.length;i+=32768)s+=String.fromCharCode(...o.d.subarray(i,i+32768));r({w:o.w,h:o.h,row:o.row,bgra:o.bgra,d:btoa(s)})};__ev('go(1)')})""")
        im=Image.frombuffer('RGBA',(d['w'],d['h']),base64.b64decode(d['d']),'raw','BGRA' if d['bgra'] else 'RGBA',d['row'],1).convert('RGB');ims.append(im);print(n,ev("[SCORE.age.toFixed(3),WAVE.age.toFixed(3),dim.toFixed(2),!!hoop,score].join()"))
    shot('pop',3);shot('hoop',26)
    ev("{const a=hoop.axis,c=hoop.c;b.x=c[0]-a[0]*95+6;b.y=c[1]-a[1]*95;b.z=c[2]-a[2]*95;b.vx=a[0]*620;b.vy=a[1]*620;b.vz=a[2]*620;over=side()};0")
    shot('falling',5)
    for i in range(40):
        ev("go(1)")
        if ev("score")>0:break
    shot('stop',3);shot('break',6);shot('burst',9);shot('hologram',14);shot('hologram 2',22);shot('new hoop',40);shot('later',14);print(er[:3])
    o=Image.new('RGB',(796*5,1530*2))
    for i,m in enumerate(ims[:10]):o.paste(m,((i%5)*796,i//5*1530))
    o.thumbnail((1950,1950));o.save(S+'all.png')
''','cam','exec'))
