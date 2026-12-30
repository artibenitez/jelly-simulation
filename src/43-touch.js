// ---------- the finger in the garden, a stand-in: 90-input.js and 65-fluid3d.js (John) take its place, with the same two questions for the koi
// TOUCH: the fingers on the surface: x, y in the world, at the glass; v: how fast, points of the world a second; slow: seconds it has been there without haste; gone: seconds since it was lifted
// stirAt(x,y,z): how fast the fluid moves there, points of the world a second, as the fingers have just moved it
const TOUCH=new Map();
function touchDown(id,x,y,now){let was=0;for(const[k,o]of TOUCH)if(o.up&&Math.hypot(o.x-x,o.y-y)<50){was=o.slow;TOUCH.delete(k)} // soft taps on one spot are one quiet hand, as when one feeds them
 TOUCH.set(id,{x,y,v:0,slow:was,gone:0,up:false,log:[[now,x,y]]})}
function touchMove(id,x,y,now){const f=TOUCH.get(id);if(!f||f.up)return;f.log.push([now,x,y]);while(f.log.length>2&&now-f.log[0][0]>60)f.log.shift();const a=f.log[0];f.x=x;f.y=y;f.v=Math.max(f.v,Math.hypot(x-a[1],y-a[2])/Math.max(.016,(now-a[0])/1000))}
const touchUp=id=>{const f=TOUCH.get(id);if(f)f.up=true};
function touchStep(h){for(const[id,f]of TOUCH){f.v*=Math.exp(-h/.14);f.slow=f.v<260?f.slow+h:0;if(f.up&&(f.gone+=h)>2)TOUCH.delete(id)}}
const stirAt=(x,y,z)=>{let s=0;for(const f of TOUCH.values())s=Math.max(s,f.v*.5/(1+((x-f.x)**2+(y-f.y)**2+z*z)/8100));return s};
{const here=()=>TURN.show==='garden'&&!boxAway();c.addEventListener('pointerdown',e=>{if(here()&&e.button<=0){const p=at(e);touchDown(e.pointerId,p[0],p[1],e.timeStamp);try{c.setPointerCapture(e.pointerId)}catch(_){}}});
 c.addEventListener('pointermove',e=>{const p=at(e);touchMove(e.pointerId,p[0],p[1],e.timeStamp)});for(const k of['pointerup','pointercancel'])c.addEventListener(k,e=>touchUp(e.pointerId))}
