"""usage: versus.py OUTDIR OLDDIR [WEBDIR]  Two builds filmed the same way, frame by frame on volume.py's clock: rest, mid-throw, after the hits. The new one also from 30 degrees at the same instants, and thrown again at 50.
OLDDIR's three pictures are kept in OUTDIR and used again if they are there. The new build draws about one frame a second in software. Saves front.png (old on top) and turned.png."""
import sys,pathlib
from PIL import Image
D=pathlib.Path(sys.argv[1]);D.mkdir(parents=True,exist_ok=True);old=sys.argv[2];new=sys.argv[3] if len(sys.argv)>3 else str(pathlib.Path(__file__).resolve().parent.parent)
here=pathlib.Path(__file__).parent;src=(here/'capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")].replace("    g.goto(","    g.set_default_timeout(150000);g.add_init_script(CLOCK);g.goto(")
CLOCK=(here/'volume.py').read_text().split("CLOCK='''")[1].split("'''")[0]
for who,web,yaw in(('old',old,0),('new',new,0),('new50',new,50)):
    if who=='old' and (D/'old-after.png').exists():continue
    sys.argv=['x','gpu',str(D),web]
    exec(compile(head+'''
    ticks="n=>new Promise(r=>{const e=__n+n,f=()=>__n<e?setTimeout(f,5):r();f()})"
    def shot(n):
        g.evaluate('window.__ms=0');grab(g,S+who+'-'+n+'.png')
        if who=='new' and n!='rest':
            g.evaluate("window.__clean=1;window.__cam={yaw:30/57.3,pitch:.18}");g.evaluate(ticks,2);grab(g,S+'new30-'+n+'.png');g.evaluate("window.__cam={yaw:0,pitch:0}");g.evaluate(ticks,2);g.evaluate("window.__clean=0")
        g.evaluate('window.__ms=1000/60')
    g.wait_for_function('window.__n>2')
    if yaw:g.evaluate("y=>{window.__cam={yaw:y,pitch:.18}}",yaw/57.3)
    g.evaluate(ticks,18)
    if not yaw:shot('rest')
    g.focus('#c');g.evaluate('window.__ms=0');[g.keyboard.press(k) for k in ['ArrowUp']*3+['ArrowRight']];g.evaluate('window.__ms=1000/60');g.evaluate(ticks,11);shot('throw');g.evaluate(ticks,20);shot('after')
    print(who,'errors',er[:5])
''','versus','exec'))
w,h=Image.open(D/'new-rest.png').size
def sheet(f,R):
    o=Image.new('RGB',((w+10)*len(R[0])-10,(h+10)*len(R)-10),'#444')
    for j,r in enumerate(R):
        for i,n in enumerate(r):o.paste(Image.open(D/(n+'.png')),(i*(w+10),j*(h+10)))
    o.save(D/f)
sheet('front.png',[['old-rest','old-throw','old-after'],['new-rest','new-throw','new-after']]);sheet('turned.png',[['new30-throw','new30-after','new50-throw','new50-after']])
