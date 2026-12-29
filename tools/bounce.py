"""How long and how hard it bounces after a throw: counts wall hits per second. usage: bounce.py OUTDIR"""
import pathlib
src=(pathlib.Path(__file__).parent/'hold.py').read_text()
i=src.index("    grab(g,S+'h1.png')");j=src.index("''','hold'")
exec(compile(src[:i]+'''    g.wait_for_timeout(700);print('still held',J()['holder'],round(J()['z']));g.mouse.move(k[0]-20,k[1]-60);g.wait_for_timeout(16);g.mouse.move(k[0]-50,k[1]-170);g.wait_for_timeout(16);g.mouse.up();g.evaluate("V.length=0")
    for s in range(14):
        n=g.evaluate('V.length');g.wait_for_timeout(1000);v=g.evaluate('V');q=J();print(s+1,'s  hits',len(v)-n,'speed',round((q['vx']**2+q['vy']**2)**.5),'z',round(q['z']),v[n:][:8])
    print(er[:3])
'''+src[j:],'bounce','exec'))
