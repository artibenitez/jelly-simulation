// ---------- physics
// the hand. Hold: the finger is a magnet on the glass and the marble clings under it. Let go standing still: it drops straight down, nothing else. Let go moving: a throw, the way you flicked and into the box, the harder the deeper. A quick tap presses it down, so it bounces
function push3(u,v){const{right:r,up:p}=view();b.vx+=r[0]*u+p[0]*v;b.vy+=r[1]*u+p[1]*v;b.vz+=r[2]*u+p[2]*v;return Math.abs(r[2]*u+p[2]*v)}
// the marble comes out towards you, whichever side of the box you are looking through: that side is the gate. a: its axis, s: which way is in
const AX=['x','y','z'],VX=['vx','vy','vz'],KIND=['wl','wr','wt','wb','zg','zb'];
let gate={a:2,s:1};const pad=[0,0,0,0,0,0]; // pad: room left beside the box for a marble that was hanging outside when the gate changed; it closes softly
const glass=(a,s)=>s>0?(a<2?M:0):[W-M,H-M,BACK][a],depth=()=>(b[AX[gate.a]]-glass(gate.a,gate.s))*gate.s,sideNo=(a,s)=>a*2+(s>0?0:1);
// how far the marble's middle may go at one side. Outside the gate there are no walls on the side you look from, so it can hang under the finger; falling back, this narrows to the opening
function limit(a,s,held,w){const g=glass(a,s);if(a===gate.a)return g+s*(s!==gate.s||(b.in&&!held)?R:held?R:-1e3);
 const o=2*Math.max(0,-depth())/Math.max(.3,w[gate.a]*gate.s)*w[a];return g+s*(R-Math.max(0,o*s)-pad[sideNo(a,s)])}
// the gate is the side that the line from the marble to your eye meets first. A marble already outside keeps its gate until you have turned well past it
function chooseGate(held,w){const now=w[gate.a]*gate.s;if(held&&depth()<0&&now>.35)return;let a=-1,best=now>.35?Math.max(depth(),0)/now*.87:1e9;
 for(let i=0;i<3;i++){const k=Math.abs(w[i]),z=w[i]>0?1:-1;if(k<=.35||i===gate.a&&z===gate.s)continue;const d=Math.max(0,(b[AX[i]]-glass(i,z))*z)/k;if(d<best){best=d;a=i}}if(a<0)return;const s=w[a]>0?1:-1;
 gate={a,s};pad.fill(0);if(held)for(let i=0;i<3;i++)for(const k of[1,-1])if(i!==a||k!==s)pad[sideNo(i,k)]=Math.max(0,(limit(i,k,held,w)-b[AX[i]])*k);b.from=Math.max(0,depth());b.in=depth()>=R-1e-6}
// which way is down. Tipped a little, the box keeps its own floor; tipped far or turned over, the marble falls to whatever is lowest on the screen
function down(u){const k=clamp((.83-u[1])/.38,0,1),t=k*k*(3-2*k),g=[u[0]*t,1-t+u[1]*t,u[2]*t],l=Math.hypot(...g)||1;return g.map(x=>x/l)}
const STILL=130,HOP=640,TIP=3; // finger speed below which letting go is a drop; how hard a tap bounces it; how thick a fingertip is, so that nothing moves before the finger is at the marble's surface
function letGo([x,y],f){const{a,s:i}=gate,A=VX[a],s=Math.hypot(x,y),toy=!(game&&gpu);
 if(f&&f.tap){const d=down(view().up),at=[b.x,b.y,b.z],k=[0,1,2].reduce((m,j)=>Math.abs(d[j])>Math.abs(d[m])?j:m,1),n=d[k]>0?-1:1,L=limit(k,n,false,view().fwd),low=(at[k]-L)*n<R*.35,v=HOP; // on the floor it hops; in the air it is struck down, and the floor sends it back
  [b.vx,b.vy,b.vz]=f.was;b[VX[k]]=low?n*v:-n*v*1.25;b.fz=Math.abs(b.vz);b.sv-=low?5:3;if(low){b[AX[k]]=L;hit(KIND[sideNo(k,n)],v*.55,k===0?-n:0,k===1?-n:0)}return}
 b.vx=b.vy=b.vz=0;b.fz=0;if(s<STILL)return;
 const g=Math.min(5000,toy?s*1.7+350:s*HEFT.up+HEFT.up0)/s,z=Math.min(2600,toy?s*.5+200:s*HEFT.in1+HEFT.in0);push3(x*g,y*g);b[A]+=z*i;b.fz=Math.abs(b.vz)}
Object.assign(b,{fz:0,in:true,out:false,from:REST,stuck:false,gone:0}); // fz: speed towards or away from the front that a throw gave it; in: wholly inside; from: how deep it lay when the hand took it
// while the box turns, a held marble rides along so that it stays under its finger
let rode=null;
function carry(){const V=view(),O=rode;rode=V;if(!O||O===V||holder===null||O.w!==W||O.h!==H)return;const mid=[W/2,H/2,CZ],d=[b.x,b.y,b.z].map((x,i)=>x-O.eye[i]),a=dot3(d,O.fwd),k=a+dot3(mid.map((x,i)=>x-V.eye[i]),V.fwd)-dot3(mid.map((x,i)=>x-O.eye[i]),O.fwd),u=dot3(d,O.right)/a*k,v=dot3(d,O.up)/a*k;[b.x,b.y,b.z]=V.eye.map((x,i)=>x+V.fwd[i]*k+V.right[i]*u+V.up[i]*v)}
// one side of the box. A fresh hit rings and bounces; a held marble pressed against it is silent and still, so nothing buzzes when pinned
let touch=0,touching=0;
function face(i,kind,v,e,nx,ny){const bit=1<<i,was=holder!==null&&touch&bit;touching|=bit;if(was)return 0;hit(kind,kind==='zg'?softly(v):v,nx,ny);return v*e}
function softly(v){return 45+(v-45)*.327} // the front glass answers with half the force of a wall
function step(h,k){// fingers touch the glass; they act on the plane through the marble that faces the viewer. fu,fv: finger on that plane; bu(),bv(): marble
 const V=view(),{eye:E,right:r,up:p,fwd:w}=V,G=down(p),on=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z,bu=()=>on(r,b.x-E[0],b.y-E[1],b.z-E[2]),bv=()=>on(p,b.x-E[0],b.y-E[1],b.z-E[2]);
 const far=on(w,b.x-E[0],b.y-E[1],b.z-E[2]),un=far/V.focal;for(const f of fing.values()){const u=f.u=(f.px+(f.tx-f.px)*k-W/2)*un,v=f.v=(f.py+(f.ty-f.py)*k-H/2)*un;f.x=E[0]+w[0]*far+r[0]*u+p[0]*v;f.y=E[1]+w[1]*far+r[1]*u+p[1]*v;f.z=E[2]+w[2]*far+r[2]*u+p[2]*v}
 // held: the finger is a magnet on the glass. From wherever it lies the marble comes along your line of sight to the inside of the glass, right under the finger, and clings there
 const held=holder!==null&&fing.has(holder);touching=0;for(let i=0;i<6;i++)pad[i]=Math.max(0,pad[i]-1200*h);if(gpu&&(held||b.in))chooseGate(held,w);
 const ga=gate.a,gs=gate.s,gv=VX[ga],was=depth(),wi=Math.max(.3,w[ga]*gs),ez=held?.35:.8+.13*Math.min(1,b.fz/800),e=held?.35:.93;
 if(held){const f=fing.get(holder);b.fz=0;b.lift+=h;const pull=clamp((b.lift-(f.far?.02:.14))*9,0,1),far=Math.max(0,was-R)/wi; // a moment's grace, so that a tap stays a tap
  if(far<1.5&&pull>0&&!b.stuck){b.stuck=true;if(b.gone>8)hit(KIND[sideNo(ga,gs)],b.gone*2.2,ga===0?-gs:0,ga===1?-gs:0)}b.gone=b.stuck?0:Math.max(b.gone,far);
  const go=-Math.min(2800,far*13)*pull,a=(go-on(w,b.vx,b.vy,b.vz))*Math.min(1,40*h);b.vx+=w[0]*a;b.vy+=w[1]*a;b.vz+=w[2]*a;const e=Math.exp(-10*pull*h);f.ou*=e;f.ov*=e}
 else{b.lift=0;b.stuck=false;b.gone=0;b.vz+=HEFT.pull*G[2]*h} // no pull but its weight, the same everywhere
 // one side of the box. Where gravity presses it down it comes to rest instead of ticking, and rolling there is slower
 const wall1=(a,s)=>{const i=sideNo(a,s),L=limit(a,s,held,w),k=AX[a],v=VX[a];if((b[k]-L)*s>=0||!isFinite(L))return;b[k]=L;const u=-b[v]*s,floor=-G[a]*s>.3;if(a===ga&&s===gs&&!b.in){if(u>0)b[v]=0;return}
  if(floor&&u<=55){b[v]=0;touching|=1<<i}else if(u>0)b[v]=s*face(i,KIND[i],u,a===2?ez:e,a===0?-s:0,a===1?-s:0);
  if(floor)for(const o of[0,1,2])if(o!==a)b[VX[o]]*=Math.exp(-(b[v]===0?1.4:.1)*h)};
 // in or out through the gate. The glass is solid from inside once the marble is wholly in, unless a hand is lifting it out
 const through=()=>{let d=depth();if(was<0&&d>=0&&!held)hit('zf',b[gv]*gs,0,0);else if(!held&&d<0&&was>=0&&!b.in){b[AX[ga]]=glass(ga,gs);b[gv]=Math.abs(b[gv])*.7*gs;d=0}
  if(held&&d<0&&!b.out){b.out=true;hit('zo',190,0,0)}else if(d>12)b.out=false;if(held||d>=R)b.in=d>=R-1e-6};
 b.vz=clamp(b.vz,-5200,5200);b.z+=b.vz*h;if(ga===2)through();wall1(2,1);wall1(2,-1);
 if(held){const f=fing.get(holder);push3(((f.u+f.ou-bu())*1500-on(r,b.vx,b.vy,b.vz)*56)*h,((f.v+f.ov-bv())*1500-on(p,b.vx,b.vy,b.vz)*56)*h)}else if(was>=0){b.vx+=HEFT.pull*G[0]*h;b.vy+=HEFT.pull*G[1]*h} // heavier than the jelly: it sinks slowly and lies on the bottom

 const sp=Math.hypot(b.vx,b.vy,b.vz),dr=Math.exp(-(depth()<0?.12:.16+34/(sp+70)+sp*.00005)*h);b.vx*=dr;b.vy*=dr;b.vz*=dr;b.fz=Math.min(5200,b.fz*dr);if(sp>5200){b.vx*=5200/sp;b.vy*=5200/sp;b.vz*=5200/sp}b.x+=b.vx*h;b.y+=b.vy*h;if(ga!==2)through();
 for(const[id,f]of fing){if(id===holder||f.fresh)continue;let du=bu()-f.u,dv=bv()-f.v,d=Math.hypot(du,dv);const old=f.on;f.on=d<R+TIP;if(f.on){if(d<.01){du=0;dv=-1;d=1}const nu=du/d,nv=dv/d,rv=(on(r,b.vx,b.vy,b.vz)-f.vx)*nu+(on(p,b.vx,b.vy,b.vz)-f.vy)*nv,m=R+TIP-(d===1&&dv===-1?0:d);
  b.x+=(r[0]*nu+p[0]*nv)*m;b.y+=(r[1]*nu+p[1]*nv)*m;b.z+=(r[2]*nu+p[2]*nv)*m;if(rv<0){b.fz+=push3(-1.72*rv*nu,-1.72*rv*nv);if(!old)hit('stick',-rv,-r[0]*nu-p[0]*nv,-r[1]*nu-p[1]*nv)}}}
 hoopStep(h,held);b.z=clamp(b.z,limit(2,1,held,w),limit(2,-1,held,w));for(const a of[0,1]){wall1(a,1);wall1(a,-1)}
 touch=touching;
 b.sv+=(-b.s*1100-b.sv*19)*h;b.s=clamp(b.s+b.sv*h,-.2,.13);
 // the marble turns as it travels
 const wx=-b.vy/R*.42+.10,wy=b.vx/R*.42+.16,[a,x,y,z]=q,hh=h/2;q=[a-(x*wx+y*wy)*hh,x+(a*wx-z*wy)*hh,y+(a*wy+z*wx)*hh,z+(x*wy-y*wx)*hh];const l=Math.hypot(...q);q=q.map(v=>v/l)}
function jelly(h){if(!gpu)for(let i=0;i<P.length;i++){const p=P[i],mote=i<NM;if(!mote&&p.l<=0)continue;
  const push=(px,py,vx,vy,r,s)=>{const dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);if(d<r){const z=(1-d/r)**2*s;p.vx+=vx*z*h;p.vy+=vy*z*h;if(d<R*1.04&&r>R*2){p.vx+=dx/(d+1)*900*h;p.vy+=dy/(d+1)*900*h}}};
  push(lie().x,lie().y,b.vx,b.vy,R*3,8);for(const f of fing.values())push(f.x,f.y,f.vx,f.vy,F*4,5);
  if(mote){const hx=M+p.hx*(W-2*M)+Math.sin(t*.3+p.k*40)*14,hy=M+p.hy*(H-2*M)+Math.cos(t*.23+p.k*70)*18;p.vx+=(hx-p.x)*5*h;p.vy+=(hy-p.y)*5*h}else p.l-=h;
  const d=Math.exp(-(mote?2:3)*h);p.vx*=d;p.vy*=d;p.x=clamp(p.x+p.vx*h,M+3,W-M-3);p.y=clamp(p.y+p.vy*h,M+3,H-M-3)}
 const ws=Math.max(1,Math.round(h*180)); // the same small step at any refresh rate
 for(const w of wall)for(let s=0;s<ws;s++){const z=h/ws;for(let i=1;i<N-1;i++)w.w[i]+=((w.d[i-1]+w.d[i+1]-2*w.d[i])*4200-w.d[i]*380-w.w[i]*7)*z;for(let i=1;i<N-1;i++)w.d[i]=clamp(w.d[i]+w.w[i]*z,-22,17)}}

