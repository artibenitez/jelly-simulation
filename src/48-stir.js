// ---------- what the koi of the garden feel: your finger on the water, and the marble. A finger on the water moves nothing that is drawn, neither skin nor pads; it reaches their minds alone. Only 90-input.js starts anything here, and only in the garden; in the gauntlet stirAt gives nothing
// ONE LAW, gentle or hard. Whatever pushes the fluid is a ball of it that moves: p where, v how fast (points a second of the world), r how big. Around it the fluid moves too, less and less with distance: v / (1 + d^2/r^2)^1.5, the far flow of any push in a fluid that cannot be squeezed (it dies as the cube of the distance)
// - a finger on the water drags such a ball along, as fast as the finger goes. - lifted, it lets go of it, and what it had goes on by itself, the way a marble would be thrown: along your line of sight, on past the finger the way the flick went. Still finger: nothing to let go of. Hard flick: a real push into the depth
// - a ball on its own takes more and more fluid along, so it grows, and as what it carries stays the same it slows by the cube of its size; and the fluid's thickness (HEFT.thick, the marble's own number) eats the rest
// - the marble is such a ball too, as big as it is with the fluid that clings to it, half as wide again: one that flies close by, and hard, frightens; one that lies, is held or comes back to your hand does not. It is never a call
const STIR={r:60,grows:.12,skin:30,press:200,most:3000,calls:260,fear:[90,600],haste:[250,1300]}; // skin: how deep the finger's ball lies; press: the little push of a touch coming down; calls: how far a quiet finger is felt; fear: the speed of the fluid that begins to frighten a fish (about twice its own), and that makes it bolt; haste: a finger this quick calls nobody
// - TAPS. A finger that taps fast comes down fast: more than 'calm' taps a second in about one place and each pushes harder, by (rate / calm)^1.5; the balls add up, and that alone frightens. Soft taps push no harder than any touch, and their rings, one after another, call the koi as at feeding: a spot remembers them, more surely with each, and forgets in a few seconds
const TAPS={calm:3,wild:[3.5,7],near:90,short:350,learn:[.2,.2,.7],keep:5,most:10}; // wild: taps a second that begin to call less, and that call nobody; near: how far apart taps are still in one place; short: ms, longer is a finger that rests; learn: what the first tap leaves, what each later one leaves more, at most; keep: seconds
const spots=[]; // {p,on,n,rate,last}: where it was tapped, how much it calls, soft taps so far, taps a second, when the last came
const spotAt=p=>spots.find(o=>Math.hypot(o.p[0]-p[0],o.p[1]-p[1])<TAPS.near);
// a finger comes down: how fast do they come here? One quick pair is not yet drumming
function knock(p,now){let o=spotAt(p);if(!o){o={p:[...p],on:0,n:0,rate:0,last:now};spots.push(o);if(spots.length>6)spots.shift()}else{o.rate+=(Math.min(TAPS.most,1000/Math.max(1,now-o.last))-o.rate)*.5;o.last=now;for(let i=0;i<2;i++)o.p[i]+=(p[i]-o.p[i])*.4;o.on*=1-smooth3(...TAPS.wild,o.rate)}return Math.max(1,o.rate/TAPS.calm)**1.5}
// it has been a tap: its ring arrives
function ring(p){const o=spotAt(p);if(!o)return;const soft=1-smooth3(...TAPS.wild,o.rate),[a,b,m]=TAPS.learn;o.on+=(1-o.on)*Math.min(m,a+b*o.n)*soft;o.n=soft>.5?o.n+1:0}
const dabs=new Map(),puffs=[]; // dabs: the fingers on the skin, {p,v,x,y,down,on,log}: on: 0 to 1, how long and quietly it has lain there, for the koi
const smooth3=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const skinAt=(x,y)=>{const k=1+STIR.skin/EYE;return[W/2+(x-W/2)*k,H/2+(y-H/2)*k,STIR.skin]}; // the spot a little under the glass that is seen there
function puff(p,v){const s=Math.hypot(...v);if(s<20)return;const m=Math.min(1,STIR.most/s);puffs.push({p:[...p],v:v.map(x=>x*m),r:STIR.r});if(puffs.length>8)puffs.shift()}
function dabDown(e){const q=at(e),p=skinAt(q[0],q[1]);dabs.set(e.pointerId,{p,v:[0,0,0],x:q[0],y:q[1],down:true,on:0,log:[[e.timeStamp,...q]]});puff(p,[0,0,STIR.press*knock(p,e.timeStamp)])}
function dabMove(e){const f=dabs.get(e.pointerId);if(!f||!f.down)return;const q=at(e);f.x=q[0];f.y=q[1];f.log.push([e.timeStamp,...q]);if(f.log.length>40)f.log.shift()}
function dabUp(e,gone){const f=dabs.get(e.pointerId);if(!f||!f.down)return;f.down=false;const z=gone?[0,0]:lift(f.log,e.timeStamp),s=Math.hypot(...z),L=f.log,far=Math.max(...L.map(q=>Math.hypot(q[3]-L[0][3],q[4]-L[0][4])));if(!gone&&s<FLICK.from&&far<=MOVED&&e.timeStamp-L[0][0]<TAPS.short)ring(f.p);else for(const o of spots)o.on*=1-smooth3(...STIR.haste,s);if(s<20)return;
 const V=view(),{d}=rayAt(f.x,f.y),l=Math.hypot(...d),k=Math.min(FLICK.most,Math.max(0,s-FLICK.from)*FLICK.on)/V.focal/s,w=d.map((x,i)=>x/l+(V.right[i]*z[0]+V.up[i]*z[1])*k),n=Math.hypot(...w);puff(skinAt(f.x,f.y),w.map(x=>x/n*s/zoom/PACE))}
function stirClear(){dabs.clear();puffs.length=spots.length=0}
// the marble's way since the last picture; null when nothing in the garden could feel it
let flown=null,wild=false,thrownAt=null; // wild: it was thrown, and no hand has called it back since. On its way to your finger it frightens nobody
function stirBall(){const p=[b.x,b.y,b.z],v=[b.vx,b.vy,b.vz];if(holder!==null||b.call)wild=false;else if(b.thrown!==thrownAt)wild=thrownAt!==null;thrownAt=b.thrown;flown=inGarden()&&wild?{p,v,q:flown?flown.p:p,w:flown?flown.v:v,r:R*1.5,fast:Math.max(Math.hypot(...v),flown?Math.hypot(...flown.v):0)>STIR.fear[0]}:null}
// once a picture, dt: the world's time, real: yours
function stirStep(dt,real){stirBall();if(!dabs.size&&!puffs.length&&!spots.length||!(dt>0))return;
 for(let i=spots.length;i--;){const o=spots[i];o.on*=Math.exp(-real/TAPS.keep);if(o.on<.04&&performance.now()-o.last>1500)spots.splice(i,1)}
 for(const[id,f]of dabs){const to=skinAt(f.x,f.y),k=1-Math.exp(-real*40);for(let i=0;i<3;i++){const u=(to[i]-f.p[i])/dt;f.v[i]+=((f.down?u:0)-f.v[i])*k;f.p[i]=to[i]}
  const s=Math.hypot(...f.v);if(s>STIR.most)f.v=f.v.map(x=>x*STIR.most/s);const quiet=1-smooth3(...STIR.haste,s);f.on+=((f.down?quiet:0)-f.on)*(1-Math.exp(-real*(f.down?quiet<f.on?12:1.6:.9)));if(!f.down&&f.on<.02)dabs.delete(id)}
 for(let i=puffs.length;i--;){const o=puffs[i],n=Math.ceil(dt*240),h=dt/n;o.q=[...o.p];o.w=[...o.v];for(let j=0;j<n;j++){const s=Math.hypot(...o.v),r=o.r+STIR.grows*s*h,k=(o.r/r)**3*Math.exp(-HEFT.thick*h);for(let a=0;a<3;a++){o.p[a]+=o.v[a]*h;o.v[a]*=k}o.r=r}
  if(Math.hypot(...o.v)<12||o.p[2]>BACK+o.r)puffs.splice(i,1)}}
// what a fish feels at a place. push: how fast and which way the fluid moves there; alarm: 0 it does not care, 1 it bolts, by that speed alone; call: 0 to 1, how much a quiet finger, or a place softly tapped, is felt there; at: the place of what it feels most, to flee from if alarmed, to come to if called (null: nothing is felt)
const NOTHING=Object.freeze({push:Object.freeze([0,0,0]),alarm:0,call:0,at:null});
function stirAt(x,y,z){const ball=flown&&flown.fast;if(!dabs.size&&!puffs.length&&!spots.length&&!ball)return NOTHING;const push=[0,0,0];let most=0,call=0,from=null,to=null;
 const feel=o=>{let v=o.v,a=x-o.p[0],b=y-o.p[1],c=z-o.p[2];if(o.q){const l=o.q.map((e,i)=>e-o.p[i]),k=clamp((a*l[0]+b*l[1]+c*l[2])/(l[0]**2+l[1]**2+l[2]**2+1e-9),0,1);a-=l[0]*k;b-=l[1]*k;c-=l[2]*k;v=v.map((e,i)=>e+(o.w[i]-e)*k)} // from the way it went since the last picture, so that none slips by between two
  const q=1+(a*a+b*b+c*c)/(o.r||STIR.r)**2,k=1/(q*Math.sqrt(q)),s=k*Math.hypot(...v);for(let i=0;i<3;i++)push[i]+=v[i]*k;if(s>most){most=s;from=o.p}},hear=f=>{const s=f.on/(1+(Math.hypot(x-f.p[0],y-f.p[1],z-f.p[2])/STIR.calls)**2);if(s>call){call=s;to=f.p}};
 if(ball)feel(flown);for(const o of puffs)feel(o);for(const f of dabs.values()){feel(f);hear(f)}for(const f of spots)hear(f);
 const alarm=smooth3(...STIR.fear,Math.hypot(...push));call*=1-alarm;return{push,alarm,call,at:alarm>.05?from:to}}
