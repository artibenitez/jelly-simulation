"""usage: prof.py [WEBDIR]  Milliseconds each stage takes on the graphics chip, from five sides, by the chip's own clock; walls at rest, then bulging. The chip here is software: compare one build with another, not with a phone."""
import sys,pathlib,tempfile
here=pathlib.Path(__file__).resolve().parent;src=(here/'capture.py').read_text();head=src[:src.index("    g.wait_for_timeout(15000)")]
web=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else here.parent);t=tempfile.mkdtemp();h=(web/'index.html').read_text();i=h.rindex('window.__jelly=');(pathlib.Path(t)/'index.html').write_text(h[:i]+'window.__ev=s=>eval(s);'+h[i:])
sys.argv=['x','gpu',t+'/out',t]
head=head.replace('g.add_init_script("window.__still=1;','''g.add_init_script("""{const A=GPUAdapter.prototype,r=A.requestDevice;A.requestDevice=function(o={}){return r.call(this,{...o,requiredFeatures:['timestamp-query']}).then(d=>{window.TS={d,n:0,names:[],on:false,set:d.createQuerySet({type:'timestamp',count:128}),b:d.createBuffer({size:1024,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC})};return d})};
for(const k of['beginRenderPass','beginComputePass']){const P=GPUCommandEncoder.prototype,f=P[k];P[k]=function(d={}){const T=window.TS;if(T&&T.on&&T.n<120){d={...d,timestampWrites:{querySet:T.set,beginningOfPassWriteIndex:T.n,endOfPassWriteIndex:T.n+1}};T.names.push(k==='beginComputePass'?(d.label||'motes'):'draw'+T.names.filter(x=>x[0]==='d').length);T.n+=2}return f.call(this,d)}}
const F=GPUCommandEncoder.prototype,fi=F.finish;F.finish=function(){const T=window.TS;if(T&&T.on&&T.n){this.resolveQuerySet(T.set,0,T.n,T.b,0)}return fi.call(this)}}""");g.add_init_script("window.__still=1;''')
exec(compile(head+'''
    ev=lambda s:g.evaluate('s=>__ev(s)',s)
    g.wait_for_timeout(6000);g.evaluate("window.requestAnimationFrame=()=>0");g.wait_for_timeout(1500)
    ev("""window.T=async(bulge)=>{const all={};for(let i=0;i<7;i++){await TS.d.queue.onSubmittedWorkDone();Object.assign(b,{vx:900,vy:-200,vz:200,x:200,y:420,z:105});for(let k=0;k<4;k++){wall[k].d.fill(0);if(bulge)for(let i=0;i<3;i++)wall[k].d[20+i]=-6}TS.n=0;TS.names=[];TS.on=true;gpu.draw(.016);TS.on=false;const n=TS.n,q=TS.d.createBuffer({size:1024,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),e=TS.d.createCommandEncoder();e.copyBufferToBuffer(TS.b,0,q,0,1024);TS.d.queue.submit([e.finish()]);await q.mapAsync(1);const t=new BigInt64Array(q.getMappedRange());TS.names.forEach((k,j)=>(all[k]||(all[k]=[])).push(Number(t[j*2+1]-t[j*2])/1e6))}
     const N={draw0:'scene+specks',draw1:'grade',draw2:'blur1',draw3:'blur2',draw4:'blur3',draw5:'blur4',draw6:'screen'},o={};let s=0;for(const k in all){const m=all[k].sort((a,b)=>a-b)[2];o[N[k]||k]=+m.toFixed(1);s+=m}o.sum=Math.round(s);return o}""")
    for n,y,q in(('front',0,0),('54deg',.95,.1),('side',1.57,.1),('back',3.14,.1),('top',0,1.5)):
        ev(f"Object.assign(cam,{{yaw:{y},pitch:{q}}})");print(n,ev("T(0)"),'| bulging',ev("T(1)")['scene+specks'])
    ev("window.__skip=['dots'];Object.assign(cam,{yaw:0,pitch:0})");print('front without specks',ev("T(0)")['scene+specks']);ev("window.__skip=['scene']");print('front, specks alone',ev("T(0)")['scene+specks'])
    ev("window.__skip=[]");print('physics, ms of script per frame',ev("(()=>{const a=performance.now();for(let k=0;k<200;k++)for(let i=1;i<=20;i++)step(.016/20,i/20);return ((performance.now()-a)/200).toFixed(3)})()"),er[:2])
''','prof','exec'))
