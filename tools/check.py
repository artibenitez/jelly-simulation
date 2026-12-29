"""No pictures: loads the page in both engines, lets it run, throws the marble, prints page errors. usage: check.py [WEBDIR]"""
import sys,pathlib
web=sys.argv[1] if len(sys.argv)>1 else str(pathlib.Path(__file__).resolve().parent.parent)
src=(pathlib.Path(__file__).parent/'capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")]
for m in('gpu','gl'):
    sys.argv=['x',m,'/tmp/check',web]
    exec(compile(head+'''
    g.wait_for_timeout(4000);g.focus('#c')
    for a in ((0,0),(.5,.3),(-.95,-.6)):
        g.evaluate("([yaw,pitch])=>{window.__cam={yaw,pitch}}",a);[g.keyboard.press(k) for k in ('ArrowUp','ArrowUp','ArrowLeft')];g.wait_for_timeout(1200)
    q=J();print(m,q['engine'],round(q['x']),round(q['y']),'hits',len(g.evaluate('V')),'errors',er[:4])
''','check','exec'))
