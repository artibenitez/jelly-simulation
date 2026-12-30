"""Is a bigger score a bigger sound? Renders the whole score (cheer, then the glass) offline in Chromium for the four kinds, three notes and three depths, and measures. usage: cheer.py [PNG of the spectrograms] [WAVDIR]   Nobody listens here."""
import sys,base64,pathlib,re,wave,numpy as np
from scipy import signal
from playwright.sync_api import sync_playwright
SR=48000;LEAD=.5;LEN=3.2;NOTES=(1,3,5);root=pathlib.Path(__file__).resolve().parent.parent;src=(root/'src/30-sound.js').read_text().replace("ac.state!=='running'","false")
hoop=(root/'src/42-hoop.js').read_text();HOLD=eval(re.search(r'STOP=\{hold:(\[[^\]]*\])',hoop)[1]);buzz=re.search(r'const BUZZ=(.*?);',hoop)
PAGE="""{let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647;const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),SCORE={n:1,clean:1,worth:2},tuneDuck=()=>{};
SRC
window.render=async(worth,clean,n,far,hold,len,sr,lead,say)=>{const o=new OfflineAudioContext(2,Math.round((len+lead)*sr),sr),go=o.resume.bind(o),keep=window.AudioContext;window.AudioContext=function(){return o};s=7;ac=null;o.resume=()=>Promise.resolve();wake();window.AudioContext=keep;Object.assign(SCORE,{worth,clean,n});
 const at=(t,f)=>o.suspend(Math.ceil(t*sr/128)*128/sr).then(()=>{f();go()});if(say)at(lead,()=>({boot,timeUp,newBest,tick:()=>tick(1)})[say]());else{at(lead,()=>cheer());at(lead+hold,()=>crack(far))}const r=await o.startRendering(),f=new Float32Array(r.length*2);f.set(r.getChannelData(0));f.set(r.getChannelData(1),r.length);const b=new Uint8Array(f.buffer);let t='';for(let i=0;i<b.length;i+=32768)t+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(t)}}""".replace('SRC',src.replace('let ac,out','var ac,out'))
# loudness as in ITU-R BS.1770: two filters, then the mean square over both ears
K1=([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]);K2=([1,-2,1],[1,-1.99004745483398,.99007225036621])
HP=signal.butter(4,400,'hp',fs=SR,output='sos') # what a phone's own speaker still plays
H3=signal.butter(4,3000,'hp',fs=SR,output='sos')
def power(x):return (signal.lfilter(*K2,signal.lfilter(*K1,x))**2).sum(0)
def measure(x):
    p=power(x);m=lambda q,w:-.691+10*np.log10(np.convolve(q,np.ones(int(w*SR))/(w*SR),'valid').max());h=power(signal.sosfilt(HP,x));e=(x**2).mean(0);r=np.sqrt(np.convolve(e,np.ones(960)/960,'same'))
    hi=signal.sosfilt(H3,x);return dict(sharp=10*np.log10((hi**2).sum()/(x**2).sum()),peak=abs(x).max(),loud=m(p,.4),phone=m(h,.4),whole=10*np.log10(p.sum()/SR),long=np.nonzero(r>10**(-46/20))[0][-1]/SR)
KIND=[('straight, rim',2,0),('straight, clean',2,1),('curveball, rim',3,0),('curveball, clean',3,1)];bad=0
def ok(n,v,x=''):
    global bad;bad+=not v;print('ok  ' if v else 'FAIL',n,x)
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('about:blank');g.add_script_tag(content=PAGE);M={};X={}
    for i,(name,w,c) in enumerate(KIND):
        for far in(0,.5,1):
            for n in NOTES:
                x=np.frombuffer(base64.b64decode(g.evaluate('a=>render(...a)',[w,c,n,far,HOLD[c],LEN,SR,LEAD])),np.float32).reshape(2,-1).astype(float)[:,int(LEAD*SR):];M[i,far,n]=measure(x)
                if n==1:X[i,far]=x
    print('                      peak  loudest .4 s  phone speaker  whole sound  lasts   above 3 kHz   (mean of three notes)')
    for far in(0,.5,1):
        for i,k in enumerate(KIND):
            a={q:np.mean([M[i,far,n][q] for n in NOTES]) for q in M[0,0,1]};print('  far %.1f %-17s%.3f  %6.1f LUFS   %6.1f LUFS   %6.1f dB   %.2f s   %5.1f dB'%(far,k[0],a['peak'],a['loud'],a['phone'],a['whole'],a['long'],a['sharp']))
    print('no errors' if not er else er[:3]);bad+=len(er)
    for i,least in((0,.3),(1,2.0),(2,.3)):
        for q,u,l in(('loud','dB',least),('phone','dB',least),('whole','dB',least),('long','s',.05 if i!=1 else .25)):
            d=[M[i+1,f,n][q]-M[i,f,n][q] for f in(0,.5,1) for n in NOTES];ok('%s < %s: %s'%(KIND[i][0],KIND[i+1][0],q),min(d)>=l,'smallest step %.2f %s'%(min(d),u))
    two=[M[i,f,n] for i in(0,1) for f in(0,.5,1) for n in NOTES];three=[M[i,f,n] for i in(2,3) for f in(0,.5,1) for n in NOTES]
    for q in('loud','phone','whole','long'):ok('the smallest curveball beats the biggest straight one, whatever the depth: '+q,min(m[q] for m in three)>max(m[q] for m in two),'%.2f against %.2f'%(min(m[q] for m in three),max(m[q] for m in two)))
    ok('nothing clips or is rounded off',max(m['peak'] for m in M.values())<.925,'highest %.3f'%max(m['peak'] for m in M.values()))
    ok('a curveball is no sharper than a straight one: share above 3 kHz',max(m['sharp'] for m in three)<=max(m['sharp'] for m in two)+1,'%.1f against %.1f dB'%(max(m['sharp'] for m in three),max(m['sharp'] for m in two)))
    low=min(m['loud'] for m in two);lp=min(m['phone'] for m in two) # the sounds of the round stay under the smallest score
    for q in('boot','tick','timeUp','newBest'):
        m=measure(np.frombuffer(base64.b64decode(g.evaluate('a=>render(...a)',[2,1,1,0,0,LEN,SR,LEAD,q])),np.float32).reshape(2,-1).astype(float)[:,int(LEAD*SR):]);ok(q+' is no louder than a score',m['loud']<low and m['phone']<lp+3 and m['peak']<.925,'%.1f LUFS, phone %.1f, peak %.2f, %.2f s against %.1f, %.1f'%(m['loud'],m['phone'],m['peak'],m['long'],low,lp))
    if buzz:
        b=eval(buzz[1]);s=[b[0][0],b[0][1],b[1][0],b[1][1]];t=[sum(v[::2]) for v in s];ok('the vibration climbs the same ladder',t==sorted(t) and len(set(t))==4,t)
    if len(sys.argv)>1:
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
        f,A=plt.subplots(2,4,figsize=(17,8),sharex='row')
        for i,k in enumerate(KIND):
            for r,far in enumerate((0,1)):
                F,T,Z=signal.spectrogram(X[i,far].mean(0),SR,nperseg=2048,noverlap=1792);a=A[r][i];a.pcolormesh(T,F,10*np.log10(Z+1e-14),vmin=-95,vmax=-35,cmap='magma');a.set_yscale('log');a.set_ylim(40,9000);a.set_xlim(0,2.6);a.set_title(k[0]+(', near' if not far else ', far'));a.set_xlabel('s')
        f.tight_layout();f.savefig(sys.argv[1],dpi=75)
    if len(sys.argv)>2:
        d=pathlib.Path(sys.argv[2]);d.mkdir(parents=True,exist_ok=True)
        for (i,far),x in X.items():
            with wave.open(str(d/('%d-%s-far%d.wav'%(i+1,KIND[i][0].replace(', ','-'),far*100))),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x.T,-1,1)*32767).round().astype('<i2').tobytes())
print(f'{bad} FAILED' if bad else 'all ok');sys.exit(bad>0)
