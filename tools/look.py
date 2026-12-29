"""usage: look.py OUTDIR [gpu|gl|both] [WEBDIR] [yaw,pitch ...]  Rest, hard hit in a corner, then the box from each given angle. Prints page errors and a contact sheet all.png."""
import sys,pathlib,re
from PIL import Image
D=pathlib.Path(sys.argv[1]);D.mkdir(parents=True,exist_ok=True);which=sys.argv[2] if len(sys.argv)>2 else 'gpu';web=sys.argv[3] if len(sys.argv)>3 else str(pathlib.Path(__file__).resolve().parent.parent)
cams=[tuple(map(float,a.split(','))) for a in sys.argv[4:]]
src=(pathlib.Path(__file__).parent/'capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")]
for m in(['gpu','gl'] if which=='both' else [which]):
    sys.argv=['x',m,str(D),web]
    exec(compile(head+'''
    N=[];
    def shot(n):
        grab(g,S+m+'-'+n+'.png');N.append(n)
    g.wait_for_timeout(9000);g.evaluate("(window.__cam={yaw:0,pitch:0},0)");shot('rest');print(m,J())
    g.focus('#c')
    for k in ['ArrowUp']*4+['ArrowRight']*3:g.keyboard.press(k)
    for i in range(60):
        g.wait_for_timeout(60)
        if len(g.evaluate('V'))>0:break
    shot('hit');g.wait_for_timeout(150);shot('hit2');print('hits',g.evaluate('V'),J())
    for y,q in cams:
        g.evaluate("([yaw,pitch])=>{window.__cam={yaw,pitch}}",[y,q]);g.wait_for_timeout(1500);shot(f'y{y}p{q}')
    print(m,'errors',er[:5])
    I=[Image.open(S+m+'-'+n+'.png') for n in N];w,h=I[0].size;o=Image.new('RGB',((w+10)*len(I),h),'#444')
    for i,a in enumerate(I):o.paste(a,(i*(w+10),0))
    o.save(S+m+'-all.png')
    # corners and walls, twice as large
    o=Image.new('RGB',(420*len(I[:3])*2,840),'#444')
    for i,a in enumerate(I[:3]):
        for j,(x,yy) in enumerate([(0,0),(w-210,0),(0,h-210),(w-210,h-210)]):o.paste(a.crop((x,yy,x+210,yy+210)).resize((410,410),0),(i*840+(j%2)*420,(j//2)*420))
    o.save(S+m+'-corners.png')
''','look','exec'))
