
// ---------- fingers, keys. One finger is the hand; two fingers, or one that starts outside the drawn box, turn it
const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left-offX)/zoom,(e.clientY-r.top-offY)/zoom]},hide=()=>hid=true;
const GRACE=45,MOVED=()=>12/zoom,YOUNG=160; // the hand starts at once, but for GRACE ms a touch that has not moved 12 points does not bat the marble, and for YOUNG ms a grab can still become a turn. A hand is as big on every screen: what it can hit, how still it is and how hard it flicks count in points of the screen, not of the world
const turning=new Map();let sweep=[],solo=false; // sweep: how the box was dragged lately, for the coast
const reach=r=>Math.max(22/zoom,r+5/zoom);
const onMarble=(x,y)=>{const m=seen();return Math.hypot(m.x-x,m.y-y)<reach(m.r)};
// the power ring: close round the marble for a mouse, but clear of a fingertip, which hides about 35 points around it. It opens out of the marble as the power comes
const TIPS=42;function ringAt(){const r=seen().r+9,f=fing.get(holder);if(!f||!f.touch)return r;const k=Math.min(1,b.power*6);return r+Math.max(0,TIPS/zoom-r)*k*(2-k)}
function hand(id,o){const L=o.log,z=L[L.length-1],a=[...L].reverse().find(p=>z[0]-p[0]>=16)||z,V=view(),d=[b.x-V.eye[0],b.y-V.eye[1],b.z-V.eye[2]],un=dot3(d,V.fwd)/V.focal;
 const f={x:0,y:0,z:0,u:0,v:0,px:a[1],py:a[2],tx:z[1],ty:z[2],vx:0,vy:0,ou:dot3(d,V.right)-(L[0][1]-W/2)*un,ov:dot3(d,V.up)-(L[0][2]-H/2)*un,up:false,born:o.born,near:o.near,far:false,touch:o.touch,fresh:o.touch,was:[b.vx,b.vy,b.vz],log:L};
 {const m=seen(),x=(L[0][1]-m.x)/m.r,y=(L[0][2]-m.y)/m.r,k=Math.min(1,.92/(Math.hypot(x,y)||1));f.spot=[x*k,y*k]} // where on its surface it was touched, -1 to 1
 const l=Math.hypot(f.ou,f.ov),m=reach(seen().r)/seen().r*R;if(l>m){f.ou*=m/l;f.ov*=m/l}fing.set(id,f);if(holder===null&&(o.near||onMarble(z[1],z[2])))holder=id;return f}
function turner(id,p){fing.delete(id);if(holder===id)holder=null;if(!turning.size){upright();sweep=[];cam.vy=cam.vp=0;cam.to=null}turning.set(id,p)}
function settle(){const n=performance.now();for(const f of fing.values())if(f.fresh&&n-f.born>=GRACE)f.fresh=false}
const drop=id=>{if(fing.has(id)){fing.delete(id);if(holder===id)holder=null}if(turning.delete(id)&&!turning.size){sweep=[];cam.vy=cam.vp=0}};
const clear=()=>{fing.clear();turning.clear();sweep=[];holder=null;cam.vy=cam.vp=0};
c.addEventListener('pointerdown',e=>{e.preventDefault();const touch=e.pointerType==='touch',can=!!gpu;if(!touch&&e.button!==0&&e.button!==2)return;wake();hide();const id=e.pointerId,[x,y]=at(e),now=performance.now();drop(id);try{c.setPointerCapture(id)}catch(_){}
 const near=onMarble(x,y),o={born:now,touch,near,log:[[e.timeStamp,x,y]]};cam.vy=cam.vp=0; // a touch stops a coasting box, like a hand on a globe
 if(!can){hand(id,o);return} // the fallback picture shows the front only, so there every finger is a hand
 if(!touch&&(e.button===2||e.ctrlKey)){solo=true;return turner(id,[x,y])}
 // the marble first: a turning finger outside the box and a hand on the marble live together
 if(near&&holder===null&&!free().length&&(!turning.size||solo)){hand(id,o);return}
 if(!onBox(x,y)&&!free().length){if(!turning.size)solo=true;return turner(id,[x,y])}
 if(!touch){hand(id,o);return}
 // a second finger: both turn. A grab only just begun and not moved was the first of the two
 const h=fing.get(holder),young=h&&now-h.born<YOUNG&&Math.hypot(h.tx-h.log[0][1],h.ty-h.log[0][2])<MOVED();
 const pair=free().map(([i,f])=>[i,f.log]).concat(young?[[holder,h.log]]:[]);
 if(pair.length||turning.size){solo=false;if(young)[b.vx,b.vy,b.vz]=h.was;for(const[i,L]of pair)turner(i,L[L.length-1].slice(1));turner(id,[x,y])}else hand(id,o)});
const free=()=>[...fing].filter(([i,f])=>i!==holder&&!f.up);
c.addEventListener('pointermove',e=>{const id=e.pointerId,[x,y]=at(e),p=turning.get(id),f=fing.get(id);
 if(p){const n=turning.size,dx=(x-p[0])/n*PERPT*mirror,dy=(y-p[1])/n*PERPT;p[0]=x;p[1]=y;turnBy(dx,dy);sweep.push([e.timeStamp,dx,dy]);if(sweep.length>40)sweep.shift();return}
 if(!f||f.up)return;f.tx=x;f.ty=y;if(Math.hypot(x-f.log[0][1],y-f.log[0][2])>MOVED()){f.fresh=false;f.far=true}f.log.push([e.timeStamp,x,y]);if(f.log.length>12)f.log.shift();if(e.pointerType==='mouse'&&!(e.buttons&1))end(e)});
const end=e=>{const id=e.pointerId;const f=fing.get(id);
 if(turning.delete(id)&&!turning.size){const n=e.timeStamp,S=sweep.filter(s=>n-s[0]<=90),T=S.length>1?(S[S.length-1][0]-S[0][0])/1000:0;if(T>.012&&n-S[S.length-1][0]<60){let y=0,p=0;for(const s of S.slice(1)){y+=s[1];p+=s[2]}cam.vy=clamp(y/T,-6,6);cam.vp=clamp(p/T,-6,6)}sweep=[]}
 if(f&&!f.up){f.up=true;f.shot=b.shot||0; /* what the ring showed when the finger left */ const L=f.log,z=L[L.length-1];f.tap=id===holder&&f.near&&performance.now()-f.born<200&&!f.far;const a=L.find(p=>z[0]-p[0]<=90)||z,d=(z[0]-a[0])/1000;f.go=e.timeStamp-z[0]<80&&d>.004?[(z[1]-a[1])/d*zoom,(z[2]-a[2])/d*zoom]:[0,0]}wake()};c.addEventListener('pointerup',end);
// a touch taken away by the phone is not a throw: whatever it held is simply let go
c.addEventListener('pointercancel',e=>drop(e.pointerId));c.addEventListener('lostpointercapture',e=>{const f=fing.get(e.pointerId);if(!f||!f.up)drop(e.pointerId)});
addEventListener('touchend',wake);addEventListener('contextmenu',e=>e.preventDefault());addEventListener('gesturestart',e=>e.preventDefault());c.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
const nudge=(x,y)=>{push3(x*620,y*620)},spin=(x,y)=>{if(!gpu)return;const k=calm?14:3.4;cam.to=null;cam.vy=clamp(cam.vy+x*.17*k*upright(),-3,3);cam.vp=clamp(cam.vp+y*.17*k,-3,3)};
c.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k){e.preventDefault();wake();hide();(e.shiftKey?spin:nudge)(...k)}});
// two quick taps with two fingers, or a double click with a mouse or trackpad: the box swings back to face you
{const downs=new Map();let tap=null,last=-1e9;
 c.addEventListener('pointerdown',e=>{const[x,y]=at(e);if(!downs.size)tap={t:e.timeStamp,n:0,ok:true};downs.set(e.pointerId,[x,y]);if(tap)tap.n+=e.pointerType==='mouse'?2:1});
 c.addEventListener('pointermove',e=>{const p=downs.get(e.pointerId);if(!p||!tap)return;const[x,y]=at(e);if(Math.hypot(x-p[0],y-p[1])>MOVED()*1.5)tap.ok=false});
 c.addEventListener('pointercancel',e=>{downs.delete(e.pointerId);tap=null;last=-1e9});
 c.addEventListener('pointerup',e=>{downs.delete(e.pointerId);if(downs.size||!tap)return;const o=tap,n=e.timeStamp;tap=null;
  if(!o.ok||o.n!==2||n-o.t>300){last=-1e9;return}
  if(o.t-last<380){last=-1e9;if(gpu)home()}else last=n})}
// for the band only: four fingers at once, or the F key, shows how the machine is doing; again hides it
{let box=null;const show=()=>{if(box){box.remove();box=null;return}box=document.createElement('pre');box.style.cssText='position:absolute;left:50%;top:6%;transform:translateX(-50%);margin:0;padding:8px 10px;background:#000a;color:#9fb0ff;font:12px/1.4 ui-monospace,monospace;pointer-events:none;z-index:9';$('stage').append(box);
  const me=box;let n=stats.drawn,seenN=n,t0=performance.now(),was=t0,worst=0;const tick=now=>{if(box!==me)return;requestAnimationFrame(tick);if(stats.drawn!==seenN){seenN=stats.drawn;worst=Math.max(worst,now-was);was=now}if(now-t0<1000)return;
   box.textContent=`${Math.round((stats.drawn-n)*1000/(now-t0))} frames/s  worst ${Math.round(worst)} ms\n${stats.engine}  step ${rung} of 7\nchip ${stats.chip>=0?stats.chip.toFixed(1):'-'} ms  ${Math.round(lw*sscale)}x${Math.round(lh*sscale)}`;n=stats.drawn;worst=0;t0=now};requestAnimationFrame(tick)};
 const on=new Set();c.addEventListener('pointerdown',e=>{on.add(e.pointerId);if(on.size===4)show()});for(const k of['pointerup','pointercancel'])c.addEventListener(k,e=>on.delete(e.pointerId));addEventListener('keydown',e=>{if(e.key==='f'&&!e.metaKey&&!e.ctrlKey)show()})}
document.addEventListener('visibilitychange',()=>{prev=performance.now();if(document.hidden)clear()});
// for VoiceOver: buttons that are read out but never seen, and never in the way of a finger or the Tab key
c.setAttribute('aria-label','A glass marble floating in a box of jelly. Hold it to pull it to the glass and gather strength, aim, and let go to throw. Tap it to bounce it, or use the arrow keys. Turn the box with two fingers, or with Shift and the arrow keys. Double tap with two fingers, or double click, to face the front.');
{const g=document.createElement('div');g.setAttribute('role','group');g.setAttribute('aria-label','Marble and box');g.style.cssText='position:absolute;left:50%;top:50%;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);pointer-events:none';
 for(const[n,f]of[['Toss the marble',()=>nudge(Math.random()<.5?-1.2:1.2,-2.2)],['Push the marble left',()=>nudge(-1.5,0)],['Push the marble right',()=>nudge(1.5,0)],['Turn the box left',()=>spin(-2,0)],['Turn the box right',()=>spin(2,0)],['Tip the box up',()=>spin(0,-2)],['Tip the box down',()=>spin(0,2)],['Face the front',home]]){const a=document.createElement('button');a.type='button';a.tabIndex=-1;a.setAttribute('aria-label',n);a.addEventListener('click',()=>{wake();hide();f()});g.append(a)}$('stage').append(g)}
c.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});c.addEventListener('webglcontextrestored',()=>{init();ok=true});
(async()=>{let g=null;if(!/webgl/.test(location.hash))try{g=await startGPU()}catch(e){console.info('WebGPU not used:',e.message)}
 if(g){gpu=g;stats.engine='webgpu'}else{startGL();stats.engine='webgl';$('mode').hidden=true}tally();
 new ResizeObserver(size).observe($('stage'));size();requestAnimationFrame(n=>{prev=n;requestAnimationFrame(frame)})})();
window.__jelly=()=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,W,H,R,M,holder,pal,z:b.z,power:b.power,lw,lh,cell,...stats,ac:ac&&ac.state,vz:b.vz,cam,view:view(),seen:seen(),fingers:fing.size,turning:turning.size});
// for the tools: window.__cam={yaw,pitch} sets the view
Object.defineProperty(window,'__cam',{configurable:true,get:()=>cam,set:v=>{Object.assign(cam,{vy:0,vp:0,to:null},v)}});
