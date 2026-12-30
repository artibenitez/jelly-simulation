"""usage: preview.py  Photographs preview.jpg (1200 x 630, for text messages) in the game itself: a koi close by, the hoop, the marble on its way, and the name in the game's own dots"""
import sys,pathlib,tempfile
ROOT=pathlib.Path(__file__).resolve().parent.parent;src=(ROOT/'tools/capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")]
head=head.replace("'width':393,'height':760","'width':1200,'height':678")
h=(ROOT/'index.html').read_text()
def put(a,b):
    global h
    assert h.count(a)==1,a;h=h.replace(a,b)
put("intro:['SIMULATION','INITIATED']","intro:['THE KOI','GAUNTLET']");put('let dimmed=.55*u.RO.z;','let dimmed=0.;') # the name in place of the words, and no dimming behind it
put('sayZ=()=>','sayZ=()=>Math.floor(hw/66)||');put('sayY=()=>','sayY=()=>.27,_y=()=>')
t=tempfile.mkdtemp();i=h.rindex('window.__koi=');(pathlib.Path(t)/'index.html').write_text(h[:i]+'window.__ev=s=>eval(s);'+h[i:]);sys.argv=['x','gpu',t,t]
exec(compile(head+'''
    ev=lambda s:g.evaluate('s=>__ev(s)',s)
    g.wait_for_timeout(3000);g.evaluate("window.requestAnimationFrame=()=>0");g.wait_for_timeout(1000)
    ev("window.NOW=performance.now()+1000;window.go=async n=>{for(let i=0;i<n;i++){NOW+=1000/60;await gpu.dev.queue.onSubmittedWorkDone();await new Promise(r=>setTimeout(r,1));frame(NOW)}await gpu.dev.queue.onSubmittedWorkDone()};prev=NOW;0")
    ev("""hid=true;hintOn=0;tint=30;setGame(true);ROUND.age=.75;wallClock=()=>({n:0,light:0,alarm:0});koiStep=()=>{};
      window.fish=(x,y,z,yaw,L,kind,ph=.5,bend=.30)=>{const p=new Float32Array(24);let X=x,Y=y,Z=z;for(let i=0;i<8;i++){p.set([X,Y,Z],i*3);const a=yaw+bend*Math.sin(i*.8+ph)*(i/7);X-=Math.cos(a)*L/7;Z-=Math.sin(a)*L/7}return{p,len:L,girth:L*.13,kind,seed:.5,fade:1,blur:0,hit:[0,0,0]}};
      KOI.length=0;KOI.push(fish(W*.50,H*.745,60,Math.PI-.16,262,2,.5,.22),fish(W*1.02,H*.22,520,Math.PI-.12,200,0,2),fish(W*.02,H*.98,620,.12,190,3,1));0""")
    ev("go(3)")
    ev("spawn(.3);hoop.home=hoop.c=[W*.06,H*.55,330];hoop.sway=[0,0];hoop.grow=1;WAVE.age=9;WAVE.shards=0;gpu.hits.length=0;Object.assign(b,{x:W*.33,y:H*.80,z:110,vx:-800,vy:-420,vz:900});ROUND.age=.75;0");ev("go(4)")
    d=g.evaluate("""()=>new Promise(r=>{window.__cap=o=>{let s='';for(let i=0;i<o.d.length;i+=32768)s+=String.fromCharCode(...o.d.subarray(i,i+32768));r({w:o.w,h:o.h,row:o.row,bgra:o.bgra,d:btoa(s)})};__ev('go(1)')})""")
    im=Image.frombuffer('RGBA',(d['w'],d['h']),base64.b64decode(d['d']),'raw','BGRA' if d['bgra'] else 'RGBA',d['row'],1).convert('RGB')
    im.resize((1200,630),Image.LANCZOS).save(ROOT/'preview.jpg',quality=86,optimize=True,progressive=True);print(d['w'],d['h'],(ROOT/'preview.jpg').stat().st_size,er[:3])
''','preview','exec'))
