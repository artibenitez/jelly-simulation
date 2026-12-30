// ---------- lily pads: 7 light, round, stiff leaves on the surface of the fluid, at the top of the box. The same school on every side. They belong to the water, not to the round: like the koi they go on while the box turns and while the wheel is open
// for whoever draws them: PADS = [{x,z,r,turn,tilt:[a,b],dip,vx,vz,spin,seed}]. The leaf is flat; its height at dx,dz from its middle is padY(p,dx,dz) = SURF + dip + a*dx + b*dz (y grows downwards, dip > 0: pressed under). turn: which way its slit points, radians in the x-z plane, from x towards z. seed: 0 to 1, its own
// RINGS: the rings that go out on the surface from a touch, a hit or a flick: {x,z,age (seconds of the world),f 0..1}; age counts on, the oldest is replaced
// THE BODY. m: against the marble's 1, for a leaf 50 wide from its middle, the thin fluid it drags along counted in; up and down it must move heavy: that many times more fluid. bob, roll: how fast it rises and falls and rocks, radians a second, by buoyancy; soft: how much of that the thick fluid eats. thick, form: drag against the fluid around it, slow and fast. mu: how the marble grips it. flow: the slow round drift of the surface itself, points a second. press: a finger's push, for a leaf of any size alike; steep: no leaf tips further
const LILY={sizes:[62,34,50,27,56,40,31],under:24,m:.16,heavy:2.2,bob:7,roll:6,soft:.32,thick:1.1,form:.0045,turnDrag:1.4,mu:.25,flow:9,press:900,steep:.55,bump:.35},SURF=M+LILY.under,PADS=[],RINGS=Array.from({length:6},()=>({x:0,z:0,age:99,f:0}));
const padY=(p,dx,dz)=>SURF+p.dip+p.tilt[0]*dx+p.tilt[1]*dz;
let lilyDice=1+Math.floor(performance.now()*977)%2147483000,lilyW=0; // a dice of their own: they never change where a hoop comes
const lilyRnd=(a=0,b=1)=>{lilyDice=lilyDice*16807%2147483647;return a+(b-a)*lilyDice/2147483647};
function lilySow(){PADS.length=0;lilyW=W;const n=LILY.sizes.length;LILY.sizes.forEach((r,i)=>{const z=clamp(BACK*(i+.5+lilyRnd(-.25,.25))/n,r+8,BACK-r-8),x=W/2+(i%2?1:-1)*lilyRnd(.12,.5)*(W-2*M-2*r-8);PADS.push({x,z,r,turn:lilyRnd(0,6.283),tilt:[0,0],dip:0,vx:0,vz:0,spin:0,seed:lilyRnd(),vd:0,vt:[0,0],m:LILY.m*(r/50)**2})})}
// a school is carried into a room of another shape
function lilyFit(){const k=(W-2*M)/(lilyW-2*M);for(const p of PADS)p.x=M+(p.x-M)*k;lilyW=W}
function ringOut(x,z,f){let o=RINGS[0];for(const q of RINGS)if(q.age>o.age)o=q;Object.assign(o,{x,z,age:0,f:clamp(f,0,1)})}
// how light it is in every way it can go: sideways, up and down, rocking, and turning flat
const lilyM=p=>[p.m,p.m*LILY.heavy,p.m*LILY.heavy*p.r*p.r/4,p.m*p.r*p.r/2];
// ONE RULE for whatever pushes a leaf: a blow j along n (a unit), at dx,dz from its middle, shoves it, sinks or lifts it, tips it and turns it, each as far as it is heavy in that way. give: how much speed at that very spot, along n, a blow of 1 makes; speedAt: how fast the spot moves
const lilyArms=(n,dx,dz)=>[n[0],n[2],n[1],n[1]*dx,n[1]*dz,n[2]*dx-n[0]*dz];
function lilyGive(p,n,dx,dz){const[a,h,i,t]=lilyM(p),J=lilyArms(n,dx,dz);return(J[0]**2+J[1]**2)/a+J[2]**2/h+(J[3]**2+J[4]**2)/i+J[5]**2/t}
function lilyBlow(p,n,j,dx,dz){const[a,h,i,t]=lilyM(p),J=lilyArms(n,dx,dz);p.vx+=J[0]*j/a;p.vz+=J[1]*j/a;p.vd+=J[2]*j/h;p.vt[0]+=J[3]*j/i;p.vt[1]+=J[4]*j/i;p.spin+=J[5]*j/t}
const speedAt=(p,dx,dz)=>[p.vx-p.spin*dz,p.vd+p.vt[0]*dx+p.vt[1]*dz,p.vz+p.spin*dx];
// THE MARBLE, inside its own small steps. It meets a leaf as it meets a wall, by WALL's own law, only that this wall is light and gives way: what the leaf gets the marble loses. In the hand it does not give way, the leaf does
// (the older engine has no leaves)
function lilyBall(h,held){if(!gpu||b.y>SURF+R+45)return;lilyMove(h);lilyGone+=h;for(const p of PADS){let dx=b.x-p.x,dz=b.z-p.z;const l=Math.hypot(dx,dz);if(l>p.r+R)continue;const[A,B]=p.tilt,g=(b.y-padY(p,dx,dz))/(1+A*A+B*B);dx+=g*A;dz+=g*B;{const e=Math.hypot(dx,dz);if(e>p.r){dx*=p.r/e;dz*=p.r/e}} // the nearest spot of the leaf
  const d=[b.x-p.x-dx,b.y-padY(p,dx,dz),b.z-p.z-dz],q=Math.hypot(...d);if(q>=R||q<1e-6)continue;const n=d.map(x=>x/q),up=n.map(x=>-x),k=lilyGive(p,n,dx,dz),u=speedAt(p,dx,dz),V=[b.vx-u[0],b.vy-u[1],b.vz-u[2]],vn=dot3(V,n),mine=held?0:1;
  // out of each other's way: the leaf moves, it is the light one
  {const[a,i,o]=lilyM(p),s=(R-q)/k,J=lilyArms(up,dx,dz);p.x+=J[0]*s/a;p.z+=J[1]*s/a;p.dip+=J[2]*s/i;p.tilt[0]+=J[3]*s/o;p.tilt[1]+=J[4]*s/o;lilyHold(p)}
  if(vn>=0)continue;const e=-vn>WALL.eats?WALL.back*(1+WALL.eats/vn):0,j=-(1+e)*vn/(mine+k);lilyBlow(p,up,j,dx,dz);b.vx+=n[0]*j*mine;b.vy+=n[1]*j*mine;b.vz+=n[2]*j*mine;
  const u2=speedAt(p,dx,dz),T=[b.vx-u2[0],b.vy-u2[1],b.vz-u2[2]],tn=dot3(T,n),w=T.map((x,i)=>x-tn*n[i]),s=Math.hypot(...w);
  if(s>1){const f=w.map(x=>x/s),i=Math.min(LILY.mu*j,s*2/7/(mine+lilyGive(p,f,dx,dz)));lilyBlow(p,f,i,dx,dz);b.vx-=f[0]*i*mine;b.vy-=f[1]*i*mine;b.vz-=f[2]*i*mine}
  if(j>12&&t-(p.hit??-9)>.12){p.hit=t;ringOut(p.x+dx,p.z+dz,j/160);if(j>25)padHit(j/300,b.x)}}}
// the lid of the box is right over the surface: no rim goes through it
function lilyHold(p){const l=Math.hypot(...p.tilt),top=LILY.under-2;if(p.dip<-top){p.dip=-top;p.vd=Math.max(0,p.vd)}if(l<1e-6)return;const over=Math.max(l*p.r-top-p.dip,(l-LILY.steep)*p.r);if(over<=0)return;
 const a=p.tilt.map(x=>x/l),v=a[0]*p.vt[0]+a[1]*p.vt[1],k=1-over/(l*p.r)*(l>LILY.steep?1:.5);if(l<=LILY.steep)p.dip+=over*.5;p.tilt[0]*=k;p.tilt[1]*=k;if(v>0){p.vt[0]-=a[0]*v;p.vt[1]-=a[1]*v}} // half of it the leaf gives by lying flatter, half by sinking in the middle
// how fast the fluid goes at a spot of the surface: its own slow round, two eddies that change over a minute or so and never run into a wall; what the garden's fingers send (48-stir.js); and what the marble drags along, by the same law
function lilyFlow(x,z,ball){const X=Math.PI*clamp((x-M)/(W-2*M),0,1),Z=Math.PI*clamp(z/BACK,0,1),k=BACK/(W-2*M),g=LILY.flow*(.6+.4*Math.sin(t*.05)),o=LILY.flow*.6*Math.sin(t*.031+1),u=stirAt(x,SURF,z).push,v=[g*Math.sin(X)*Math.cos(Z)/k+o*2*Math.sin(X)*Math.cos(2*Z)/k+u[0],u[1],-g*Math.cos(X)*Math.sin(Z)-o*Math.cos(X)*Math.sin(2*Z)+u[2]];
 if(ball){const q=1+((x-b.x)**2+(SURF-b.y)**2+(z-b.z)**2)/(R*R),s=1/(q*Math.sqrt(q));if(s>.004){v[0]+=b.vx*s;v[1]+=b.vy*s;v[2]+=b.vz*s}}return v}
// which leaf lies under a point of the picture, and where on it: the line of sight meets the surface there
function lilyUnder(x,y){const{o,d}=rayAt(x,y);if(d[1]>=-1e-6)return null;let best=null;for(const p of PADS){const k=(padY(p,0,0)-o[1]-p.tilt[0]*(o[0]-p.x)-p.tilt[1]*(o[2]-p.z))/(d[1]-p.tilt[0]*d[0]-p.tilt[1]*d[2]),X=o[0]+d[0]*k,Z=o[2]+d[2]*k;if(k>0&&Math.hypot(X-p.x,Z-p.z)<p.r*1.12&&(!best||k<best.k))best={p,k,dx:X-p.x,dz:Z-p.z}}return best}
// THE FINGER, in the garden: it presses on the leaf under it, square to the leaf, as anything smooth would. So a leaf pressed beside its middle tips, and slips away from under the finger by itself
function lilyPress(p,dx,dz,h){const l=Math.hypot(1,...p.tilt),n=[-p.tilt[0]/l,1/l,-p.tilt[1]/l],a=Math.hypot(dx,dz)/p.r;lilyBlow(p,n,LILY.press*lilyM(p)[1]*h/(1+3*a*a),dx,dz);
 if(a>.05){const k=LILY.press*h*.5*Math.min(1,a*2)/a/p.r;p.vx-=dx*k;p.vz-=dz*k}} // the fluid pressed out from under it goes the same way
// and a finger that goes across takes it along, the more of the leaf it has crossed: a flick sends it off. The way since the last picture, in small pieces, so that no leaf is jumped over
function lilyFinger(f,dt){const x0=f.lx??f.x,y0=f.ly??f.y,X=f.x-x0,Y=f.y-y0,n=Math.min(40,Math.ceil(Math.hypot(X,Y)/5));if(f.lx===undefined){const o=lilyUnder(f.x,f.y);if(o){ringOut(o.p.x+o.dx,o.p.z+o.dz,.45);lilyPress(o.p,o.dx,o.dz,.03)}}f.lx=f.x;f.ly=f.y;
 for(let i=1;i<=n;i++){const y=y0+Y*i/n,o=lilyUnder(x0+X*i/n,y);if(!o)continue;const{p}=o,z=EYE+p.z+o.dz,k=z/EYE,v=[X*k/dt,Y*Math.min(3*k,z/(H/2-y))/dt],s=Math.hypot(...v),q=Math.min(1,1400/s),c=1-Math.exp(-.9*s*dt/n/p.r);p.vx+=(v[0]*q-p.vx)*c;p.vz+=(v[1]*q-p.vz)*c;if(s>500&&t-(p.hit??-9)>.25){p.hit=t;ringOut(p.x,p.z,.8);padTouch(1,p.x)}}} // the surface is above your eye: up the screen is towards you
// once a picture; dt: the world's time
function lilyStep(dt){if(!W||!gpu)return;if(!PADS.length)lilySow();if(W!==lilyW)lilyFit();for(const o of RINGS)o.age+=dt;if(!(dt>0))return;const ball=marbleLives();
 for(const p of PADS){ // the flow, felt in the middle and at four places of the rim: it carries, and where it is uneven it tips and turns
  const Q=p.r*.7,c=lilyFlow(p.x,p.z,ball),e=lilyFlow(p.x+Q,p.z,ball),w=lilyFlow(p.x-Q,p.z,ball),f=lilyFlow(p.x,p.z+Q,ball),g=lilyFlow(p.x,p.z-Q,ball);p.u=c.map((x,i)=>(x*2+e[i]+w[i]+f[i]+g[i])/6);p.ut=[(e[1]-w[1])/(2*Q),(f[1]-g[1])/(2*Q)];p.us=(e[2]-w[2]-f[0]+g[0])/(4*Q)}
 for(const f of dabs.values())if(!f.ghost)lilyFinger(f,dt);const left=dt-lilyGone;lilyGone=0;const n=Math.ceil(left*200-1e-6);for(let i=0;i<n;i++){const h=left/n;for(const f of dabs.values())if(f.down&&!f.ghost){const o=lilyUnder(f.x,f.y);if(o)lilyPress(o.p,o.dx,o.dz,h)}lilyMove(h)}}
// their bodies, h seconds on. While the marble is near the surface it is done in the marble's own small steps (lilyBall), and only the rest once a picture
let lilyGone=0;
function lilyMove(h){for(const p of PADS){if(!p.u)continue;const X=p.u[0]-p.vx,Z=p.u[2]-p.vz,k=1-Math.exp(-(LILY.thick+LILY.form*Math.hypot(X,Z))*h);p.vx+=X*k;p.vz+=Z*k;p.spin+=(p.us-p.spin)*(1-Math.exp(-LILY.turnDrag*h));
   const o=LILY.bob*Math.sqrt(50/p.r),q=LILY.roll*Math.sqrt(50/p.r);p.vd+=(-o*o*p.dip-2*LILY.soft*o*(p.vd-clamp(p.u[1],-400,400)))*h;for(let a=0;a<2;a++){p.vt[a]+=(-q*q*p.tilt[a]-2*LILY.soft*q*(p.vt[a]-clamp(p.ut[a],-6,6)))*h;p.tilt[a]+=p.vt[a]*h}p.dip+=p.vd*h;p.x+=p.vx*h;p.z+=p.vz*h;p.turn+=p.spin*h;lilyHold(p)}
 lilyMeet()}
// walls, each other, and a hoop that comes up among them: round things that bump softly
function lilyMeet(){const e=1+LILY.bump;for(let i=0;i<PADS.length;i++){const p=PADS[i];for(let j=0;j<i;j++){const o=PADS[j],x=p.x-o.x,z=p.z-o.z,l=Math.hypot(x,z)||1,g=p.r+o.r+2-l;if(g<=0)continue;const a=x/l,c=z/l,s=p.m+o.m,k=g/s;p.x+=a*k*o.m;p.z+=c*k*o.m;o.x-=a*k*p.m;o.z-=c*k*p.m;const v=(p.vx-o.vx)*a+(p.vz-o.vz)*c;if(v<0){const q=-e*v/s;p.vx+=a*q*o.m;p.vz+=c*q*o.m;o.vx-=a*q*p.m;o.vz-=c*q*p.m}}
  if(hoop&&!hoop.won&&hoop.c[1]-hoop.Q-hoop.T<SURF+14){const w=Math.sqrt(Math.max(0,(hoop.Q+hoop.T)**2-(hoop.c[1]-SURF-14)**2)),x=p.x-clamp(p.x,hoop.c[0]-w,hoop.c[0]+w),z=p.z-hoop.c[2],l=Math.hypot(x,z),g=p.r+hoop.T+4-l;if(g>0){const c=l>1?z/l:p.seed<.5?1:-1,a=l>1?x/l:0,u=Math.min(g,1.2);p.x+=a*u;p.z+=c*u;const v=p.vx*a+p.vz*c;if(v<0){p.vx-=a*v;p.vz-=c*v}}}
  for(const[q,v,m]of[['x','vx',W-M],['z','vz',BACK]]){const lo=(q==='x'?M:0)+p.r+2,hi=m-p.r-2;if(p[q]<lo){p[q]=lo;if(p[v]<0)p[v]*=-LILY.bump}else if(p[q]>hi){p[q]=hi;if(p[v]>0)p[v]*=-LILY.bump}}}}
