"""The screen after the round in a real page, on several screens; and Send to a friend: on an iPhone, on Android, on a computer with, without and refusing a share sheet, and in a sandboxed frame. Nothing is sent anywhere. usage: share.py OUTDIR"""
import sys,http.server,threading,functools,pathlib,urllib.parse
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent;out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);w=out/'web';w.mkdir(exist_ok=True)
h=(ROOT/'index.html').read_text();i=h.rindex('window.__jelly=');(w/'index.html').write_text(h[:i]+'window.__ev=s=>eval(s);'+h[i:]);(w/'frame.html').write_text('<!doctype html><body style="margin:0"><iframe sandbox="allow-scripts" src="index.html#webgl" style="border:0;width:390px;height:844px"></iframe>')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(w)));threading.Thread(target=s.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{s.server_port}/';bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok  ' if v else 'FAIL',n,x,flush=True)
TEXT='I scored 14 in THE KOI GAUNTLET. You get 30 seconds. Beat me:\nhttps://artibenitez.github.io/jelly-simulation/';IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)';DROID='Mozilla/5.0 (Linux; Android 15; Pixel 9)'
STUB={'opens':"navigator.share=d=>{S.push([navigator.userActivation.isActive,d.text,d.url,!!d.files]);return Promise.resolve()}",'closed':"navigator.share=()=>Promise.reject(new DOMException('x','AbortError'))",'refuses':"navigator.share=()=>Promise.reject(new DOMException('x','NotAllowedError'))",'throws':"navigator.share=()=>{throw new TypeError('x')}",'absent':"Object.defineProperty(navigator,'share',{value:undefined})"}
HOLD="addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!e.defaultPrevented){S.push(a.getAttribute('href'));e.preventDefault()}})" # in place of the phone opening its messages
OVER="hid=true;ROUND.best=%d;setGame(true);roundTo('play');score=%d;roundTo('over');1"
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader'])
    def page(stub='absent',vp=(390,844),score=14,best=0,**k):
        x=br.new_context(viewport={'width':vp[0],'height':vp[1]},device_scale_factor=2,has_touch=True,**k);g=x.new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)));g.add_init_script('window.S=[];'+STUB[stub]+';'+HOLD);g.goto(U+'index.html#webgl');g.wait_for_timeout(700);g.evaluate('s=>__ev(s)',OVER%(best,score));g.wait_for_timeout(1000);return g
    say=lambda g:g.locator('#endsay').inner_text()
    for n,vp,sc,be in(('phone',(390,844),14,0),('best',(390,844),8,22),('small',(320,568),108,0),('sideways',(844,390),14,20),('laptop',(1440,900),14,20)):
        g=page(vp=vp,score=sc,best=be);g.screenshot(path=str(out/f'end-{n}.png'));I=['endname','endhoop','endunder','endagain','endsend','endsay','endlink'];B=[g.locator('#'+q).bounding_box() for q in I]
        over=[(I[a],I[b]) for a in range(7) for b in range(a+1,7) if min(B[a]['x']+B[a]['width'],B[b]['x']+B[b]['width'])-max(B[a]['x'],B[b]['x'])>1 and min(B[a]['y']+B[a]['height'],B[b]['y']+B[b]['height'])-max(B[a]['y'],B[b]['y'])>1]
        ok(f'{n}: all inside, nothing on top of another, buttons at least 44 high',not over and all(b['y']>=0 and b['x']>=0 and b['y']+b['height']<=vp[1]-48 for b in B) and B[3]['height']>=44 and B[4]['height']>=44 and not g.er,[over,g.er[:2]]);g.context.close()
    for n,ua,pre in(('iPhone',IOS,'sms:&body='),('Android',DROID,'sms:?body=')):
        g=page('opens',user_agent=ua);g.locator('#endsend').tap();r=g.evaluate('S');ok(n+': a new message, written, the link on its own last line',len(r)==1 and r[0].startswith(pre) and urllib.parse.unquote(r[0][len(pre):])==TEXT,r);g.wait_for_timeout(2700);ok(n+': nothing opened: says what to do',say(g)=='No message? Tap again to copy it.');g.locator('#endsend').tap();g.wait_for_timeout(200);ok(n+': and copies',say(g).startswith('Copied') or g.locator('#endtext').is_visible(),say(g))
        g.evaluate('s=>__ev(s)',OVER%(0,5));ok(n+': written anew for each score','I%20scored%205%20' in g.locator('#endsend').get_attribute('href'));g.context.close()
    g=page('opens');ok('focus goes to the score, for VoiceOver',g.evaluate("document.activeElement.id+' '+document.activeElement.textContent")=='endhead 14 points in 30 seconds');g.locator('#endsend').tap();r=g.evaluate('S');ok('computer: its share sheet, straight from the tap, no picture',r==[[True,TEXT.split('\n')[0],TEXT.split('\n')[1],False]],r);g.locator('#endagain').tap();ok('again: the screen goes, a round begins',g.evaluate("s=>__ev(s)","ROUND.phase+score+$('end').hidden")=='intro0true');g.context.close()
    g=page('closed');g.locator('#endsend').tap();g.wait_for_timeout(150);ok('sheet closed by the player: no fuss',say(g)=='');g.context.close()
    for k in('refuses','throws','absent'):
        g=page(k,permissions=['clipboard-write','clipboard-read']);g.locator('#endsend').tap();g.wait_for_timeout(150);ok(k+': copied, and says so',g.evaluate('navigator.clipboard.readText()')==TEXT and say(g).startswith('Copied'),say(g));g.context.close()
    g=page(score=0);ok('nothing scored: still polite',g.evaluate("s=>__ev(s)",'shareText()').startswith('THE KOI GAUNTLET beat me') and not g.er);g.keyboard.press('Escape');ok('Escape leaves',g.evaluate("s=>__ev(s)","ROUND.phase+game")=='offfalse');g.context.close()
    for n,ua in(('computer',None),('iPhone',IOS)):
        x=br.new_context(viewport={'width':390,'height':844},has_touch=True,**({'user_agent':ua} if ua else {}));g=x.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(U+'frame.html');g.wait_for_timeout(1200);f=g.frames[1];f.evaluate('s=>__ev(s)',OVER%(0,7));g.wait_for_timeout(1000);f.locator('#endsend').tap();g.wait_for_timeout(300);t=f.locator('#endsay').inner_text();ok('sandboxed frame, '+n+': answers',bool(t) and not er,[t,er[:2]]);g.screenshot(path=str(out/f'frame-{n}.png'));x.close()
print(f'{bad} FAILED' if bad else 'all ok');sys.exit(bad>0)
