// ---------- fingers, keys, sound button
const at=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},hide=()=>hid=true;
c.addEventListener('pointerdown',e=>{e.preventDefault();wake();hide();const[x,y]=at(e);try{c.setPointerCapture(e.pointerId)}catch(_){}fing.set(e.pointerId,{x,y,px:x,py:y,tx:x,ty:y,vx:0,vy:0,ox:0,oy:0,up:false,log:[[e.timeStamp,x,y]]});const m=seen(),f=fing.get(e.pointerId);f.x=W/2+(x-W/2)/sc(b.z);f.y=H/2+(y-H/2)/sc(b.z);f.ox=b.x-f.x;f.oy=b.y-f.y;if(holder===null&&Math.hypot(m.x-x,m.y-y)<Math.max(30,m.r*1.2))holder=e.pointerId});
c.addEventListener('pointermove',e=>{const f=fing.get(e.pointerId);if(!f||f.up)return;[f.tx,f.ty]=at(e);f.log.push([e.timeStamp,f.tx,f.ty]);if(f.log.length>12)f.log.shift()});
const end=e=>{const f=fing.get(e.pointerId);if(f&&!f.up){f.up=true;const L=f.log,z=L[L.length-1],a=L.find(p=>z[0]-p[0]<=90)||z,d=(z[0]-a[0])/1000;f.go=e.timeStamp-z[0]<80&&d>.004?[(z[1]-a[1])/d,(z[2]-a[2])/d]:[0,0]}wake()};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',e=>{const f=fing.get(e.pointerId);if(f){f.up=true;f.go=[0,0]}});addEventListener('touchend',wake);addEventListener('contextmenu',e=>e.preventDefault());c.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
c.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k){e.preventDefault();wake();hide();b.vx+=k[0]*620;b.vy+=k[1]*620}});
document.addEventListener('visibilitychange',()=>{prev=performance.now();if(document.hidden){fing.clear();holder=null}});
c.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});c.addEventListener('webglcontextrestored',()=>{init();ok=true});
(async()=>{let g=null;if(!/webgl/.test(location.hash))try{g=await startGPU()}catch(e){console.info('WebGPU not used:',e.message)}
 if(g){gpu=g;stats.engine='webgpu'}else{startGL();stats.engine='webgl'}
 new ResizeObserver(size).observe($('stage'));size();requestAnimationFrame(n=>{prev=n;requestAnimationFrame(frame)})})();
window.__jelly=()=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,W,H,R,M,holder,pal,z:b.z,lift:b.lift,lw,lh,cell,...stats,ac:ac&&ac.state});
