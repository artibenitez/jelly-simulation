"""No pictures: resizes, turns the phone, changes the scene scale, walks through every saving rung and loses the graphics chip; counts live textures and buffers. usage: gpulife.py [WEBDIR]"""
import sys,pathlib
web=sys.argv[1] if len(sys.argv)>1 else str(pathlib.Path(__file__).resolve().parent.parent);src=(pathlib.Path(__file__).parent/'capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")]
sys.argv=['x','gpu','/tmp/gpulife',web]
SPY='''window.__made=[];{const rd=GPUAdapter.prototype.requestDevice;GPUAdapter.prototype.requestDevice=async function(...a){const d=await rd.apply(this,a);let lose;const live=new Map();Object.defineProperty(d,'lost',{value:new Promise(r=>lose=r)});
for(const k of['createTexture','createBuffer']){const f=d[k].bind(d);d[k]=o=>{const x=f(o),kill=x.destroy.bind(x);live.set(x,k==='createBuffer'?o.size:x.width*x.height*x.depthOrArrayLayers*(/16/.test(o.format)?8:4));x.destroy=()=>{live.delete(x);kill()};return x}}
__made.push({live,lose:()=>{d.destroy();lose({reason:'unknown',message:'test'})}});return d}}
window.__live=()=>{const l=__made.at(-1).live;return[l.size,+([...l.values()].reduce((a,b)=>a+b,0)/1e6).toFixed(2)]}'''
exec(compile(head.replace("    g.goto(","    g.add_init_script(SPY);g.goto(")+'''
    bad=[]
    def ok(n,v,t=''):
        print('ok  ' if v else 'FAIL',n,t);v or bad.append(n)
    L=lambda:g.evaluate('__live()');step=lambda ms=2500:g.wait_for_timeout(ms)
    step(7000);g.evaluate('window.__rung(0)');step();a=L();print('at first, on the top rung',a)
    for i in range(3):
        g.set_viewport_size({'width':844,'height':390});step();wide=L();g.set_viewport_size({'width':393,'height':760});step()
    ok('turned six times: as many as before',L()==a,[a,wide,L()])
    for w in range(393,430,6):g.set_viewport_size({'width':w,'height':760-(w-393)*2});step(400)
    g.set_viewport_size({'width':393,'height':760});step();ok('pulled at the edges',L()==a,L())
    for r in (3,5,6,7,6,4,0):
        g.evaluate('window.__rung('+str(r)+')');step(1800);q=J();print('rung',q['rung'],'scale',q['scale'],'thrift',q['thrift'],L(),er[:2])
    ok('every rung and back',L()==a and J()['rung']==0,L())
    g.evaluate('window.__rung(8)');step(600);g.set_viewport_size({'width':844,'height':390});step();g.set_viewport_size({'width':393,'height':760});step();g.evaluate('window.__rung(0)');step();ok('turned while saving',L()==a,L())
    g.focus('#c')
    for i in range(2):
        n=g.evaluate('__made.length');e=len(er);g.evaluate('__made.at(-1).lose()');g.wait_for_function('n=>__made.length>n',arg=n,timeout=40000);step(7000);m=g.evaluate('__made.length');[g.keyboard.press('ArrowUp') for _ in range(3)];y=J()['y'];step(800)
        ok('chip lost and back',m==n+1 and L()==a and J()['y']!=y and not g.evaluate("document.getElementById('fail').hidden===false"),[n,m,L(),y,J()['y'],J()['engine'],g.evaluate("document.getElementById('fail').hidden")]);print(' said',er[e:][:3])
        im=grab(g,S+'after.png');ok('  and it draws',max(c[1] for c in im)>60,im)
    ok('page errors',not er,er[:5]);print('FAILED' if bad else 'ALL OK',bad)
''','life','exec'))
