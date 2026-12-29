"""Renders the sound of src/30-sound.js offline and measures it, old against new. usage: sound.py [OLD_30-sound.js] [WAVDIR]   Nobody listens here."""
import sys,base64,pathlib,wave,numpy as np
from scipy import signal
from playwright.sync_api import sync_playwright
SR=48000;root=pathlib.Path(__file__).parent.parent
SHIM="""{window.seed??=7;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));const force=v=>clamp((v-45)/2600,0,1)**.62;
SRC
window.NAME=async(ev,len,sr)=>{const o=new OfflineAudioContext(2,Math.round(len*sr),sr),go=o.resume.bind(o),keep=window.AudioContext;window.AudioContext=function(){return o};
 seed=7;ac=null;try{busy=0;busyT=0}catch(e){}o.resume=()=>Promise.resolve();wake();window.AudioContext=keep;
 const by={};for(const e of ev){const k=Math.ceil(e.t*sr/128)*128/sr;(by[k]=by[k]||[]).push(e)}
 for(const k in by)o.suspend(+k).then(()=>{for(const e of by[k])sound(OLD?e.k[0]==='w'||e.k[0]==='z':e.k,force(e.v),e.p||0,e.d||0);go()});
 const r=await o.startRendering();const f=new Float32Array(r.length*2);f.set(r.getChannelData(0));f.set(r.getChannelData(1),r.length);const b=new Uint8Array(f.buffer);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)}}"""
def shim(path,name,old):return SHIM.replace('SRC',pathlib.Path(path).read_text().replace("ac.state!=='running'","false")).replace('NAME',name).replace('OLD',old)
def db(x):return 20*np.log10(x+1e-12)
def cen(m):S=np.abs(np.fft.rfft(m,65536))**2;f=np.fft.rfftfreq(65536,1/SR);return (S*f).sum()/(S.sum()+1e-20)
def loud(x):p=np.convolve((x**2).mean(0),np.ones(2400)/2400,'same');return 10*np.log10(p.max()+1e-14)
def last(m,d=40):e=np.cumsum(m[::-1]**2)[::-1];return np.argmax(e<e[0]*10**(-d/10))/SR*1000
HP=signal.butter(4,400,'hp',fs=SR,output='sos')
def line(n,x):m=x.mean(0);print('  %-22s peak %6.1f dB  loudest 50ms %6.1f (above 400 Hz, phone share: %6.1f)  centre %5.0f Hz  -40 dB in %4.0f ms'%(n,db(abs(x).max()),loud(x),loud(signal.sosfilt(HP,x)),cen(m),last(m)))
def save(d,n,x):
    with wave.open(str(pathlib.Path(d)/n),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x.T,-1,1)*32767).round().astype('<i2').tobytes())
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page();g.goto('about:blank');g.on('pageerror',lambda e:print('ERR',e))
    old=sys.argv[1] if len(sys.argv)>1 else None;wd=sys.argv[2] if len(sys.argv)>2 else None
    g.add_script_tag(content=shim(root/'src/30-sound.js','fresh','false'))
    if old:g.add_script_tag(content=shim(old,'before','true'))
    LEAD=.5 # a compressor that has just woken up is about 13 dB quieter for its first 0.2 s, so every render waits this long, then cuts it off
    def R(ev,n=1.2,fn='fresh',lead=LEAD):return np.frombuffer(base64.b64decode(g.evaluate('([e,n,s])=>%s(e,n,s)'%fn,[[{**e,'t':e['t']+lead} for e in ev],n+lead,SR])),np.float32).reshape(2,-1).astype(float)[:,int(lead*SR):]
    H=lambda k,v,t=0,**q:{'t':t,'k':k,'v':v,'d':1 if k=='zb' else 0,**q} # the back wall is always at full depth
    if old:
        print('old against new, one hit')
        for k,pan in(('wb',0),('wl',-.7),('wr',.45),('stick',.2)):
            for v in(60,150,400,1000,2000,2645,5200):
                a=R([H(k,v,p=pan)],fn='before');n=R([H(k,v,p=pan)]);print('  %-5s %4d  old peak %.3f  new peak %.3f  difference %6.1f dB below the hit'%(k,v,abs(a).max(),abs(n).max(),db(abs(n-a).max()/abs(a).max())))
    print('voices')
    for k,V in(('wb',(400,1500)),('stick',(400,1500)),('zb',(150,400,800,1500)),('zo',(190,)),('zf',(100,300,600,1000,1600))):
        for v in V:line('%s %d'%(k,v),R([H(k,v)]))
    print('depth, wall at 1000')
    for d in(0,.5,1):line('wl deep %.1f'%d,R([H('wl',1000,d=d)]))
    K=['wl','wt','wr','wb','stick','zb'];P=[-.7,0,.7,0,.2,0]
    crowd={'12 real-ish':[H(K[i%6],2400*.93**i,.05+.075*i,p=P[i%6]) for i in range(12)],'12 slams':[H(K[i%4],5200,.05+.075*i,p=P[i%4]) for i in range(12)],'corner, both walls':[H('wr',5200,.05,p=.5),H('wb',5200,.05,p=.5)],'12 at one instant':[H(K[i%6],5200,.05,p=0) for i in range(12)],'trapped, 44 a second':[H(['wb','stick'][i%2],500,.05+.0227*i) for i in range(44)]}
    print('crowds')
    for n,ev in crowd.items():
        for fn in(['before','fresh'] if old else['fresh']):
            x=R(ev,3,fn);print('  %-22s %-6s highest %.3f  samples at or over 1: %d  steepest step %.3f  after 1.5 s of quiet %.1e'%(n,fn,abs(x).max(),(abs(x)>=1).sum(),abs(np.diff(x)).max(),abs(x[:,int(2.6*SR):]).max()))
    x=R([],1);print('no hits at all: largest sample %.1e'%abs(x).max())
    if wd:
        pathlib.Path(wd).mkdir(parents=True,exist_ok=True)
        three=lambda k,V:R([H(k,v,.05+.8*i) for i,v in enumerate(V)],.8*len(V)+.3)
        for n,x in(('1-wall-soft-medium-hard',three('wb',(150,700,2400))),('2-finger-soft-medium-hard',three('stick',(150,700,2400))),('3-back-wall-soft-medium-hard',three('zb',(150,700,1500))),('4-out-of-the-jelly',R([H('zo',190,.05)],.8)),('5-falls-back-in-slow-medium-fast',three('zf',(200,700,1500))),('6-wall-at-rest-depth-then-deep',R([H('wl',1000,.05),H('wl',1000,.85,d=1)],1.8)),('7-twelve-hits-in-a-second',R(crowd['12 real-ish'],2)),('8-lifted-out-dropped-back-wall',R([H('zo',190,.05),H('zf',1200,1),H('zb',900,1.25)],2.2))):save(wd,n+'.wav',x)
        if old:save(wd,'0-old-wall-soft-medium-hard.wav',R([H('wb',v,.05+.8*i) for i,v in enumerate((150,700,2400))],2.7,'before'))
