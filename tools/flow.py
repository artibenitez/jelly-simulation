"""What the buttons do in the one room, in the garden and in every part of a round, in a real page: the crown, the jewel, a tap beside the wheel, Escape, Play again; what a newcomer meets, and what is heard. A round stands behind the wheel and goes on from the same spot. usage: flow.py [another copy]"""
import sys,http.server,threading,functools,pathlib,tempfile,json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else pathlib.Path(__file__).parent.parent).resolve();w=pathlib.Path(tempfile.mkdtemp());h=(ROOT/'index.html').read_text();i=h.rindex('window.__koi=');(w/'index.html').write_text(h[:i]+'window.__ev=s=>eval(s);'+h[i:])
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(w)));threading.Thread(target=s.serve_forever,daemon=True).start();bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok  ' if v else 'FAIL',n,x,flush=True)
# a stand-in for the graphics chip, so that there is a garden and hoops come; the sounds are written down
READY="""DAWN.at=null;DAWN.k=0;hid=false;thrown=b.thrown;gpu={hits:[],draw(){this.hits.length=0;stats.drawn++}};$('mode').hidden=false;window.L=[];for(const n of['boot','pip','tuneStop','tick','timeUp','newBest','click','whoosh','sound','pulled','landed','sunrise','padHit']){const f=eval(n);eval(n+'=(...a)=>{L.push([n,...a]);return f(...a)}')}voice=()=>null;soon=f=>f();tuneStart=(s=0)=>{L.push(['tuneStart',+s.toFixed(2)])};1"""
ST="[ROUND.phase,ROOM.place,ROOM.wheel,game].join()";WORLD="JSON.stringify([ROUND.phase,ROUND.left,ROUND.age,b.x,b.y,b.z,b.vx,b.vy,b.vz,score,SCORE.age,hoop?hoop.c[0]:0,hoop?hoop.c[2]:0])"
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader'])
    ev=lambda g,q:g.evaluate('s=>__ev(s)',q);st=lambda g:ev(g,ST);log=lambda g:ev(g,'L.splice(0)');names=lambda g:[x[0] for x in log(g)];said=lambda g:ev(g,"$('told').textContent");focus=lambda g:g.evaluate('document.activeElement.id')
    def page(**k):
        g=br.new_context(viewport={'width':390,'height':700},has_touch=True,**k).new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)));g.goto(f'http://127.0.0.1:{s.server_port}/index.html#webgl');g.wait_for_timeout(700);ev(g,READY);g.wait_for_timeout(100);return g
    def arena(g,phase):
        g.click('#mode');g.wait_for_timeout(100)
        if phase!='intro':ev(g,f"roundTo('{phase}');{'ROUND.left=0;' if phase=='last' else ''}{'score=8;' if phase=='over' else ''}1")
        g.wait_for_timeout(700 if phase=='over' else 250);log(g)
    # the crown
    g=page();log(g);ev(g,"window.at0=null;window.off0=null;$('mode').addEventListener('click',()=>{off0=Math.hypot(b.x-at0[0],b.y-at0[1],b.z-at0[2])});$('mode').addEventListener('click',()=>{at0=[b.x,b.y,b.z]},{capture:true});1");g.click('#mode');g.wait_for_timeout(120);l=names(g);ok('crown in the garden: the round begins on the spot, the marble stays where it was',st(g)=='intro,gauntlet,false,true' and l.count('click')==1 and l.count('boot')==1 and ev(g,"off0===0&&clockText()==='30.00'&&!hoop") and said(g)=='Get ready. 30 seconds.',[st(g),l,said(g)])
    seen=[]
    for k in range(3):g.wait_for_function(f"__ev('ROUND.phase===\"count\"&&figure()==={3-k}')",timeout=9000);g.wait_for_timeout(150);seen.append(ev(g,"$('teach').hidden?'':$('teach').querySelectorAll('path').length+' '+$('teach').querySelector('path').getAttribute('d').length"))
    ok('first round: a word on every figure of the countdown',all(seen) and len(set(seen))==3,seen);g.wait_for_function("__ev('ROUND.phase===\"play\"')");g.wait_for_timeout(60);ok('gone when the clock runs',ev(g,"$('teach').hidden"));ev(g,"roundTo('over');roundTo('count');1");g.wait_for_timeout(120);ok('and not shown again after a finished round',ev(g,"$('teach').hidden"));g.context.close()
    # the lesson's words: clear of the figure as it stands and of the marble as it lies, in one spot, on every shape of screen
    for vw,vh in((390,844),(320,568),(844,390),(1280,800)):
        g=page();g.set_viewport_size({'width':vw,'height':vh});g.wait_for_timeout(250);B=[]
        ev(g,"played=false;setPlace(true);Object.assign(b,{x:W/2,y:H-M-R,z:REST,vx:0,vy:0,vz:0});1");g.wait_for_timeout(1000) # it lies
        for k in range(3):ev(g,f"roundTo('count');ROUND.age={k}+.6;1");g.wait_for_timeout(50);B.append(ev(g,"(()=>{const T=$('teach').firstChild.getBoundingClientRect(),s=$('stage').getBoundingClientRect(),m=seen(),a=shown(0,H/2+figureSize()*FOOT)[1]+s.top,z=shown(0,m.y-m.r)[1]+s.top;return[T.top-a,z-T.bottom,T.height,T.top,T.width/s.width,figureSize()/Math.min(W*.215,H*.115)]})()"))
        ok(f'{vw}x{vh}: the word touches neither figure nor marble, and does not move',all(x[0]>=8 and x[1]>=8 and x[2]>=17.9 and x[4]<.5 and x[5]>.4 for x in B) and len({round(x[3]) for x in B})==1,[round(v,2) for v in B[0]]);g.context.close()
    # the wheel over every part of a round
    same=lambda P,Q:P[0]==Q[0] and all(abs(a-b)<(.04 if i==9 else 1e-6) for i,(a,b) in enumerate(zip(P[1:],Q[1:])))
    for ph in('intro','count','play','last'):
        for shut in('jewel','outside','Escape'):
            if ph in('intro','last') and shut!='jewel':continue
            g=page();arena(g,ph)
            if ph=='play':ev(g,"ROUND.left=17.3;hoop.grow=1;hoop.c[2]=1200;Object.assign(b,{x:150,y:300,z:200,vx:90,vy:-60,vz:700});1")
            if ph=='last':ev(g,"hoop=null;ROUND.age=.2;b.z=300;b.vz=400;1")
            g.click('#bead');g.wait_for_timeout(100);A=json.loads(ev(g,WORLD));up=st(g);f=focus(g);g.wait_for_timeout(1300);B=json.loads(ev(g,WORLD));l1=names(g)
            ev(g,"window.C=null;{const f=holdRound;holdRound=on=>{if(!on)C="+WORLD+";return f(on)}}1") # the first moment after it, caught by the page itself
            if shut=='jewel':g.click('#bead')
            elif shut=='outside':g.touchscreen.tap(20,60)
            else:g.keyboard.press('Escape')
            g.wait_for_timeout(300);C=json.loads(g.evaluate('C'));l2=log(g);D=json.loads(ev(g,WORLD))
            ok(f'{ph}: the jewel opens the wheel, {shut} closes it; all stood still',up==ph+',gauntlet,true,true' and same(A,B) and same(A,C) and f=='ring' and 'tuneStop' in l1 and l1.count('click')==1 and [x[0] for x in l2].count('click')==1 and focus(g)=='bead' and not g.er,[up,f,l1,g.er[:2]]);ok(f'{ph}, {shut}: and goes on',D[0] in(ph,{'intro':'count','count':'play'}.get(ph)) and (D[1]<C[1] if ph=='play' else D[2]>C[2] or D[0]!=ph) and st(g).endswith(',gauntlet,false,true'),[round(D[1]-C[1],2),round(D[2]-C[2],2)])
            if ph=='play':T=[x for x in l2 if x[0]=='tuneStart'];ok(f'play, {shut}: the song from the same second, once',len(T)==1 and abs(T[0][1]-(30-A[1]))<.02 and not any(x[0]=='boot' for x in l2) and said(g).startswith('Go on. '),T)
            g.context.close()
    g=page();arena(g,'over');g.click('#bead');g.wait_for_timeout(150);ok('end screen, jewel: the card is out of the way',st(g)=='over,gauntlet,true,true' and ev(g,"$('end').inert&&getComputedStyle($('end')).visibility==='hidden'"));g.click('#bead');g.wait_for_timeout(150);ok('and there again after it',st(g)=='over,gauntlet,false,true' and focus(g)=='endhead' and ev(g,"!$('end').inert&&getComputedStyle($('end')).visibility==='visible'"))
    log(g);g.click('#endagain');g.wait_for_timeout(150);l=names(g);ok('play again: the words at once',st(g)=='intro,gauntlet,false,true' and 'boot' in l and ev(g,"$('end').hidden"),l);g.context.close()
    # leaving
    for ph in('intro','count','play','last','over'):
        for how in('crown','Escape'):
            g=page();arena(g,ph)
            if how=='crown':g.click('#mode')
            else:g.keyboard.press('Escape')
            g.wait_for_timeout(260);l=names(g);ok(f'{ph}, {how}: back to the garden',st(g)=='off,garden,false,false' and ev(g,"$('end').hidden&&!hoop&&!!DAWN.at") and l.count('click')==1 and (ph!='play' or 'tuneStop' in l) and said(g)=='The garden.' and not g.er,[l,said(g),g.er[:2]]);g.context.close()
    g=page();g.click('#bead');g.wait_for_timeout(120);ok('garden, jewel: the wheel, told and in focus',st(g)=='off,garden,true,false' and focus(g)+said(g)+ev(g,"$('bead').getAttribute('aria-expanded')")=='ringColor wheel.true');g.touchscreen.tap(20,60);g.wait_for_timeout(120);ok('a tap beside it: gone, and that tap touches nothing',st(g)=='off,garden,false,false' and focus(g)=='bead' and ev(g,'!DAWN.at&&!fing.size'))
    g.click('#bead');g.wait_for_timeout(100);log(g);g.click('#mode');g.wait_for_timeout(120);l=names(g);ok('wheel up, crown: straight into the gauntlet',st(g)=='intro,gauntlet,false,true' and l.count('click')==1 and l.count('boot')==1,l);g.click('#bead');g.wait_for_timeout(100);g.click('#mode');g.wait_for_timeout(120);ok('wheel up in the gauntlet, crown: out to the garden',st(g)=='off,garden,false,false');g.context.close()
    g=page()
    for _ in range(9):g.evaluate("document.getElementById('mode').click();document.getElementById('bead').click()");g.keyboard.press('Escape');g.wait_for_timeout(60)
    g.wait_for_timeout(300);ok('hammered: whole, without errors',ev(g,"game===(ROUND.phase!=='off')&&game===(ROOM.place==='gauntlet')&&$('mode').getAttribute('aria-checked')===String(game)") and not g.er,[st(g),g.er[:2]]);g.context.close()
    # the garden, for a newcomer
    g=page();ev(g,'window.W2=wake;wake=()=>{};ac=null;1');log(g);ok('it opens dark, with the name, and says so; no words beside the switch, and it does not ask yet',ev(g,"!hid&&DAWN.k===0&&!$('mode').classList.contains('new')&&!$('start')&&c.getAttribute('aria-label')")=='A garden, almost dark: a glass marble, and koi asleep. Touch it, and light comes down.' and ev(g,"$('koido').firstChild.getAttribute('aria-label')")=='Let the light in')
    g.wait_for_function("__ev('[...dabs.values()].some(f=>f.ghost)')",timeout=9000);ok('a koi is called to look, without a sound, and it stays dark',not log(g) and not ev(g,'!!DAWN.at'))
    WATER="(()=>{const p=shown(seen().x,seen().y);return p[1]>H*zoom/2?[p[0]>195?60:330,130]:[p[0]>195?60:330,560]})()";x,y=ev(g,WATER)
    g.mouse.move(x,y);g.mouse.down();g.wait_for_timeout(250);n=names(g);ok('a finger beside the marble: the dawn begins, and all that is heard is the marble called to it',set(n)<={'pulled','landed','sound','sunrise'} and ev(g,"!!DAWN.at&&!sung&&DAWN.k>0&&DAWN.k<.5&&DAWN.long===DAWN.first&&![...dabs.values()].some(f=>f.ghost&&f.down)"),n);ev(g,"ac={state:'running',currentTime:1};1");g.wait_for_timeout(80);n=log(g);ok('its sound joins as soon as the phone lets it',len(n)==1 and n[0][0]=='sunrise' and 1.6<=n[0][1]<4 and 'Light comes down' in said(g),n);ev(g,'ac=null;1');g.wait_for_timeout(3200);ok('with the light the name goes',ev(g,'hid&&DAWN.k>.5'));g.mouse.up();g.wait_for_timeout(120);ok('lifted, the marble is let go of',ev(g,'holder===null'));log(g)
    g.wait_for_function("__ev('DAWN.k===1')",timeout=9000);g.wait_for_timeout(100);ok('with the light the lamp and the crown begin to ask',ev(g,"$('mode').classList.contains('new')"))
    ev(g,"idle=29.9;1");g.wait_for_timeout(700);ok('left alone, the name comes back and it stays light',ev(g,'!hid&&!!DAWN.at'))
    dark=lambda:(ev(g,'clear();stirClear();b.call=null;DAWN.at=null;DAWN.k=0;1'),g.wait_for_timeout(500),ev(g,'!DAWN.at'))[-1]
    a=dark();g.touchscreen.tap(x,y);g.wait_for_timeout(200);ok('a short tap is enough, and the next dawn is shorter',a and ev(g,'!!DAWN.at&&DAWN.long===DAWN.again'))
    ev(g,'Object.assign(b,{x:W/2,y:H/2,z:R,vx:0,vy:0,vz:0});1');a=dark();q=ev(g,'(()=>{const r=c.getBoundingClientRect(),p=shown(seen().x,seen().y);return[p[0]+r.left,p[1]+r.top]})()');g.mouse.move(*q);g.mouse.down();g.wait_for_timeout(200);ok('the marble in the dark: it is in the hand, and that brings the light too',a and ev(g,'holder!==null&&!!DAWN.at&&dabs.size===1'));g.mouse.move(q[0]+30,q[1]-90,steps=3);g.mouse.up();g.wait_for_timeout(200);n=names(g);ok('and flies, and is heard as in the gauntlet','whoosh' in n,n)
    ev(g,'Object.assign(b,{x:W/2,y:H/2,z:R,vx:0,vy:0,vz:0});1');a=dark();g.focus('#c');g.keyboard.press('ArrowUp');g.wait_for_timeout(200);ok('so does an arrow key',a and ev(g,'!!DAWN.at'))
    ok('without a finger: call and scatter',g.evaluate("[...document.querySelectorAll('#koido button')].map(b=>{b.click();return document.getElementById('told').textContent})")==['A few turn and come to look.','They bolt into the dark.'] and ev(g,"[...dabs.values()].some(f=>f.ghost)&&puffs.length>0"));g.click('#mode');g.wait_for_timeout(150);ok('and none of it in the gauntlet',ev(g,"$('koido').inert&&!callKoi()&&!scatterKoi()&&!!DAWN.at&&!dabs.size") and not g.er,g.er[:2]);g.context.close()
print(f'{bad} FAILED' if bad else 'all ok');sys.exit(bad>0)
