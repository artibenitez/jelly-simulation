// ---------- the finger in the garden: it touches the skin of a thick fluid, and the fluid carries what it does to the koi. Only 90-input.js starts anything here, and only in the garden; anywhere else both lists are empty and stirAt gives nothing
// ONE LAW, gentle or hard. Whatever pushes the fluid is a ball of it that moves: p where, v how fast (points a second of the world), r how big. Around it the fluid moves too, less and less with distance: v / (1 + d^2/r^2)^1.5, the far flow of any push in a fluid that cannot be squeezed (it dies as the cube of the distance)
// - a finger on the skin drags such a ball along, as fast as the finger goes. - lifted, it lets go of it, and what it had goes on by itself, the way a marble would be thrown: along your line of sight, on past the finger the way the flick went. Still finger: nothing to let go of. Hard flick: a real push into the depth
// - a ball on its own takes more and more fluid along, so it grows, and as what it carries stays the same it slows by the cube of its size; and the fluid's thickness (HEFT.thick, the marble's own number) eats the rest
const STIR={r:60,grows:.12,skin:30,press:200,most:3000,calls:260,fear:[90,600],haste:[250,1300]}; // skin: how deep the finger's ball lies; press: the little push of a touch coming down; calls: how far a quiet finger is felt; fear: the speed of the fluid that begins to frighten a fish (about twice its own), and that makes it bolt; haste: a finger this quick calls nobody
const dabs=new Map(),puffs=[]; // dabs: the fingers on the skin, {p,v,x,y,down,on,log}: on: 0 to 1, how long and quietly it has lain there, for the koi and for the look of the dent
const smooth3=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const skinAt=(x,y)=>{const k=1+STIR.skin/EYE;return[W/2+(x-W/2)*k,H/2+(y-H/2)*k,STIR.skin]}; // the spot a little under the glass that is seen there
function puff(p,v){const s=Math.hypot(...v);if(s<20)return;const m=Math.min(1,STIR.most/s);puffs.push({p:[...p],v:v.map(x=>x*m),r:STIR.r});if(puffs.length>8)puffs.shift()}
function dabDown(e){const q=at(e),p=skinAt(q[0],q[1]);dabs.set(e.pointerId,{p,v:[0,0,0],x:q[0],y:q[1],down:true,on:0,log:[[e.timeStamp,...q]]});puff(p,[0,0,STIR.press])}
function dabMove(e){const f=dabs.get(e.pointerId);if(!f||!f.down)return;const q=at(e);f.x=q[0];f.y=q[1];f.log.push([e.timeStamp,...q]);if(f.log.length>40)f.log.shift()}
function dabUp(e,gone){const f=dabs.get(e.pointerId);if(!f||!f.down)return;f.down=false;const z=gone?[0,0]:lift(f.log,e.timeStamp),s=Math.hypot(...z);if(s<20)return;
 const V=view(),{d}=rayAt(f.x,f.y),l=Math.hypot(...d),k=Math.min(FLICK.most,Math.max(0,s-FLICK.from)*FLICK.on)/V.focal/s,w=d.map((x,i)=>x/l+(V.right[i]*z[0]+V.up[i]*z[1])*k),n=Math.hypot(...w);puff(skinAt(f.x,f.y),w.map(x=>x/n*s/zoom/PACE))}
function stirClear(){dabs.clear();puffs.length=0}
// once a picture, dt: the world's time, real: yours
function stirStep(dt,real){if(!dabs.size&&!puffs.length||!(dt>0))return;
 for(const[id,f]of dabs){const to=skinAt(f.x,f.y),k=1-Math.exp(-real*40);for(let i=0;i<3;i++){const u=(to[i]-f.p[i])/dt;f.v[i]+=((f.down?u:0)-f.v[i])*k;f.p[i]=to[i]}
  const s=Math.hypot(...f.v);if(s>STIR.most)f.v=f.v.map(x=>x*STIR.most/s);const quiet=1-smooth3(...STIR.haste,s);f.on+=((f.down?quiet:0)-f.on)*(1-Math.exp(-real*(f.down?quiet<f.on?12:1.6:.9)));if(!f.down&&f.on<.02)dabs.delete(id)}
 for(let i=puffs.length;i--;){const o=puffs[i],n=Math.ceil(dt*240),h=dt/n;o.q=[...o.p];o.w=[...o.v];for(let j=0;j<n;j++){const s=Math.hypot(...o.v),r=o.r+STIR.grows*s*h,k=(o.r/r)**3*Math.exp(-HEFT.thick*h);for(let a=0;a<3;a++){o.p[a]+=o.v[a]*h;o.v[a]*=k}o.r=r}
  if(Math.hypot(...o.v)<12||o.p[2]>BACK+o.r)puffs.splice(i,1)}}
// what a fish feels at a place. push: how fast and which way the fluid moves there; alarm: 0 it does not care, 1 it bolts, by that speed alone; call: 0 to 1, how much a quiet finger is felt there; at: the place of what it feels most, to flee from if alarmed, to come to if called (null: nothing is felt)
const NOTHING=Object.freeze({push:Object.freeze([0,0,0]),alarm:0,call:0,at:null});
function stirAt(x,y,z){if(!dabs.size&&!puffs.length)return NOTHING;const push=[0,0,0];let most=0,call=0,from=null,to=null;
 const feel=o=>{let v=o.v,a=x-o.p[0],b=y-o.p[1],c=z-o.p[2];if(o.q){const l=o.q.map((e,i)=>e-o.p[i]),k=clamp((a*l[0]+b*l[1]+c*l[2])/(l[0]**2+l[1]**2+l[2]**2+1e-9),0,1);a-=l[0]*k;b-=l[1]*k;c-=l[2]*k;v=v.map((e,i)=>e+(o.w[i]-e)*k)} // from the way it went since the last picture, so that none slips by between two
  const q=1+(a*a+b*b+c*c)/(o.r||STIR.r)**2,k=1/(q*Math.sqrt(q)),s=k*Math.hypot(...v);for(let i=0;i<3;i++)push[i]+=v[i]*k;if(s>most){most=s;from=o.p}};
 for(const o of puffs)feel(o);for(const f of dabs.values()){feel(f);const d=Math.hypot(x-f.p[0],y-f.p[1],z-f.p[2]),s=f.on/(1+(d/STIR.calls)**2);if(s>call){call=s;to=f.p}}
 const alarm=smooth3(...STIR.fear,Math.hypot(...push));call*=1-alarm;return{push,alarm,call,at:alarm>.05?from:to}}
// the same balls for the fluid that is drawn (65-fluid3d.js), the four strongest: what you see there is what the koi feel. Its balls are soft ones, .56 as wide for the same reach
const stirring=()=>[...puffs,...[...dabs.values()].filter(f=>Math.hypot(...f.v)>15)].map(o=>({x:o.p[0],y:o.p[1],z:o.p[2],vx:o.v[0],vy:o.v[1],vz:o.v[2],r:(o.r||STIR.r)*.56,s:Math.hypot(...o.v)})).sort((a,b)=>b.s-a.s).slice(0,4);
