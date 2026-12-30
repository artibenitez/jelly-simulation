// ---------- physics: a glass marble in a closed glass box of thick fluid. Six rules, and nothing else moves it
// 1. Weight. The fluid bears most of it, so it sinks slowly: HEFT.pull, the same everywhere, towards the floor
// 2. Drag, against the fluid around it: a = -(thick + form * speed) * speed. Stokes drag when it is slow, the push of the fluid in front when it is fast; alike in every direction
// 3. Walls are flat (only their look is curved) and give back a little less than they get, less still when it comes slowly: the fluid squeezed out between them eats a slow hit whole (Joseph et al. 2001, restitution against Stokes number)
// 4. The hand. A finger held still is a magnet on the glass: it calls the marble back from any depth to the inside of the glass right under it. The longer the hold, the stronger the throw. Nothing but a hold touches it: no poke, no push
// 5. A throw flies along your line of sight: to what the finger points at, straight on the screen
// 6. A flick throws as hard as it is quick, into the box and on the way the finger went. Only a marble within REACH can be thrown. Nothing is random
const AX=['x','y','z'],VX=['vx','vy','vz'],KIND=['wl','wr','wt','wb','zg','zb'],REACH=300,CHARGE=.95,THROW={min:1300,max:16000},WALL={back:.80,eats:26},FLICK={from:150,full:2800,on:.11,most:240}; // a flick: points of the screen a second that are not one yet, and that throw with all your strength; how far it carries on past the finger, points for each point a second, and at most
// PULL, the hand's force: a spring to the spot on the glass under the finger, with just the damping that stops it there. Soft from afar, firm close by; never more than 'most'. It works against the same fluid and weight as everything else
const PULL={soft:18,firm:55,near:300,most:3e5};
Object.assign(b,{power:0,hold:0,far:0,call:null,want:null,thrown:-1e9}); // hold: seconds in the hand; call: it was tapped for and comes by itself, {x,y,t}; want: tapped for, but it is about to score, so afterwards; thrown: when, ms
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
// letting go of the marble: x, y is the finger's speed, in points of the screen a second
function letGo([x,y],f){const s0=Math.hypot(x,y),s=s0>FLICK.from?s0:0,shot=f.shot||0;b.curve=0;b.call=null;
 if(b.z>REACH||f.called&&(b.hold<.05||b.z>R+8&&!s&&!shot)){b.call={x:f.tx,y:f.ty,t:0};return} // tapped for and still on its way: it comes all the same
 if(!s&&!shot&&!b.spin)return; // only touched: let go of, not thrown
 b.thrown=performance.now();
 // the strength is the ring's or the flick's, whichever is more; every notch of the ring is the same step up, about a third faster. The way is the line of sight, and a flick carries on past the finger the way it went
 b.curve=b.spin;const q=Math.max(shot,Math.min(1,s/FLICK.full)),v=arm(q),{ray}=under(f.tx,f.ty),{right:r,up:p,focal}=view(),k=s?Math.min(FLICK.most,(s-FLICK.from)*FLICK.on)/focal/s:0,d=ray.map((e,i)=>e+(r[i]*x+p[i]*y)*k),l=Math.hypot(...d);
 const to=d.map(e=>e/l*v);[b.vx,b.vy,b.vz]=s?help(to,b.spin):to;whoosh(q)}
// 7. Spin. While you hold it, circles of the finger wind the marble up: b.spin, -1 to 1. Clockwise as you see it is plus and bends the throw to your RIGHT; counterclockwise is minus and bends it to your left, the exact mirror
// The force is Rubinow and Keller's for a ball spinning in thick fluid: across the way it flies, as strong as spin times speed. So the path turns at a rate set by the spin alone, a slow throw bends as readily as a fast one, and speed is neither won nor lost
// The fluid brakes a spin 10/3 times as fast as it brakes the flight (torque 8 pi mu r^3 against drag 6 pi mu r, for a solid ball), so every curve runs out by itself
const SPIN={turn:.95,brake:j=>j.thick*10/3,rate:12,grip:.5,dead:.4,full:1.7}; // radians a second the path turns at full spin; full spin in radians a second; how well the glass grips; turns of the finger that do nothing yet, and that wind it full
// a stretch of flight with spin s: turns the speed v about the upright axis and gives back what is left of the spin
function whirl(v,s,h){if(!s)return 0;const k=SPIN.brake(HEFT),a=SPIN.turn*s*(1-Math.exp(-k*h))/k,S=Math.sin(a),C=Math.cos(a),x=v[0];v[0]=x*C+v[2]*S;v[2]=v[2]*C-x*S;s*=Math.exp(-k*h);return Math.abs(s)<.002?0:s}
// a knock against the glass: the spinning skin grips it and trades spin for a little speed along the wall, 2/7 of the skin's speed if it held fully
function scuff(a,s){if(!b.spin)return;if(a===1){b.spin*=.9;return}const o=a===2?'vx':'vz',skin=b.spin*SPIN.rate*R*(a===2?s:-s),slip=clamp((skin-b[o])/skin,0,1);b[o]+=SPIN.grip*2/7*skin*slip;b.spin*=1-SPIN.grip*5/7*slip} // it only pushes as far as the skin is quicker than the marble, or the wall would give speed away
b.spin=b.curve=0;b.rim=-9; // curve: the spin a throw left the hand with, for the score; 0 once anything else has touched the marble
// the finger's path on the screen: how far it has turned, counted only while it is round. A straight drag never turns; a shake turns back on a flat line, which is not round
function wind(f,x,y){const Q=f.path||(f.path=[[x,y,0,0]]),l=Q[Q.length-1],dx=x-l[0],dy=y-l[1];if(dx*dx+dy*dy<9)return;const way=Math.atan2(dy,dx);let d=0;if(Q.length>1){d=way-l[2];d=Math.atan2(Math.sin(d),Math.cos(d))}Q.push([x,y,way,d]);
 let turned=0,i=Q.length;while(i>1&&turned<6.6)turned+=Math.abs(Q[--i][3]);if(i>1)Q.splice(0,i-1);if(Q.length>240)Q.shift();if(Math.abs(d)>1.2||!d)return; // a corner, as when a flick leaves the circle, is no turning either way

 let A=0,L=0;for(let j=0;j<Q.length;j++){const a=Q[j],b=Q[(j+1)%Q.length];A+=a[0]*b[1]-b[0]*a[1];L+=Math.hypot(b[0]-a[0],b[1]-a[1])}const round=clamp((6.283*Math.abs(A)/(L*L)-.35)/.25,0,1); // 1 for a circle, near 0 for a line there and back
 let w=f.wind||0;w+=d/6.283*round*(w*d<0?2:1);f.wind=clamp(w,-SPIN.full,SPIN.full);if(round>0)f.idle=0}
// the fluid and the weight, for a stretch of h seconds, worked out exactly (v' = -(thick + form v) v), so a flight is the same however finely it is cut. The one law for every throw, slow or fast, and for the marble that is pulled. p, v: place and speed, both changed
function glide(p,v,h,G=[0,1,0]){const s=Math.hypot(...v),a=HEFT.thick,e=Math.exp(-a*h),q=1+HEFT.form*s*(1-e)/a,run=s>1e-9?Math.log(q)/HEFT.form/s:0;for(let i=0;i<3;i++){p[i]+=v[i]*run+HEFT.pull*G[i]*h*h/2;v[i]=v[i]*e/q+HEFT.pull*G[i]*h}}
let touching=0;
function step(h,k){const V=view(),{eye:E,right:r,up:p,fwd:w}=V,dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z,on=(a)=>dot(a,b.x-E[0],b.y-E[1],b.z-E[2]);
 // fingers touch the glass; they act on the plane through the marble that faces you. fu,fv: the finger there; bu,bv: the marble
 const un=on(w)/V.focal;for(const f of fing.values()){f.u=(f.px+(f.tx-f.px)*k-W/2)*un;f.v=(f.py+(f.ty-f.py)*k-H/2)*un;f.x=b.x+r[0]*(f.u-on(r))+p[0]*(f.v-on(p));f.y=b.y+r[1]*(f.u-on(r))+p[1]*(f.v-on(p));f.z=b.z+r[2]*(f.u-on(r))+p[2]*(f.v-on(p))}
 const f=holder!==null?fing.get(holder):null;
 const G=down(p),c=f||b.call,home=b.z<REACH;
 if(c){ // in the hand, or tapped for: a force towards the finger's spot on the glass. A touch on a marble that is near does nothing for a moment, so that a tap stays a tap
  b.curve=0;c.t=(c.t||0)+h/PACE;const pull=clamp((c.t-(!f||f.called?0:f.far?.02:.14))*25,0,1),{at,side}=f?under(f.px+(f.tx-f.px)*k,f.py+(f.ty-f.py)*k):under(c.x,c.y),d=[at[0]-b.x,at[1]-b.y,at[2]-b.z],far=Math.hypot(...d),n=clamp(1-far/PULL.near,0,1),o=PULL.soft+(PULL.firm-PULL.soft)*n*n,v=[b.vx,b.vy,b.vz],vt=c.at?at.map((x,i)=>clamp((x-c.at[i])/h,-6000,6000)):[0,0,0],a=d.map((x,i)=>pull*(o*o*x+2*o*(vt[i]-v[i]))),l=Math.hypot(...a),m=l>PULL.most?PULL.most/l:1;c.at=at;
  b.vx+=a[0]*m*h;b.vy+=a[1]*m*h;b.vz+=a[2]*m*h;b.far=Math.max(b.far,far);if(far<4&&b.far>40){hit(KIND[side],Math.min(900,b.far*2.2),side===0?-1:side===1?1:0,side===2?-1:side===3?1:0);b.far=0}
  if(!f&&(far<4&&Math.hypot(...v)<80||c.t>1.5))b.call=null}
 if(f&&home){b.hold+=h/PACE;f.idle=(f.idle||0)+h/PACE;if(f.wind&&f.idle>.25)f.wind*=Math.exp(-h/PACE);{const w=f.wind||0;b.spin=Math.sign(w)*clamp((Math.abs(w)-SPIN.dead)/(SPIN.full-SPIN.dead),0,1)} // held still, it winds down
  if(b.hold>.15){const was=b.power;b.power=Math.min(1,(b.hold-.15)*PACE/CHARGE);const n=Math.floor(b.power*8);if(n>Math.floor(was*8)){charge(n);if(n===8&&navigator.vibrate)try{navigator.vibrate(12)}catch(e){}}}if(!f.up)b.shot=b.power}
 else{b.hold=b.power=0;if(f&&!f.up)b.shot=0;if(!c)b.far=0}
 {const q=[b.x,b.y,b.z],v=[b.vx,b.vy,b.vz];if(b.spin&&!(f&&home))b.spin=whirl(v,b.spin,h);glide(q,v,h,G);[b.x,b.y,b.z]=q;[b.vx,b.vy,b.vz]=v}
 hoopStep(h,!!c);if(rimmed===t){if(t-b.rim>.1)b.spin*=1-SPIN.grip*5/7;b.rim=t} // the ring grips it as the glass does
 // the six walls
 touching=0;for(let a=0;a<3;a++)for(const s of[1,-1]){const L=limit(a,s),x=AX[a],v=VX[a];if((b[x]-L)*s>0)continue;b[x]=L;touching|=1<<sideNo(a,s);const hard=-b[v]*s;if(hard<=0)continue;
  if(hard<=WALL.eats){b[v]=0;for(const o of VX)if(o!==v)b[o]*=Math.exp(-1.1*h)} // it lies against the wall; rolling there is slower
  else{const kind=KIND[sideNo(a,s)];hit(kind,kind==='zg'?softly(hard):hard,a===0?-s:0,a===1?-s:0);b[v]=s*(hard-WALL.eats)*WALL.back;scuff(a,s)}}
 b.sv+=(-b.s*1100-b.sv*19)*h;b.s=clamp(b.s+b.sv*h,-.2,.13);
 // the marble turns as it travels
 const wx=-b.vy/R*.42+.10,wy=b.vx/R*.42+.16,wz=-b.spin*16,[a,x,y,z]=q,hh=h/2;q=[a-(x*wx+y*wy+z*wz)*hh,x+(a*wx-z*wy+y*wz)*hh,y+(a*wy+z*wx-x*wz)*hh,z+(x*wy-y*wx+a*wz)*hh];const l=Math.hypot(...q);q=q.map(v=>v/l)}
function fluid(h){if(!gpu)for(let i=0;i<P.length;i++){const p=P[i],mote=i<NM;if(!mote&&p.l<=0)continue;
  const push=(px,py,vx,vy,r,s)=>{const dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);if(d<r){const z=(1-d/r)**2*s;p.vx+=vx*z*h;p.vy+=vy*z*h;if(d<R*1.04&&r>R*2){p.vx+=dx/(d+1)*900*h;p.vy+=dy/(d+1)*900*h}}};
  push(lie().x,lie().y,b.vx,b.vy,R*3,8);for(const f of fing.values())push(f.x,f.y,f.vx,f.vy,F*4,5);
  if(mote){const hx=M+p.hx*(W-2*M)+Math.sin(t*.3+p.k*40)*14,hy=M+p.hy*(H-2*M)+Math.cos(t*.23+p.k*70)*18;p.vx+=(hx-p.x)*5*h;p.vy+=(hy-p.y)*5*h}else p.l-=h;
  const d=Math.exp(-(mote?2:3)*h);p.vx*=d;p.vy*=d;p.x=clamp(p.x+p.vx*h,M+3,W-M-3);p.y=clamp(p.y+p.vy*h,M+3,H-M-3)}
 const ws=Math.max(1,Math.round(h*180)); // the same small step at any refresh rate
 for(const w of wall)for(let s=0;s<ws;s++){const z=h/ws;for(let i=1;i<N-1;i++)w.w[i]+=((w.d[i-1]+w.d[i+1]-2*w.d[i])*4200-w.d[i]*380-w.w[i]*7)*z;for(let i=1;i<N-1;i++)w.d[i]=clamp(w.d[i]+w.w[i]*z,-22,17)}}

