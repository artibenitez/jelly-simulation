"""What the buttons do on every side of the box and in every part of a round, in a real page: the crown, the jewel, a tap beside the wheel, Escape, Play again. The marble, the hoops, the clock and the song stand while the box is away, and go on from the same spot. usage: flow.py [another copy]"""
import sys,http.server,threading,functools,pathlib,tempfile,json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else pathlib.Path(__file__).parent.parent).resolve();w=pathlib.Path(tempfile.mkdtemp());h=(ROOT/'index.html').read_text();i=h.rindex('window.__koi=');(w/'index.html').write_text(h[:i]+'window.__ev=s=>eval(s);'+h[i:])
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(w)));threading.Thread(target=s.serve_forever,daemon=True).start();bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok  ' if v else 'FAIL',n,x,flush=True)
# a stand-in for the graphics chip, so that the box has its three sides and hoops come; the sounds are written down
READY="""gpu={hits:[],draw(){this.hits.length=0;stats.drawn++}};$('mode').hidden=false;window.L=[];for(const n of['boot','pip','tuneStop','tick','timeUp','newBest','boxTurn','boxLand','click','whoosh','sound','dent','swish','sunrise','padHit','padTouch']){const f=eval(n);eval(n+'=(...a)=>{L.push([n,...a]);return f(...a)}')}voice=()=>null;soon=f=>f();tuneStart=(s=0)=>{L.push(['tuneStart',+s.toFixed(2)])};1"""
ST="[ROUND.phase,sideUp(),TURN.busy,game].join()";WORLD="JSON.stringify([ROUND.phase,ROUND.left,ROUND.age,b.x,b.y,b.z,b.vx,b.vy,b.vz,score,SCORE.age,hoop?hoop.c[0]:0,hoop?hoop.c[2]:0])"
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader'])
    ev=lambda g,q:g.evaluate('s=>__ev(s)',q);land=lambda g:g.wait_for_function("__ev('!TURN.busy')",timeout=9000);st=lambda g:ev(g,ST);log=lambda g:ev(g,"L.splice(0)");rest=lambda g,side:g.wait_for_function("s=>__ev('!TURN.busy&&sideUp()')===s",arg=side,timeout=9000)
    def page(**k):
        g=br.new_context(viewport={'width':390,'height':700},has_touch=True,**k).new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)));g.goto(f'http://127.0.0.1:{s.server_port}/index.html#webgl');g.wait_for_timeout(700);ev(g,READY);g.wait_for_timeout(60);return g
    def arena(g,phase):
        g.click('#mode');rest(g,'gauntlet');g.wait_for_timeout(60)
        if phase!='intro':ev(g,f"roundTo('{phase}');{'ROUND.left=0;' if phase=='last' else ''}{'score=8;' if phase=='over' else ''}1")
        g.wait_for_timeout(700 if phase=='over' else 250);log(g)
    g=page();log(g);g.touchscreen.tap(195,560);g.keyboard.press('ArrowUp');g.wait_for_timeout(300);n=[x[0] for x in log(g)];ok('the garden: a finger and the arrow keys find no marble',st(g)=='off,garden,false,false' and ev(g,'fing.size')==0 and 'whoosh' not in n and 'sound' not in n and 'garden' in ev(g,"c.getAttribute('aria-label')"),n)
    g.click('#mode');g.wait_for_function("__ev('TURN.busy&&TURN.show===\"gauntlet\"')",timeout=9000);m=st(g);crownOn=g.evaluate("document.getElementById('mode').getAttribute('aria-checked')");n=[x[0] for x in ev(g,'L')];rest(g,'gauntlet');g.wait_for_timeout(100);l=[x[0] for x in log(g)];ok('crown in the garden: the box turns, and nothing begins before it lands',m=='off,gauntlet,true,false' and 'boot' not in n and st(g)=='intro,gauntlet,false,true' and l.index('boxTurn')<l.index('boot'),[m,l])
    ok('no hoop, 30.00, the marble at rest',ev(g,"clockText()+!!hoop+(Math.hypot(b.vx,b.vy,b.vz)<60)")=='30.00falsetrue')
    seen=[]
    for k in range(3):g.wait_for_function(f"__ev('ROUND.phase===\"count\"&&figure()==={3-k}')",timeout=9000);g.wait_for_timeout(150);seen.append(ev(g,"$('teach').hidden?'':$('teach').querySelectorAll('path').length+' '+$('teach').querySelector('path').getAttribute('d').length"))
    ok('first round: a word on every figure of the countdown',all(seen) and len(set(seen))==3,seen);g.wait_for_function("__ev('ROUND.phase===\"play\"')");g.wait_for_timeout(60);ok('gone when the clock runs',ev(g,"$('teach').hidden"));ev(g,"roundTo('over');roundTo('count');1");g.wait_for_timeout(120);ok('and not shown again after a finished round',ev(g,"$('teach').hidden"));g.context.close()
    for ph in('intro','count','play','last'):
        for shut in('jewel','outside','Escape'):
            if ph in('intro','last') and shut!='jewel':continue
            g=page();arena(g,ph)
            if ph=='play':ev(g,"ROUND.left=17.3;hoop.grow=1;hoop.c[2]=1200;Object.assign(b,{x:150,y:300,z:200,vx:90,vy:-60,vz:700});1")
            if ph=='last':ev(g,"hoop=null;ROUND.age=.2;b.z=300;b.vz=400;1")
            g.click('#bead');g.wait_for_timeout(70);A=json.loads(ev(g,WORLD));land(g);g.wait_for_timeout(80);up=st(g);f=g.evaluate('document.activeElement.id');g.wait_for_timeout(1300);B=json.loads(ev(g,WORLD));l1=[x[0] for x in log(g)]
            # the first picture after landing, caught by the page itself
            ev(g,"window.C=null;{const f=holdRound;holdRound=on=>{if(!on)C="+WORLD+";return f(on)}}1")
            if shut=='jewel':g.click('#bead')
            elif shut=='outside':g.touchscreen.tap(20,60)
            else:g.keyboard.press('Escape')
            rest(g,'gauntlet');g.wait_for_timeout(250);C=json.loads(g.evaluate('C'));l2=log(g);D=json.loads(ev(g,WORLD));same=lambda P,Q:P[0]==Q[0] and all(abs(a-b)<(.04 if i==9 else 1e-6) for i,(a,b) in enumerate(zip(P[1:],Q[1:])))
            ok(f'{ph}: the jewel opens the wheel, {shut} closes it; all stood still',up.endswith(',wheel,false,true') and same(A,B) and same(A,C) and f=='ring' and 'tuneStop' in l1 and not g.er,[f,g.er[:2]]);ok(f'{ph}, {shut}: and goes on',D[0] in(ph,{'intro':'count','count':'play'}.get(ph)) and (D[1]<C[1] if ph=='play' else D[2]>C[2] or D[0]!=ph) and st(g).split(',')[1]=='gauntlet',[round(D[1]-C[1],2),round(D[2]-C[2],2)])
            if ph=='play':T=[x for x in l2 if x[0]=='tuneStart'];ok(f'play, {shut}: the song from the same second, once',len(T)==1 and abs(T[0][1]-(30-A[1]))<.02 and not any(x[0]=='boot' for x in l2),T)
            g.context.close()
    g=page();arena(g,'over');g.click('#bead');land(g);g.wait_for_timeout(250);ok('end screen, jewel: the card is out of the way',ev(g,"getComputedStyle($('end')).visibility")=='hidden' and ev(g,"$('end').inert"));g.click('#bead');rest(g,'gauntlet');g.wait_for_timeout(350);ok('and there again after it',st(g)=='over,gauntlet,false,true' and ev(g,"getComputedStyle($('end')).visibility+document.activeElement.id")=='visibleendhead')
    log(g);g.click('#endagain');g.wait_for_timeout(150);l=[x[0] for x in log(g)];ok('play again: the words at once, no turn',st(g)=='intro,gauntlet,false,true' and 'boot' in l and 'boxTurn' not in l,l);g.context.close()
    for ph in('intro','count','play','last','over'):
        for how in('crown','Escape'):
            g=page();arena(g,ph)
            if how=='crown':g.click('#mode')
            else:g.keyboard.press('Escape')
            rest(g,'garden');g.wait_for_timeout(260);l=[x[0] for x in log(g)];ok(f'{ph}, {how}: back to the garden',st(g)=='off,garden,false,false' and ev(g,"$('end').hidden&&!hoop") and l.count('boxTurn')==1 and l.count('boxLand')==1 and (ph!='play' or 'tuneStop' in l) and not g.er,[l,g.er[:2]]);g.context.close()
    g=page();g.click('#bead');land(g);g.wait_for_timeout(60);ok('garden, jewel: the wheel, told and in focus',st(g)=='off,wheel,false,false' and ev(g,"document.activeElement.id+$('told').textContent+$('bead').getAttribute('aria-expanded')")=='ringColor wheel.true');g.touchscreen.tap(20,60);rest(g,'garden');g.wait_for_timeout(60);ok('a tap beside it: back to the garden',ev(g,"document.activeElement.id")=='bead');g.click('#bead');land(g);g.wait_for_timeout(60)
    log(g);g.click('#mode');rest(g,'gauntlet');g.wait_for_timeout(100);l=[x[0] for x in log(g)];ok('wheel up, crown: straight on to the gauntlet',st(g)=='intro,gauntlet,false,true' and l.count('boxTurn')==1 and l.count('boxLand')==1,l)
    g.click('#bead');land(g);g.click('#mode');rest(g,'garden');ok('wheel up in the gauntlet, crown: out to the garden',st(g)=='off,garden,false,false');g.context.close()
    g=page()
    for _ in range(9):g.evaluate("document.getElementById('mode').click();document.getElementById('bead').click()");g.keyboard.press('Escape');g.wait_for_timeout(90)
    g.wait_for_timeout(2500);land(g);g.wait_for_timeout(300);ok('hammered: it lands whole, without errors',st(g).split(',')[2]=='false' and ev(g,"game===(ROUND.phase!=='off')") and not g.er,[st(g),g.er[:2]]);g.context.close()
    g=page();g.click('#mode');g.wait_for_timeout(150);g.click('#mode');rest(g,'garden');g.wait_for_timeout(150);l=[x[0] for x in log(g)];ok('crown twice, quickly: it turns back, nothing has begun',st(g)=='off,garden,false,false' and 'boot' not in l and l.count('boxLand')==1,l);g.context.close()
    # the garden, if this copy has the finger that stirs (48-stir.js)
    g=page();t=ev(g,"typeof dabs")!='undefined'
    if t:
        g.wait_for_timeout(200);ok('nobody has touched it yet: a dent by itself after a while, without a sound',(g.wait_for_function("__ev('[...dabs.values()].some(f=>f.ghost)')",timeout=9000) and 1) and not log(g))
        ok('dark, the name there, and it says so',ev(g,"!hid&&DAWN.k===0&&c.getAttribute('aria-label')+$('koido').firstChild.getAttribute('aria-label')")=='A garden, almost dark. Something moves in there. Touch it, and light comes down.Let the light in');ev(g,'window.W2=wake;wake=()=>{};ac=null;1');g.mouse.move(150,500);g.mouse.down();g.wait_for_timeout(250);n=[x for x in log(g)];ok('a touch: one dent is heard, the dawn begins, the breathing is over',[x[0] for x in n]==['dent'] and ev(g,"!!DAWN.at&&!sung&&DAWN.k>0&&DAWN.k<.5&&DAWN.long===DAWN.first&&![...dabs.values()].some(f=>f.ghost&&f.down)"),n);ev(g,"ac={state:'running',currentTime:1};1");g.wait_for_timeout(80);n=log(g);ok('the sound joins as soon as the phone lets it',len(n)==1 and n[0][0]=='sunrise' and 1.6<=n[0][1]<4 and 'Light comes down' in ev(g,"$('told').textContent"),n);ev(g,'ac=null;wake=W2;1');g.wait_for_timeout(2700);ok('with the light the name goes',ev(g,'hid&&DAWN.k>.5'));g.mouse.up();g.wait_for_timeout(120);n=[x[0] for x in log(g)];ok('lifted quietly',n==['dent'],n)
        g.mouse.move(80,500);g.mouse.down()
        for k in range(6):g.mouse.move(80+k*45,500-k*25)
        g.mouse.up();g.wait_for_timeout(120);n=[x[0] for x in log(g)];ok('a flick: a dent and a swish','swish' in n,n);ev(g,"idle=29.9;1");g.wait_for_timeout(300);g.wait_for_timeout(1500);ok('left alone, the name comes back and it stays light',ev(g,'!hid&&DAWN.k===1'));g.touchscreen.tap(195,450);g.wait_for_timeout(200);ev(g,'DAWN.at=null;DAWN.k=0;1');g.wait_for_timeout(700);ok('nothing wakes it but a touch',ev(g,'!DAWN.at'));g.touchscreen.tap(195,450);g.wait_for_timeout(200);ok('a short tap is enough, and the next dawn is shorter',ev(g,'!!DAWN.at&&DAWN.long===DAWN.again'))
        ok('without a finger: call and scatter',g.evaluate("[...document.querySelectorAll('#koido button')].map(b=>{b.click();return document.getElementById('told').textContent})")==['A few turn and come to look.','They bolt into the dark.'] and ev(g,"[...dabs.values()].some(f=>f.ghost)&&puffs.length>0"));g.click('#mode');rest(g,'gauntlet');ok('day in the gauntlet, and at home after it',ev(g,'DAWN.k')==1);ok('and none of it in the gauntlet',ev(g,"$('koido').inert&&!callKoi()&&!scatterKoi()") and not g.er,g.er[:2])
    g.context.close()
    g=page(reduced_motion='reduce');g.click('#mode');rest(g,'gauntlet');g.wait_for_timeout(80);l=[x[0] for x in log(g)];ok('less motion: no groan, only the landing','boxTurn' not in l and 'boxLand' in l and st(g).startswith('intro'),l)
print(f'{bad} FAILED' if bad else 'all ok');sys.exit(bad>0)
