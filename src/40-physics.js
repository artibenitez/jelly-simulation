// ---------- physics: a glass marble in a closed glass box of thick jelly. Six rules, and nothing else moves it
// 1. Weight. The jelly bears most of it, so it sinks slowly: HEFT.pull, the same everywhere, towards the floor
// 2. Drag, against the jelly around it: a = -(thick + form * speed) * speed. Stokes drag when it is slow, the push of the jelly in front when it is fast; alike in every direction. A moving finger stirs the jelly, and the jelly takes the marble along
// 3. Walls are flat (only their look is curved) and give back a little less than they get, less still when it comes slowly: the jelly squeezed out between them eats a slow hit whole (Joseph et al. 2001, restitution against Stokes number)
// 4. The hand. The finger is a magnet on the glass: the marble comes to the inside of the glass right under it. The longer the hold, the stronger the throw
// 5. A throw flies along your line of sight: to what the finger points at, straight on the screen. A flick turns it that way
// 6. A tap is a poke: it bounces away from the finger, straight through its middle from the spot that was touched, and off whatever it lies against. Nothing is random
const SPRING=1.25;const AX=['x','y','z'],VX=['vx','vy','vz'],KIND=['wl','wr','wt','wb','zg','zb'],POKE=480,TIP=3,CHARGE=1.25,THROW={min:600,max:4600},WALL={back:.80,eats:26};
Object.assign(b,{power:0,hold:0,far:0});
const glass=(a,s)=>s>0?(a<2?M:0):[W-M,H-M,BACK][a],sideNo=(a,s)=>a*2+(s>0?0:1),limit=(a,s)=>glass(a,s)+s*R; // a: axis, s: which way is in; how far the marble's middle may go there
function push3(u,v){const{right:r,up:p}=view();b.vx+=r[0]*u+p[0]*v;b.vy+=r[1]*u+p[1]*v;b.vz+=r[2]*u+p[2]*v} // a push in the plane that faces you
function softly(v){return 45+(v-45)*.327} // the front glass sounds half as hard as a wall
// which way is down. Tipped a little, the box keeps its own floor; tipped far or turned over, the marble falls to whatever is lowest on the screen
function down(u){const k=clamp((.83-u[1])/.38,0,1),t=k*k*(3-2*k),g=[u[0]*t,1-t+u[1]*t,u[2]*t],l=Math.hypot(...g)||1;return g.map(x=>x/l)}
// the point inside the glass that lies under a finger, for the side of the box it is over; and the line of sight through it
function under(tx,ty){const{o,d}=rayAt(tx,ty),w=view().fwd;let best=null,err=1e9,side=5;for(let a=0;a<3;a++){if(Math.abs(w[a])<.12||Math.abs(d[a])<1e-6)continue;const s=w[a]>0?1:-1,L=limit(a,s),t=(L-o[a])/d[a];if(t<=0)continue;
  const q=o.map((x,i)=>i===a?L:clamp(x+d[i]*t,limit(i,1),limit(i,-1))),p=project(q),e=Math.hypot(p.x-tx,p.y-ty);if(e<err-.01){err=e;best=q;side=sideNo(a,s)}}
 const l=Math.hypot(...d);return{at:best||[b.x,b.y,b.z],ray:d.map(x=>x/l),side}}
const arm=q=>THROW.min*(THROW.max/THROW.min)**q; // how fast a throw of this power leaves
// letting go of the marble: v is the finger's speed, in points of the screen a second
function letGo([x,y],f){const s=Math.hypot(x,y),V=view();
 if(f.tap){const[ox,oy]=f.spot,{ray}=under(f.log[0][1],f.log[0][2]),c=Math.sqrt(Math.max(0,1-ox*ox-oy*oy)),n=[0,1,2].map(i=>ray[i]*c-V.right[i]*ox-V.up[i]*oy),l=Math.hypot(...n)||1; // the marble is a ball: the spot tells which way its surface faces
  [b.vx,b.vy,b.vz]=n.map((x,i)=>x/l*POKE+f.was[i]*.25);for(let a=0;a<3;a++)for(const s of[1,-1])if((b[AX[a]]-limit(a,s))*s<2&&b[VX[a]]*s<0)b[VX[a]]*=-SPRING;{const v=Math.hypot(b.vx,b.vy,b.vz),m=Math.min(1,POKE/v);b.vx*=m;b.vy*=m;b.vz*=m} // a poke gets a livelier hop from what it lies on, but is never stronger than a throw
  
  hit('stick',476,n[0]/l,n[1]/l);b.sv-=3;return}
 // the strength is the meter's, or a fast flick's own. Every notch of the ring is the same step up, about a fifth faster, and the weakest throw still beats a poke; the way is the line of sight, turned by the flick, up to 50 degrees
 const q=Math.max(f.shot,Math.min(1,s/2600)*.8),v=arm(q),t=Math.min(1.1,s/900)*.8,{ray}=under(f.tx,f.ty),n=s>1?Math.sin(t)*v/s:0,c=Math.cos(t)*v;
 b.vx=ray[0]*c;b.vy=ray[1]*c;b.vz=ray[2]*c;push3(x*n,y*n);whoosh(q)}
let touching=0;
function step(h,k){const V=view(),{eye:E,right:r,up:p,fwd:w}=V,dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z,on=(a)=>dot(a,b.x-E[0],b.y-E[1],b.z-E[2]);
 // fingers touch the glass; they act on the plane through the marble that faces you. fu,fv: the finger there; bu,bv: the marble
 const un=on(w)/V.focal;for(const f of fing.values()){f.u=(f.px+(f.tx-f.px)*k-W/2)*un;f.v=(f.py+(f.ty-f.py)*k-H/2)*un;f.x=b.x+r[0]*(f.u-on(r))+p[0]*(f.v-on(p));f.y=b.y+r[1]*(f.u-on(r))+p[1]*(f.v-on(p));f.z=b.z+r[2]*(f.u-on(r))+p[2]*(f.v-on(p))}
 const f=holder!==null?fing.get(holder):null;
 if(f){ // held: a moment's grace, so that a tap stays a tap; then towards the glass, and under the finger at once
  b.hold+=h/PACE;const pull=clamp((b.hold-(f.far?.02:.14))*9,0,1),{at,ray,side}=under(f.px+(f.tx-f.px)*k,f.py+(f.ty-f.py)*k),d=[at[0]-b.x,at[1]-b.y,at[2]-b.z],deep=dot3(d,ray),K=pull*(1-Math.exp(-13*h)),S=pull*(1-Math.exp(-48*h)),m=d.map((x,i)=>ray[i]*deep*K+(x-ray[i]*deep)*S);
  b.x+=m[0];b.y+=m[1];b.z+=m[2];const l=Math.hypot(...m)/h,z=l>5200?5200/l:1;[b.vx,b.vy,b.vz]=m.map(x=>x/h*z);const far=Math.hypot(...d);b.far=Math.max(b.far,far);if(far<2&&b.far>40){hit(KIND[side],Math.min(900,b.far*2.2),side===0?-1:side===1?1:0,side===2?-1:side===3?1:0);b.far=0}
  if(b.hold>.2){const was=b.power;b.power=Math.min(1,(b.hold-.2)*PACE/CHARGE);const n=Math.floor(b.power*8);if(n>Math.floor(was*8)){charge(n);if(n===8&&navigator.vibrate)try{navigator.vibrate(12)}catch(e){}}}if(!f.up)b.shot=b.power}
 else{b.hold=b.power=b.far=0;const G=down(p),v=[b.vx,b.vy,b.vz],u=[0,0,0];
  for(const g of fing.values()){const sp=Math.hypot(g.vx,g.vy),reach=R*3.2,d=Math.hypot(on(r)-g.u,on(p)-g.v);if(sp>20&&d<reach){const q=(1-d/reach)**2*Math.min(1,900/sp);for(let i=0;i<3;i++)u[i]+=(r[i]*g.vx+p[i]*g.vy)*q}} // the jelly around it, stirred
  const rel=v.map((x,i)=>x-u[i]),keep=Math.exp(-(HEFT.thick+HEFT.form*Math.hypot(...rel))*h);[b.vx,b.vy,b.vz]=rel.map((x,i)=>u[i]+x*keep+HEFT.pull*G[i]*h);const sp=Math.hypot(b.vx,b.vy,b.vz);if(sp>5200){b.vx*=5200/sp;b.vy*=5200/sp;b.vz*=5200/sp}
  b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h}
 // a finger that meets its surface pushes it
 for(const[id,g]of fing){if(id===holder||g.fresh)continue;let du=on(r)-g.u,dv=on(p)-g.v,d=Math.hypot(du,dv);const old=g.on;g.on=d<R+TIP;if(!g.on)continue;if(d<.01){du=0;dv=-1;d=1}const nu=du/d,nv=dv/d,m=R+TIP-Math.hypot(on(r)-g.u,on(p)-g.v),rv=(dot(r,b.vx,b.vy,b.vz)-g.vx)*nu+(dot(p,b.vx,b.vy,b.vz)-g.vy)*nv;
  b.x+=(r[0]*nu+p[0]*nv)*m;b.y+=(r[1]*nu+p[1]*nv)*m;b.z+=(r[2]*nu+p[2]*nv)*m;if(rv<0){push3(-1.72*rv*nu,-1.72*rv*nv);if(!old)hit('stick',-rv,-r[0]*nu-p[0]*nv,-r[1]*nu-p[1]*nv)}}
 hoopStep(h,!!f);
 // the six walls
 touching=0;for(let a=0;a<3;a++)for(const s of[1,-1]){const L=limit(a,s),x=AX[a],v=VX[a];if((b[x]-L)*s>0)continue;b[x]=L;touching|=1<<sideNo(a,s);const hard=-b[v]*s;if(f||hard<=0)continue;
  if(hard<=WALL.eats){b[v]=0;for(const o of VX)if(o!==v)b[o]*=Math.exp(-1.1*h)} // it lies against the wall; rolling there is slower
  else{const kind=KIND[sideNo(a,s)];hit(kind,kind==='zg'?softly(hard):hard,a===0?-s:0,a===1?-s:0);b[v]=s*(hard-WALL.eats)*WALL.back}}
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

