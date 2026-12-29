
// ---------- fingers, keys. The marble within reach is grabbed at once. From farther off a finger held still, anywhere, calls it back. While one finger holds it, no other counts; nothing else a finger does touches it
// where a finger is: the point of the picture that is seen under it, then the point of the screen itself
const at=e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return[...seenAt(x,y),x,y]},hide=()=>hid=true;
const GRACE=45,MOVED=12,GRAB=64,CALL=150; // GRAB: how far beside a marble within reach a finger may land, in points of the screen; CALL: ms a finger must lie still to call it. A hand is as big on every screen: all of it counts in points of the screen, not of the world
const inReach=()=>b.z<REACH&&b.vz<250,onMarble=(sx,sy)=>{const m=seen(),[x,y]=shown(m.x,m.y);return inReach()&&Math.hypot(x-sx,y-sy)<Math.max(GRAB,m.r*zoom+30)}; // one that is flying off is out of your hands
// the power ring: close round the marble for a mouse, but clear of a fingertip, which hides about 35 points around it. It opens out of the marble as the power comes
const TIPS=42;function ringAt(){const r=seen().r+9,f=fing.get(holder);if(!f||!f.touch)return r;const k=Math.min(1,b.power*6);return r+Math.max(0,TIPS/zoom-r)*k*(2-k)}
function hand(id,o){const L=o.log,z=L[L.length-1],a=[...L].reverse().find(p=>z[0]-p[0]>=16)||z;
 const f={x:0,y:0,z:0,u:0,v:0,px:a[1],py:a[2],tx:z[1],ty:z[2],vx:0,vy:0,up:false,born:o.born,near:o.near,far:false,touch:o.touch,fresh:o.touch,was:[b.vx,b.vy,b.vz],log:L};
 fing.set(id,f);if(holder===null&&o.near)take(id)}
function take(id){holder=id;for(const k of[...fing.keys()])if(k!==id)fing.delete(k)} // a palm that lay there already lets go of the marble, for good
// a single finger that has lain still for a moment calls the marble. A swipe does not, nor does a palm
function settle(){const n=performance.now();for(const[id,f]of fing){if(f.fresh&&n-f.born>=GRACE)f.fresh=false;if(holder===null&&fing.size===1&&!f.up&&n-f.born>=CALL){const L=f.log,z=L[L.length-1],a=[...L].reverse().find(p=>n-p[0]>=100)||L[0];if(Math.hypot(z[3]-a[3],z[4]-a[4])<MOVED){f.was=null;f.path=null;take(id)}}}}
const held=()=>holder!==null&&fing.has(holder)&&!fing.get(holder).up,still=()=>{b.spin=b.vx=b.vy=b.vz=0},drop=id=>{fing.delete(id);if(holder===id){holder=null;still()}},clear=()=>{if(holder!==null)still();fing.clear();holder=null};
c.addEventListener('pointerdown',e=>{e.preventDefault();const touch=e.pointerType==='touch';if(e.button>0)return;wake();hide();const id=e.pointerId,p=at(e),now=performance.now();drop(id);if(held())return; // a second finger or a palm beside a hand that holds: as if it were not there, until it is lifted
 try{c.setPointerCapture(id)}catch(_){}
 hand(id,{born:now,touch,near:onMarble(p[2],p[3]),log:[[e.timeStamp,...p]]})});
c.addEventListener('pointermove',e=>{const id=e.pointerId,p=at(e),f=fing.get(id);
 if(!f||f.up)return;[f.tx,f.ty]=p;if(Math.hypot(p[2]-f.log[0][3],p[3]-f.log[0][4])>MOVED){f.fresh=false;f.far=true}if(id===holder)wind(f,p[2],p[3]);f.log.push([e.timeStamp,...p]);if(f.log.length>40)f.log.shift();if(e.pointerType==='mouse'&&!(e.buttons&1))end(e)});
// how fast the finger was going when it left, in points of the screen a second and the way it goes in the picture. A lift that comes late, after the last move, counts for less and less: by then the finger had stopped
function lift(L,now){const z=L[L.length-1],a=L.find(p=>z[0]-p[0]<=90)||z,d=(z[0]-a[0])/1000,fresh=clamp((190-(now-z[0]))/110,0,1);if(d<.004||!fresh)return[0,0];
 // wound up, it may be let go in the middle of a circle: that is spin, not aim. Only the last 70 points count, and only as far as they run straight
 let line=1;if(Math.abs(b.spin)>.02){let way=0,turn=0,old=null,e=z;for(let i=L.length-2;i>=0&&way<70;i--){const x=e[3]-L[i][3],y=e[4]-L[i][4],l=Math.hypot(x,y);if(l<3)continue;const g=Math.atan2(y,x);if(old!==null)turn+=Math.atan2(Math.sin(g-old),Math.cos(g-old));old=g;way+=l;e=L[i]}line=clamp((.8-Math.abs(turn))/.4,0,1)}
 return[(z[3]-a[3])/d*fresh*line,(z[4]-a[4])/d*fresh*line]}
const end=e=>{const id=e.pointerId,f=fing.get(id);if(f&&!f.up){f.up=true;f.shot=b.shot||0; /* what the ring showed when the finger left */f.go=lift(f.log,e.timeStamp)}wake()};c.addEventListener('pointerup',end);
// a touch taken away by the phone in the middle of a flick is that flick; otherwise what it held is simply let go
c.addEventListener('pointercancel',e=>{const f=fing.get(e.pointerId);if(f&&!f.up&&e.pointerId===holder&&Math.hypot(...lift(f.log,e.timeStamp))>FLICK.from*2)end(e);else drop(e.pointerId)});c.addEventListener('lostpointercapture',e=>{const f=fing.get(e.pointerId);if(!f||!f.up)drop(e.pointerId)});
addEventListener('touchend',wake);addEventListener('contextmenu',e=>e.preventDefault());addEventListener('gesturestart',e=>e.preventDefault());c.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
// the keys and VoiceOver: a throw that way, or, when it is out of reach, back to the glass with just the speed that the jelly eats up on the way
const nudge=(x,y)=>{if(holder!==null)return;b.spin=b.curve=0;if(b.z>REACH){b.vx=b.vy=0;b.vz=-(Math.exp(HEFT.form*(b.z-R))-1)*HEFT.thick/HEFT.form;return}const m=seen();letGo([x*1300,y*1300],{shot:0,tx:m.x,ty:m.y})};
c.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k){e.preventDefault();wake();hide();nudge(...k)}});
// for the band only: four fingers at once (not while the marble is held: that is a palm), or the F key, shows how the machine is doing; again hides it
{let box=null;const show=()=>{if(box){box.remove();box=null;return}box=document.createElement('pre');box.style.cssText='position:absolute;left:50%;top:6%;transform:translateX(-50%);margin:0;padding:8px 10px;background:#000a;color:#9fb0ff;font:12px/1.4 ui-monospace,monospace;pointer-events:none;z-index:9';$('stage').append(box);
  const me=box;let n=stats.drawn,seenN=n,t0=performance.now(),was=t0,worst=0;const tick=now=>{if(box!==me)return;requestAnimationFrame(tick);if(stats.drawn!==seenN){seenN=stats.drawn;worst=Math.max(worst,now-was);was=now}if(now-t0<1000)return;
   box.textContent=`${Math.round((stats.drawn-n)*1000/(now-t0))} frames/s  worst ${Math.round(worst)} ms\n${stats.engine}  step ${rung} of ${LAST}\nchip ${stats.chip>=0?stats.chip.toFixed(1):'-'} ms  ${Math.round(lw*sscale)}x${Math.round(lh*sscale)}`;n=stats.drawn;worst=0;t0=now};requestAnimationFrame(tick)};
 const on=new Set();c.addEventListener('pointerdown',e=>{on.add(e.pointerId);if(on.size===4&&!held())show()});for(const k of['pointerup','pointercancel'])c.addEventListener(k,e=>on.delete(e.pointerId));addEventListener('keydown',e=>{if(e.key==='f'&&!e.metaKey&&!e.ctrlKey)show()})}
document.addEventListener('visibilitychange',()=>{prev=performance.now();if(document.hidden)clear()});
// for VoiceOver: buttons that are read out but never seen, and never in the way of a finger or the Tab key
c.setAttribute('aria-label','A glass marble floating in a box of jelly. Flick it to throw it into the box. Hold to call it back to the glass and gather strength, aim, and let go to throw. Circle first and it curves. The arrow keys throw it and call it back too.');
{const g=document.createElement('div');g.setAttribute('role','group');g.setAttribute('aria-label','Marble');g.style.cssText='position:absolute;left:50%;top:50%;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);pointer-events:none';
 for(const[n,f]of[['Throw the marble',()=>nudge(0,-1)],['Throw the marble left',()=>nudge(-1,0)],['Throw the marble right',()=>nudge(1,0)]]){const a=document.createElement('button');a.type='button';a.tabIndex=-1;a.setAttribute('aria-label',n);a.addEventListener('click',()=>{wake();hide();f()});g.append(a)}$('stage').append(g)}
c.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});c.addEventListener('webglcontextrestored',()=>{init();ok=true});
(async()=>{let g=null;if(!/webgl/.test(location.hash))try{g=await startGPU()}catch(e){console.info('WebGPU not used:',e.message)}
 if(g){gpu=g;stats.engine='webgpu'}else{startGL();stats.engine='webgl';$('mode').hidden=true}tally();
 new ResizeObserver(size).observe($('stage'));size();requestAnimationFrame(n=>{prev=n;requestAnimationFrame(frame)})})();
window.__jelly=()=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,W,H,R,M,holder,pal,z:b.z,power:b.power,lw,lh,cell,...stats,ac:ac&&ac.state,vz:b.vz,view:view(),seen:seen(),fingers:fing.size});
