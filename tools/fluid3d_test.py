"""usage: fluid3d_test.py OUTDIR  Runs src/65-fluid3d.js headless, reads the volume back, checks it, saves slices.png.
Checks: little divergence, nothing through walls or corners, energy never grows alone, recoil, same behaviour at 1/120, 1/60, 1/30, tame after wild throws."""
import sys,json,base64,pathlib,http.server,threading,functools,time
import numpy as np
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=pathlib.Path(sys.argv[1]);OUT.mkdir(parents=True,exist_ok=True)
FLAGS=['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-vulkan=swiftshader','--use-angle=vulkan']
M,W,H,BACK,R=20,393,760,250,46.4
BOX=[M,M,W-M,H-M,BACK];SZ=np.array([W-2*M,H-2*M,BACK],float);N=np.array([32,64,20]);h=SZ/N
JS="""window.make=async t=>{if(!window.dev){const a=await navigator.gpu.requestAdapter();window.dev=await a.requestDevice();dev.onuncapturederror=e=>console.error(e.error.message);dev.lost.then(i=>console.error('lost '+i.message))}
 if(window.F)F.destroy();window.F=makeFluid3D(dev,t);await dev.queue.onSubmittedWorkDone()};
window.go=async(ps,want)=>{for(const p of ps){const e=dev.createCommandEncoder();F.step(e,p);dev.queue.submit([e.finish()])}
 const [x,y,z]=F.dims,e=dev.createCommandEncoder(),o={},mk=s=>dev.createBuffer({size:s,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
 for(const k of want){if(k==='vol'||k==='stretch'){o[k]=mk(256*Math.ceil(x*8/256)*y*z);e.copyTextureToBuffer({texture:F[k]},{buffer:o[k],bytesPerRow:256*Math.ceil(x*8/256),rowsPerImage:y},[x,y,z])}else{o[k]=mk(F[k].size);e.copyBufferToBuffer(F[k],0,o[k],0,F[k].size)}}
 dev.queue.submit([e.finish()]);const r={};for(const k in o){await o[k].mapAsync(GPUMapMode.READ);const d=new Uint8Array(o[k].getMappedRange());let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode(...d.subarray(i,i+32768));r[k]=btoa(s);o[k].destroy()}return r}"""
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(*a):pass
    def do_GET(s):
        s.send_response(200);s.send_header('content-type','text/html');s.end_headers();s.wfile.write(b'<script>'+(ROOT/'src/65-fluid3d.js').read_bytes()+JS.encode()+b'</script>')
def dec(r):
    o={}
    for k,v in r.items():
        b=base64.b64decode(v)
        o[k]=np.frombuffer(b,np.float16).astype(float).reshape(N[2],N[1],N[0],4) if k in('vol','stretch') else np.frombuffer(b,np.float32).astype(float)
    return o
# --- geometry, written again here on its own so the test does not trust the shader
K,J,I=np.meshgrid(*[np.arange(n) for n in N[::-1]],indexing='ij')
C=np.stack([M+(I+.5)*h[0],M+(J+.5)*h[1],(K+.5)*h[2]],-1);k0=min(R*.76,60)
def sdw(x,y):
    a=np.abs(x-W/2)-SZ[0]/2+k0;b=np.abs(y-H/2)-SZ[1]/2+k0
    return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-k0
SD=sdw(C[...,0],C[...,1]);IN=SD<0
def away(m,k=1.5):return np.linalg.norm(C-np.array([m['x'],m['y'],m['z']]),axis=-1)>m['r']+k*h[0] if m else np.ones_like(IN)
def ke(v):return .5*(v[...,:3]**2).sum()
def pe(d,G=300.):
    s=0
    for a,ax in((0,2),(1,1),(2,0)):s+=(np.diff(d[...,:3],axis=ax)**2).sum()*(h[0]/h[a])**2
    return .5*G*s
def div(o,v):
    """face flows from cell middles and the solver's own openings; pt/s per pt"""
    w=o['openings'].reshape(-1,4)[:N.prod()].reshape(N[2],N[1],N[0],4);d=np.zeros(IN.shape)
    for a,ax in((0,2),(1,1),(2,0)):
        A=np.moveaxis(w[...,a],ax,0)*h[a]**2;u=np.moveaxis(v[...,a],ax,0);f=np.zeros((N[a]+1,)+u.shape[1:]);f[1:-1]=A[1:]*.5*(u[1:]+u[:-1]);d+=np.moveaxis((f[1:]-f[:-1])/h[a],0,ax)
    return d
def left(o):
    """what the pressure solve left over / what it was given"""
    n=N.prod();w=o['openings'].reshape(-1,4)[:n].reshape(N[2],N[1],N[0],4);p=o['pressure'][:n].reshape(IN.shape);r=o['excess'][:n].reshape(IN.shape);s=np.zeros(IN.shape)
    for a,ax in((0,2),(1,1),(2,0)):
        A=np.moveaxis(w[...,a],ax,0);q=np.moveaxis(p,ax,0);g=np.zeros((N[a]+1,)+q.shape[1:]);g[1:-1]=A[1:]*(q[1:]-q[:-1]);s+=np.moveaxis(g[1:]-g[:-1],0,ax)
    ok=w[...,3]>0;return np.sqrt(((r-s)[ok]**2).mean()),np.sqrt((r[ok]**2).mean())
rms=lambda x:float(np.sqrt((x**2).mean()))
fails=[]
def check(name,ok,txt):print(('PASS ' if ok else 'FAIL ')+name+': '+txt,flush=True);ok or fails.append(name)
ball=lambda x,y,z,vx=0,vy=0,vz=0:dict(x=x,y=y,z=z,vx=vx,vy=vy,vz=vz,r=R)
ALL=['vol','stretch','pressure','excess','openings']
def run(tune={}):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=s.serve_forever,daemon=True).start()
    p=sync_playwright().start();br=p.chromium.launch(args=FLAGS);g=br.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text))
    g.goto(f'http://127.0.0.1:{s.server_port}/')
    fresh=lambda **t:g.evaluate('t=>make(t)',{**tune,**t})
    go=lambda ps,want=ALL:dec(g.evaluate('([p,w])=>go(p,w)',[[dict(box=BOX,**q) for q in ps],want]))
    return g,er,fresh,go,lambda:(br.close(),p.stop())
def glide(t,dt,T=.35):
    """the marble goes 200 pt to the right in T seconds and stops; mid height, mid depth"""
    a=min(t/T,1);x=W/2-100+200*(a*a*(3-2*a));v=200*6*a*(1-a)/T if t<T else 0;return ball(x,H/2,BACK/2,v)
def seq(dt,T,f):return [dict(dt=dt,**f((i+1)*dt)) for i in range(round(T/dt))]
SAVE={}
def main():
    g,er,fresh,go,stop=run();fresh();t0=time.time();go([dict(dt=1/60)]*10);print('10 steps here (software, says nothing about a phone): %.2fs'%(time.time()-t0),er[:3])
    if er:sys.exit(1)
    # 1. (a 1/30 step is allowed .07: a second pressure round would reach .05, but the phones that need long steps cannot afford it)
    # divergence and walls while the marble moves, and dt independence
    res={}
    for n in(120,60,30):
        dt=1/n;fresh();T=.2;o=go(seq(dt,T,lambda t:dict(marble=glide(t,dt))));v=o['vol'];m=glide(T,dt);far=IN&away(m)&(o['openings'].reshape(-1,4)[:N.prod(),3].reshape(IN.shape)>0)
        l,r=left(o);d=div(o,v);sp=rms(np.linalg.norm(v[...,:3],axis=-1)[far]);top=np.abs(v[...,:3]).max()
        check(f'divergence 1/{n}',rms(d[far])*h[0]/sp<(.07 if n==30 else .05) and l/r<.3,f'rms div*h/speed {rms(d[far])*h[0]/sp:.4f}; pressure leaves {l/r:.3f} of what it was given; mean speed {sp:.0f}, top {top:.0f} pt/s')
        res[n]=v
        # net flow through every plane across the box: a closed box of something that cannot be squeezed must give zero
        leak=0;typ=0
        for a,ax in((0,2),(1,1),(2,0)):
            u=np.moveaxis(v[...,a],ax,0).reshape(N[a],-1);clear=np.abs(M*(a<2)+(np.arange(N[a])+.5)*h[a]-[m['x'],m['y'],m['z']][a])>R+1.5*h[a];leak=max(leak,np.abs(u.sum(1))[clear].max()/np.abs(u).sum(1).max())
        out=np.abs(v[SD>h[0]*.5]).max() if (SD>h[0]*.5).any() else 0
        nx=np.stack([sdw(C[...,0]+1,C[...,1])-sdw(C[...,0]-1,C[...,1]),sdw(C[...,0],C[...,1]+1)-sdw(C[...,0],C[...,1]-1)],-1)/2
        rim=IN&(SD>-h[0]*.75);un=(v[...,:2]*nx).sum(-1)[rim]
        cor=rim&(np.abs(nx).min(-1)>.2);uc=(v[...,:2]*nx).sum(-1)[cor]
        check(f'walls 1/{n}',leak<.05 and out==0,f'net flow through any plane clear of the marble {leak*100:.1f}% of the traffic; outside the corners {out:.3f}; into flat+round wall, first cell: rms {rms(un)/sp*100:.1f}% of mean speed, round corners only {rms(uc)/sp*100:.1f}%')
    for n in(120,30):
        f=IN&away(glide(.2,0));print('  same jelly at 1/%d and 1/60: differs by %.0f%%'%(n,100*rms((res[n]-res[60])[f][:,:3])/rms(res[60][f][:,:3])))
    f=IN&away(glide(.2,0));check('frame rate',max(rms((res[n]-res[60])[f][:,:3])/rms(res[60][f][:,:3]) for n in(120,30))<.35,'see above')
    # 2. energy after a finger swipe, a corner push and a hit, nothing touching afterwards
    for n in(120,60,30):
        dt=1/n;fresh();o=go(seq(dt,.2,lambda t:dict(fingers=[dict(x=90+900*t,y=400,z=60,vx=900,vy=0,vz=0,r=24),dict(x=60,y=80,z=60,vx=-500,vy=-500,vz=0,r=24)],hits=[dict(x=350,y=300,z=120,nx=1,ny=0,nz=0,f=1)] if t<=dt*1.01 else [])),ALL)
        E=[(ke(o['vol']),pe(o['stretch'],300))]
        for i in range(round(1.5/dt/2)):
            o=go([dict(dt=dt)]*2,['vol','stretch']);E.append((ke(o['vol']),pe(o['stretch'],300)))
        E=np.array(E);tot=E.sum(1);up=max(0,(tot[1:]/tot[:-1]).max()-1);upk=max(0,(E[1:,0]/np.maximum.accumulate(E[:-1,0])).max()-1)
        check(f'energy 1/{n}',up<.002 and upk<.02,f'largest rise motion+stretch {up*100:.2f}%, motion alone over its past peak {upk*100:.2f}%; left after 0.25/0.5/1.5 s: '+' '.join('%.3f'%(tot[round(x*n/2)]/tot[0]) for x in(.25,.5,1.5))+f'; motion:stretch at start {E[0,0]/E[0,1]:.2f}')
    # 2b. the same with the marble lying still in a corner, after it slid in and after it was dropped through the glass
    for n in(120,60,30):
        dt=1/n;fresh();x,y=W-M-R,H-M-R;go(seq(dt,.3,lambda t:dict(marble=ball(x-300*(.3-t),y,105-800*(.3-t),300,0,800))),['vol']);still=dict(dt=dt,marble=ball(x,y,105));E=[]
        for i in range(round(1/dt/2)):
            o=go([still]*2,['vol','stretch']);E.append(ke(o['vol'])+pe(o['stretch'],300))
        E=np.array(E);up=max(0,(E[1:]/E[:-1]).max()-1);check(f'still marble 1/{n}',up<.002 and E[-1]<.1*E[0],f'largest rise {up*100:.2f}%, left after 1 s {E[-1]/E[0]*100:.1f}%, top {np.abs(o["vol"][...,:3]).max():.1f} pt/s')
    # 3. recoil: push, let go, watch the jelly where it was pushed
    for n in(120,60,30):
        dt=1/n;tr={}
        for G in(300,0):
            fresh(G=G);X=[];s=seq(dt,2,lambda t:dict(fingers=[dict(x=196,y=380,z=125,vx=400,vy=0,vz=0,r=30)] if t<=.15 else []))
            kk=max(1,n//30);sel=np.linalg.norm(C-np.array([196,380,125]),axis=-1)<30
            for i in range(0,len(s),kk):X.append(go(s[i:i+kk],['vol'])['vol'][sel][:,0].mean())
            tr[G]=np.array(X)
        a=tr[300];b=tr[0];step=1/30;rest=a[5:];back=-rest[rest<0].sum()*step;fwd=a[a>0].sum()*step
        check(f'recoil 1/{n}',back>.08*fwd and b[5:].min()>-.03*b.max(),f'moved {fwd:.0f} pt, came back {back:.0f} pt, fastest back {rest.min():.0f} pt/s at {(5+rest.argmin())*step:.2f} s; without springiness fastest back {b[5:].min():.1f}')
    # 4. wild throws: random speeds up to 6000, teleports, nonsense numbers, through the glass
    rg=np.random.default_rng(3)
    for n in(120,60,30):
        dt=1/n;fresh();worst=0;ll=0
        for i in range(12):
            ps=[]
            for j in range(8):
                q=lambda s:float(rg.uniform(-s,s))
                ps.append(dict(dt=dt,marble=ball(float(rg.uniform(M+R,W-M-R)),float(rg.uniform(M+R,H-M-R)),float(rg.uniform(-135,BACK-R)),q(6000),q(6000),q(3000)),fingers=[dict(x=float(rg.uniform(0,W)),y=float(rg.uniform(0,H)),z=q(200),vx=q(9000),vy=q(9000),vz=q(9000),r=24) for _ in range(4)],hits=[dict(x=float(rg.uniform(0,W)),y=float(rg.uniform(0,H)),z=100,nx=1,ny=0,nz=0,f=1)]*4))
            if i==6:ps[3]['marble']['vx']=1e300;ps[4]['marble']['x']=None;ps[5]['dt']=0
            o=go(ps);ok=all(np.isfinite(x).all() for x in o.values());worst=max(worst,np.linalg.norm(o['vol'][...,:3],axis=-1).max()) if ok else np.inf;l,r=left(o);ll=max(ll,l/r)
        q0=ke(o['vol'])+pe(o['stretch'],300);o=go([dict(dt=dt)]*n);q1=ke(o['vol'])+pe(o['stretch'],300)
        check(f'wild 1/{n}',np.isfinite(worst) and worst<3010 and q1<q0*.05,f'top speed {worst:.0f}, pressure left at worst {ll:.2f}, a second later {q1/q0*100:.2f}% of the energy')
    # 4b. the ways of saving must not change what the jelly does, only how finely: same push, marble and time, against the full 1/60
    def show(ps,**k):
        fresh();return go([dict(q,**k) for q in ps],['vol'])['vol'][IN][:,:3]
    S=lambda n:seq(1/n,.4,lambda t:dict(marble=glide(t,1/n)));full=show(S(60));d=lambda a:rms(a-full)/rms(full)
    a,b,c,e=d(show(S(120))),d(show(S(60),thrift=1)),d(show(S(60)+S(60)[-1:],thrift=2)),d(show(S(20)))
    check('saving',b<.1 and c<.45 and a<.15 and e<.6,f'differs from full by: 120 Hz {a*100:.0f}%, half the sweeps {b*100:.0f}%, every second frame {c*100:.0f}%, 20 frames a second in two steps each {e*100:.0f}%')
    for nm,k,dt in(('few sweeps',dict(thrift=1),1/60),('every second frame',dict(thrift=2),1/60),('every second long frame',dict(thrift=2),1/30),('20 fps',{},1/20)):
        fresh();go([dict(dt=dt,marble=ball(200+100*np.sin(i),300+150*np.cos(i*2),100,6000*np.sin(i*3),6000*np.cos(i),3000*np.sin(i*5)),**k) for i in range(30)],['vol']);T=[]
        for i in range(8):
            o=go([dict(dt=dt,**k)]*round(.125/dt/2)*2,['vol','stretch']);T.append(ke(o['vol']))
        check('tame, '+nm,np.isfinite(T).all() and T[-1]<.08*T[0] and max(np.array(T[1:])/T[:-1])<1.02,f'energy left after a second {T[-1]/T[0]*100:.1f}%')
    # 5. a long rest from noise stays at rest, and pressure does not drift
    o=go([dict(dt=1/60)]*300);check('rest',np.abs(o['vol'][...,:3]).max()<3 and np.isfinite(o['pressure']).all(),f"after 5 s more: top {np.abs(o['vol'][...,:3]).max():.3f} pt/s, light {o['vol'][...,3].max():.4f}, pressure {np.abs(o['pressure']).max():.3f}")
    # 6. other shapes of screen: the grid follows, cells stay near square, and a wild throw still dies down
    for w_,h_ in((844,390),(1440,900),(320,560),(1024,1366)):
        bx=[M,M,w_-M,h_-M,BACK];fresh();ch=g.evaluate('b=>F.fit(...b)',[w_-2*M,h_-2*M,BACK]);dm=g.evaluate('F.dims');mk=lambda i:dict(x=w_/2+80*np.sin(i),y=h_/2+80*np.cos(i),z=110,vx=5000*np.sin(i*3),vy=5000*np.cos(i),vz=0,r=46)
        T=g.evaluate('''async([b,ms])=>{const E=[];for(const n of[[1/30,1],[1/30,0],[1/30,0],[1/30,0]]){const r=await go(Array.from({length:30},(_,i)=>({box:b,dt:n[0],...(n[1]?{marble:ms[i]}:{})})),['vol']);const s=atob(r.vol),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const f=new Float16Array(u.buffer),row=256*Math.ceil(F.dims[0]*8/256)/2;let k=0;for(let z=0;z<F.dims[2]*F.dims[1];z++)for(let x=0;x<F.dims[0];x++)for(let c=0;c<3;c++)k+=f[z*row+x*4+c]**2;E.push(k)}return E}''',[bx,[mk(i) for i in range(30)]])
        cs=[(w_-2*M)/dm[0],(h_-2*M)/dm[1],BACK/dm[2]];check(f'screen {w_}x{h_}',max(cs)/min(cs)<1.4 and T[-1]<.02*T[0] and not er,f'grid {dm} = {np.prod(dm)} cells, rebuilt {ch}, cells '+' x '.join('%.0f'%x for x in cs)+f', left after 3 s {T[-1]/T[0]*100:.2f}%')
    pics(fresh,go);print('page said',er[:4]);stop();print('ALL PASS' if not fails else 'FAILED: '+', '.join(fails))
def pics(fresh,go):
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    fresh();dt=1/60;S=seq(dt,.9,lambda t:dict(marble=glide(t,dt)));cut=[12,24,36];fig,ax=plt.subplots(3,3,figsize=(15,17),facecolor='#111');p=0
    for r,c in enumerate(cut):
        v=go(S[p:c],['vol'])['vol'];p=c;m=glide(c*dt,dt)
        for q,(ti,a,b,sl,e) in enumerate((('front, mid depth',0,1,v[N[2]//2],(M,W-M,H-M,M)),('from above, mid height',0,2,v[:,N[1]//2],(M,W-M,BACK,0)),('light, front',0,1,v[N[2]//2],(M,W-M,H-M,M)))):
            A=ax[r,q];im=sl[...,3] if q==2 else sl[...,0];A.set_facecolor('#111')
            A.imshow(im,extent=e,cmap='magma' if q==2 else 'RdBu_r',vmin=0 if q==2 else -200,vmax=1 if q==2 else 200,interpolation='nearest')
            y,x=np.mgrid[0:sl.shape[0],0:sl.shape[1]];X=M+(x+.5)*h[0];Y=(M if b==1 else 0)+(y+.5)*h[b]
            if q<2:
                n=np.hypot(sl[...,a],sl[...,b])+1e-6;s=np.sqrt(n)/n;A.quiver(X,Y,sl[...,a]*s,sl[...,b]*s,color='k',angles='xy',scale=450,width=.0025)
            A.add_patch(plt.Circle((m['x'],m['y'] if b==1 else m['z']),R,fill=False,color='lime',lw=1.5))
            if b==1:A.set_ylim(H/2+190,H/2-190)
            else:A.set_ylim(BACK,0)
            A.set_title(f"{ti}, t={c*dt:.2f}s, marble {m['vx']:.0f} pt/s",color='w');A.tick_params(colors='w')
    fig.tight_layout();fig.savefig(OUT/'slices.png',dpi=65);print('saved',OUT/'slices.png')
if __name__=='__main__':main()
