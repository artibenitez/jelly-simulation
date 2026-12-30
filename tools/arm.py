"""The strong arm, heard: half and full loads, the back wall, the pull, the cues of the stages; and full throws every second, with everything a round adds. Rendered offline in Chromium, measured against the scores. usage: arm.py [WAVDIR] [root of another copy, whose physics to listen to]   Nobody listens here."""
import sys,pathlib,json,subprocess,wave
here=pathlib.Path(__file__).resolve().parent;head=(here/'cheer.py').read_text();body=head[head.index('import sys'):head.index("with sync_playwright()")];exec(body)
PAGE=PAGE.replace("ac.state==='running'",'true').replace("s=7;ac=null;","s=7;ac=null;whirr=null;tired=0;busy=0;busyT=0;").replace('tuneDuck=()=>{};',"tuneDuck=()=>{},ROUND={phase:'play',left:20},W=424;Object.defineProperty(navigator,'vibrate',{value:()=>true});")
PAGE=PAGE.replace("{let s=7;","{let s=7;window.dice=n=>{while(n-->0)Math.random()};window.play=async(ev,len,sr,lead)=>{const o=new OfflineAudioContext(2,Math.round((len+lead)*sr),sr),go=o.resume.bind(o),keep=window.AudioContext;window.AudioContext=function(){return o};s=7;ac=null;whirr=null;wet=null;padAt=-9;padBusy=0;tired=0;busy=0;busyT=0;o.resume=()=>Promise.resolve();wake();window.AudioContext=keep;Object.assign(SCORE,{worth:2,clean:1,n:1});const by={};for(const[t,k,...a]of ev){const q=Math.ceil((t+lead)*sr/128)*128/sr;(by[q]??=[]).push([k,a])}for(const q in by)o.suspend(+q).then(()=>{for(const[k,a]of by[q]){if(k==='win'){Object.assign(SCORE,{worth:a[0],clean:a[1]});cheer()}else if(k==='glass')crack(a[0]);else({sound,dice:window.dice,sunrise,padHit,padTouch,dent,drawn,swish,boxTurn,boxLand,whoosh,pulled,landed,stage:stageCue,tick,charge,appear})[k](...a)}go()});const r=await o.startRendering(),f=new Float32Array(r.length*2);f.set(r.getChannelData(0));f.set(r.getChannelData(1),r.length);const b=new Uint8Array(f.buffer);let t='';for(let i=0;i<b.length;i+=32768)t+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(t)};",1)
phys=pathlib.Path(sys.argv[2]).resolve() if len(sys.argv)>2 else here.parent
def log(*a):return json.loads(subprocess.run(['node',str(phys/'tools/salvo.mjs'),*map(str,a)],capture_output=True,text=True,check=True).stdout)
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('about:blank');g.add_script_tag(content=PAGE);out={}
    def R(name,ev,n=2.6):
        x=np.frombuffer(base64.b64decode(g.evaluate('a=>play(...a)',[ev,n,SR,LEAD])),np.float32).reshape(2,-1).astype(float)[:,int(LEAD*SR):];out[name]=x;m=measure(x) if abs(x).max()>.0063 else dict(peak=abs(x).max(),loud=-99,phone=-99,long=0,sharp=0);print('  %-34s peak %.3f  loudest .4 s %6.1f LUFS  phone %6.1f  lasts %.2f s  above 3 kHz %6.1f dB'%(name,m['peak'],m['loud'],m['phone'],m['long'],m['sharp']));return m
    H=lambda q:[e for e in log(3000,1,q) if e[1]=='sound']
    three=R('curveball off the rim (3 points)',[[0,'win',3,0],[.09,'glass',0]]);two=R('straight off the rim (2 points)',[[0,'win',2,0],[.09,'glass',0]])
    W={q:R('throw %.2f'%q,[[0,'whoosh',q]]) for q in(.1,.25,.5,.75,1)};hb=[H(.5)[0],H(1)[0]];bw=[R('back wall, %s load'%n,[[0]+e[1:]]) for n,e in zip(('half','full'),hb)]
    pu=R('pulled',[[0,'pulled',.3]]);la=R('landed',[[0,'landed']]);s1=R('stage 1, rings move',[[0,'stage',1]]);s2=R('stage 2, the last',[[0,'stage',2]]);tk=R('tick',[[0,'tick',1]])
    bt=[R(n,[[0,'boxTurn',.62,l],[.62,'boxLand',l]]) for n,l in(('the box turns to the gauntlet',False),('the box turns to the wheel',True))]
    gd={n:R('garden: '+n,e) for n,e in(('a touch',[[0,'dent',0]]),('lifted',[[0,'dent',0,True]]),('a finger drawn, slowly',[[i*.06,'drawn',.2] for i in range(20)]),('and fast',[[i*.06,'drawn',.9] for i in range(20)]),('a hard flick',[[0,'swish',1]]))}
    pd={n:R('pad: '+n,e) for n,e in(('a ball, hard',[[0,'padHit',1,212]]),('a ball, soft',[[0,'padHit',.2,212]]),('a finger',[[0,'padTouch',.6,212]]),('let go of',[[0,'padTouch',.6,212,True]]),('six in a second',[[i*.16,'padHit',1,212] for i in range(6)]))}
    dn=[R('dawn, %.1f s, no. %d'%(q,i),[[0,'dice',i]]+[[.05,'sunrise',q,0]],9) for i,q in enumerate((4,4,4,2.2))]
    whole=R('one full throw, all its rebounds',[e for e in log(6000,1,1) if e[1]!='pulled' and e[1]!='landed'],6)
    L=log(1000,10,1);crowd=L+[[i+.9,'charge',3] for i in range(10)]+[[i+.62,'win',3,1] for i in(2,5,8)]+[[i+.75,'glass',.8] for i in(2,5,8)]+[[3.0,'stage',1],[6,'stage',2]]+[[5+i,'tick',5-i] for i in range(5)];c=R('ten full throws in ten seconds, all',crowd,13)
    fast=[]
    for i in range(12):fast+=[[i*.5,'pulled',.3],[i*.5+.2,'landed'],[i*.5+.22,'whoosh',1],[i*.5+.45]+hb[1][1:]]
    f=R('twelve in six seconds',fast,8)
    print('walls after a full throw:',[(e[0],e[2],round(e[3],2)) for e in H(1)])
    ok('no errors',not er,er[:2]);ok('stronger is louder, step by step',all(W[a]['loud']<W[b]['loud'] for a,b in((.1,.25),(.25,.5),(.5,.75),(.75,1))))
    ok('a full load is a cannon beside a half one',W[1]['loud']-W[.5]['loud']>4,'%.1f dB more'%(W[1]['loud']-W[.5]['loud']))
    ok('and stays below the 3 points, in the ear and on a phone',W[1]['loud']<three['loud']-1.5 and W[1]['phone']<three['phone']-1.5 and W[1]['peak']<.925,'%.1f and %.1f below'%(three['loud']-W[1]['loud'],three['phone']-W[1]['phone']))
    ok('so does the back wall',bw[1]['loud']<three['loud']-1.5 and bw[0]['loud']<bw[1]['loud']);cen=lambda x:(lambda S,F:(S*F).sum()/S.sum())(abs(np.fft.rfft(x.mean(0)))**2,np.fft.rfftfreq(x.shape[1],1/SR));ok('a full hit on it is deeper than a half',cen(out['back wall, full load'])<cen(out['back wall, half load']),'%.0f against %.0f Hz'%(cen(out['back wall, full load']),cen(out['back wall, half load'])))
    ok('the pull is quiet, its landing quieter than a score by far',pu['loud']<two['loud']-6 and la['loud']<two['loud']-10);ok('the cues stay under a score, and under or at the ticks',max(s1['loud'],s2['loud'])<two['loud']-4,'%.1f, %.1f; tick %.1f'%(s1['loud'],s2['loud'],tk['loud']))
    ok('the garden is quiet: below the pull of the gauntlet or little above, a flick below a throw',max(m['loud'] for k,m in gd.items() if k!='a hard flick')<-30 and gd['a hard flick']['loud']<-26 and gd['a hard flick']['loud']<W[1]['loud']-8)
    ok('a pad: under a full throw, a finger far under it, six do not pile up',pd['a ball, hard']['loud']<W[1]['loud']-3 and pd['a finger']['loud']<-30 and pd['six in a second']['loud']<pd['a ball, hard']['loud']+3)
    X=[out[k][:,:int(5*SR)].mean(0) for k in out if k.startswith('dawn, 4')];cc=[abs(np.corrcoef(X[a],X[b])[0,1]) for a,b in((0,1),(0,2),(1,2))]
    ok('the dawn: quiet, never the same twice, and it leads nowhere loud',all(-38<m['loud']<-27 and m['peak']<.2 for m in dn) and max(cc)<.9 and all((lambda e:e[-2:].max()<e.max())([ (x[int(i*SR):int((i+1)*SR)]**2).mean() for i in range(8)] and np.array([(x[int(i*SR):int((i+1)*SR)]**2).mean() for i in range(8)])) for x in[out[k].mean(0) for k in out if k.startswith('dawn')]),[round(float(c),2) for c in cc])
    ok('the box turning is no louder than a throw, and lighter to the wheel',bt[1]['loud']<bt[0]['loud']-2 and bt[0]['loud']<W[1]['loud']-3 and bt[0]['phone']<W[1]['phone']-3,'%.1f and %.1f'%(bt[0]['loud'],bt[1]['loud']))
    ok('nothing piles up or clips',max(c['peak'],f['peak'],whole['peak'])<.965,'%.3f, %.3f'%(c['peak'],f['peak']));q=out['ten full throws in ten seconds, all'];ok('and it is quiet two seconds after',abs(q[:,int(12.6*SR):]).max()<.02,'%.4f'%abs(q[:,int(12.6*SR):]).max())
    g.evaluate("ROUND.left=4;1") if False else None
    if len(sys.argv)>1 and sys.argv[1]!='-':
        d=pathlib.Path(sys.argv[1]);d.mkdir(parents=True,exist_ok=True)
        for k,x in out.items():
            with wave.open(str(d/(re.sub(r'[^a-z0-9.]+','-',k)+'.wav')),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x.T,-1,1)*32767).round().astype('<i2').tobytes())
print(f'{bad} FAILED' if bad else 'all ok');sys.exit(bad>0)
