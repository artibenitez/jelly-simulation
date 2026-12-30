"""usage: preview.py  Photographs preview-2.jpg (1200 x 630, for text messages) in the game itself: the garden by day: sunbeams between the lily pads, a koi close by, and the name in the game's own dots"""
import sys,pathlib,tempfile
ROOT=pathlib.Path(__file__).resolve().parent.parent;src=(ROOT/'tools/capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")]
head=head.replace("'width':393,'height':760","'width':800,'height':1652")
h=(ROOT/'index.html').read_text()
def put(a,b):
    global h
    assert h.count(a)==1,a;h=h.replace(a,b)
put('nameZ=()=>','nameZ=()=>Math.floor(hw*.70/wide(NAME,1))||');put('openY=()=>','openY=()=>.2445,openYold=()=>') # the name large, at the foot of the part that is cut out
t=tempfile.mkdtemp();i=h.rindex('window.__koi=');(pathlib.Path(t)/'index.html').write_text(h[:i]+'window.__ev=s=>eval(s);'+h[i:]);sys.argv=['x','gpu',t,t]+sys.argv[1:]
exec(compile(head+'''
    ev=lambda s:g.evaluate('s=>__ev(s)',s)
    g.wait_for_timeout(3000);g.evaluate("window.requestAnimationFrame=()=>0");g.wait_for_timeout(1000)
    ev("window.NOW=performance.now()+1000;window.go=async n=>{for(let i=0;i<n;i++){NOW+=1000/60;await gpu.dev.queue.onSubmittedWorkDone();await new Promise(r=>setTimeout(r,1));frame(NOW)}await gpu.dev.queue.onSubmittedWorkDone()};prev=NOW;0")
    ev("""hid=false;hintOn=1;gardenStep=()=>{};tint=40;touchedOnce=true;DAWN.at=[W/2,30];DAWN.k=1;SUNS.garden=1.35;t=T0;koiStep=()=>{};lilyStep=()=>{};
      window.fish=(x,y,z,yaw,L,kind,ph=.5,bend=.30)=>{const p=new Float32Array(24);let X=x,Y=y,Z=z;for(let i=0;i<8;i++){p.set([X,Y,Z],i*3);const a=yaw+bend*Math.sin(i*.8+ph)*(i/7);X-=Math.cos(a)*L/7;Z-=Math.sin(a)*L/7}return{p,len:L,girth:L*.13,kind,seed:.5,fade:1,blur:0,hit:[0,0,0]}};
      const at=(x,y,z)=>[W/2+(x-W/2)*(EYE+z)/EYE,H/2+(y-H/2)*(EYE+z)/EYE,z];
      KOI.length=0;KOI.push(fish(...at(150,140,60),Math.PI-.16,176,0,.5,.22),fish(...at(112,128,330),.30,100,2,2),fish(...at(350,60,420),Math.PI+.4,120,1,1));
      const L=[[.27,78,50,2.2],[.80,92,40,.9],[.50,235,54,3.4],[.88,330,44,1.2],[.14,300,40,5],[.62,520,60,2],[.30,560,56,4]];PADS.forEach((p,i)=>{const q=L[i%L.length];Object.assign(p,{x:W*q[0],z:q[1],r:q[2],turn:q[3],tilt:[.05,-.10],dip:0})});0""".replace('T0',sys.argv[4] if len(sys.argv)>4 else '63'))
    ev("go(8)")
    d=g.evaluate("""()=>new Promise(r=>{window.__cap=o=>{let s='';for(let i=0;i<o.d.length;i+=32768)s+=String.fromCharCode(...o.d.subarray(i,i+32768));r({w:o.w,h:o.h,row:o.row,bgra:o.bgra,d:btoa(s)})};__ev('go(1)')})""")
    im=Image.frombuffer('RGBA',(d['w'],d['h']),base64.b64decode(d['d']),'raw','BGRA' if d['bgra'] else 'RGBA',d['row'],1).convert('RGB')
    im=im.crop((0,0,d['w'],round(d['w']*.525)));im.resize((1200,630),Image.LANCZOS).save(ROOT/'preview-2.jpg',quality=86,optimize=True,progressive=True);print(d['w'],d['h'],(ROOT/'preview-2.jpg').stat().st_size,er[:3])
''','preview','exec'))
