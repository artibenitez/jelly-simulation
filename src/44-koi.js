// ---------- koi: holograms of fish, swimming the whole deep box. They know nothing of the marble and never touch it. When it goes through one, the picture of the fish tears, and only then does the fish notice
// Drawn by 70-webgpu.js from: p, 8 joints of the spine, nose first, evenly spaced, the last at the root of the tail fin; len, girth (half its height), kind (its coat), seed; fade, how present it is; blur, how torn; hit, where, carried along with the body;
// dir, which way it swims; roll, how far it leans into a turn (radians, small)
const KOI=[],KH=1/120,SHY={after:.08,run:3.2,look:1.0,heal:1.35}; // seconds of the world: how long until it notices, how long it races, how long it looks back, how long the tear takes to close
let kTime=0,kNext=14,kLast=null,kDice=1+Math.floor(performance.now()*1000)%2147483000; // a dice of their own: the koi never change where a hoop comes
const kr=(a=0,b=1)=>{kDice=kDice*16807%2147483647;return a+(b-a)*kDice/2147483647},turnTo=x=>Math.atan2(Math.sin(x),Math.cos(x)),ease=(x)=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function koiNew(f,how){const len=kr(130,230),x={p:new Float32Array(24),len,girth:len*.13,kind:Math.floor(kr(0,3.999)),seed:kr(),fade:0,blur:0,hit:[0,0,0],dir:[0,0,1],roll:0,
  mode:how,cruise:len*kr(.5,.68),v:60,w:0,wp:0,phase:kr(0,6),amp:.2,shy:-1,armed:true,hitU:3,side:1,goalT:0,goal:null,gait:0,gaitT:0,lag:new Float64Array(7),tilt:new Float64Array(7),cur:new Float64Array(24),old:new Float64Array(24)};
 Object.assign(f,x);f.dice=1+Math.floor(kr()*2147483000);
 if(how==='in'){ // from behind your shoulder or over your head, close by and just out of sight, then in through the glass
  const k=(EYE-300)/EYE,over=kr()<.35,s=kr()<.5?-1:1;f.at=over?[W/2+s*kr(10,70),H/2-H/2*k-50-kr(0,20),-300]:[W/2+s*(W/2*k+50+kr(0,25)),H/2+kr(-.18,.12)*H,-300];f.goal=[W/2-s*kr(10,80),H/2+kr(-.12,.18)*H,300];f.goalT=9;f.v=f.cruise*1.7;f.gait=1;f.gaitT=5;if(typeof slip==='function')slip()}
 else{f.at=[kr(M+110,W-M-110),kr(M+60,H-M-60),KOI.length<3?kr(170,540):kr(500,1300)];koiGoal(f);f.gaitT=kr(1,3);f.gait=1}
 const d=f.goal.map((g,i)=>g-f.at[i]);f.yaw=Math.atan2(d[0],d[2]);f.pitch=clamp(Math.atan2(d[1],Math.hypot(d[0],d[2])),-.7,.7);f.lag.fill(f.yaw);f.tilt.fill(f.pitch);koiBody(f);f.old.set(f.cur);f.p.set(f.cur);return f}
// is a fish at p in front of the hoop, as you see it
function koiHides(p,len){if(!hoop||hoop.won||p[2]>hoop.c[2]||p[2]<0)return false;const a=project(p),o=project(hoop.c);return Math.hypot(a.x-o.x,a.y-o.y)<hoop.Q*o.s+len*.35*a.s}
// where to next. Three of them keep to the front of the box, where you see them well, and cross it from side to side; the others go anywhere. None picks a place in front of the hoop: they cross it and go on
function koiGoal(f){const far=f.at[0]<W/2?1:-1,front=KOI.filter(o=>o!==f&&o.front&&o.mode!=='out'&&!(o.rest>0)).length;f.front=front<3&&(front<2||f.at[2]<900);
 for(let n=0;n<4;n++){f.goal=f.front?[W/2+far*(W/2-M-kr(45,80)),clamp(f.at[1]+kr(-130,130),M+70,H-M-70),clamp(f.at[2]+kr(-70,70),170,540)]:[W/2+far*kr(-.1,1)*(W/2-M-70),kr(M+70,H-M-70),110+1350*kr()**.9];if(!koiHides(f.goal,f.len))break}f.goalT=kr(6,11)}
// the spine from its angles, so its length can never change: where the body follows the head, plus the wave that grows towards the tail, plus the bend of a fright. Held at the third joint, so the head sways a little against the tail
function koiBody(f){const n=7,g=f.len/n,s=f.shy-SHY.after,C=s<0?0:s<.12?ease(s/.12):s<.34?1-1.35*ease((s-.12)/.22):s<.6?-.35*(1-ease((s-.34)/.26)):0,Y=[],c=f.cur;
 for(let i=0;i<n;i++)Y[i]=f.lag[i]+f.amp*(.12+.88*(i/6)**1.4)*Math.sin(f.phase-i*.72)+f.side*C*.27*(2.2-i);
 const most=.46;for(let i=3;i<n;i++)Y[i]=Y[i-1]+clamp(Y[i]-Y[i-1],-most,most);for(let i=1;i>=0;i--)Y[i]=Y[i+1]+clamp(Y[i]-Y[i+1],-most,most);
 const way=i=>{const q=Math.cos(f.tilt[i]);return[q*Math.sin(Y[i]),Math.sin(f.tilt[i]),q*Math.cos(Y[i])]};
 for(let a=0;a<3;a++)c[6+a]=f.at[a];for(let i=2;i<n;i++){const d=way(i);for(let a=0;a<3;a++)c[(i+1)*3+a]=c[i*3+a]-d[a]*g}for(let i=1;i>=0;i--){const d=way(i);for(let a=0;a<3;a++)c[i*3+a]=c[(i+1)*3+a]+d[a]*g}}
function koiMind(f,h){const scared=f.shy>=SHY.after;
 if(f.shy>=0){const was=f.shy;f.shy+=h;
  if(was<SHY.after&&f.shy>=SHY.after){ // now it knows. Away from where it was pierced, and along the box, where there is room
   const z=f.at[2],on=Math.cos(f.yaw),s=z<350?1:z>BACK-450?-1:Math.abs(on)>.3?Math.sign(on):kr()<.5?-1:1;f.goal=[W/2-Math.sign(f.hurt[0]-f.at[0]||1)*(W/2-M-90)*kr(.3,1),clamp(f.at[1]+kr(-140,140),M+80,H-M-80),clamp(z+s*kr(700,1000),120,BACK-160)];f.goalT=SHY.run;if(f.mode==='out')f.mode='swim';
   const e=turnTo(Math.atan2(f.goal[0]-f.at[0],f.goal[2]-z)-f.yaw);f.side=Math.sign(e)||1;f.w=f.side*4}
  if(f.shy>SHY.after+SHY.run+SHY.look){f.shy=-1;koiGoal(f);f.gait=0;f.gaitT=kr(1,2)}}
 const run=scared?clamp(1-(f.shy-SHY.after)/SHY.run,0,1):0,look=scared&&run===0;
 if(look)f.goal=[b.x,b.y,b.z]; // a look back at what went through it
 f.goalT-=h;f.gaitT-=h;const d=[0,1,2].map(a=>f.goal[a]-f.at[a]),l=Math.hypot(...d)||1;
 if(f.mode==='swim'&&!look&&(f.goalT<0||l<(f.front?75:110)))koiGoal(f);
 if(f.gaitT<0){const x=kr();f.gait=f.gait===1?(x<.22?2:0):1;f.gaitT=f.gait===1?kr(1.2,3.2):f.gait===0?kr(.8,2):kr(2,4.5)} // beats, glides, and now and then hangs still
 if(f.gait!==1&&koiHides(f.at,f.len)){f.gait=1;f.gaitT=1.5} // it does not rest in front of the hoop
 // where it wants to go: its goal, less the walls and the others when they come close
 const u=d.map(x=>x/l),near=(x,m)=>x<m?((m-x)/m)**2*2.2:0,free=f.mode!=='swim';{const m=f.front?75:110;u[0]+=near(f.at[0]-M,m)-near(W-M-f.at[0],m)};u[1]+=near(f.at[1]-M,90)-near(H-M-f.at[1],90);if(!free)u[2]+=near(f.at[2],130)-near(BACK-f.at[2],150);
 for(const o of KOI)if(o!==f&&o.fade>0){const e=[0,1,2].map(a=>f.at[a]-o.at[a]),m=Math.hypot(...e)||1;if(m<230)for(let a=0;a<3;a++){u[a]+=e[a]/m*(1-m/230)*(f.front&&a===2?.7:2);if(m<120)f.at[a]+=e[a]/m*(1-m/120)*70*h}}
 let e=turnTo(Math.atan2(u[0],u[2])-f.yaw);if(Math.abs(e)>2.4)e=Math.abs(e)*f.side;else f.side=Math.sign(e)||f.side; // once it has chosen a side it keeps turning that way
 const lim=run>0?1.4+3.4*run:f.gait===2&&!free?.35:f.front?1.8:.95,tp=clamp(Math.atan2(u[1],Math.hypot(u[0],u[2])),free?-.7:-.42,free?.7:.42);
 f.w+=(clamp(e*(run>0?5:f.front?2.2:1.6),-lim,lim)-f.w)*(1-Math.exp(-(run>0?16:3)*h));f.yaw+=f.w*h;f.wp+=(clamp((tp-f.pitch)*1.8,-.8,.8)-f.wp)*(1-Math.exp(-4*h));f.pitch+=f.wp*h;
 // speed: the tail drives it, the water takes it back
 const beat=run>0||free||f.gait===1,goal=run>0?f.cruise*(1+3.6*run**.7):look?f.cruise*.45:free?f.cruise*1.45:f.gait===1?f.cruise*1.12:f.gait===0?f.cruise*.6:f.cruise*.10;
 if(!scared&&f.shy>=0);else f.v+=(goal-f.v)*(1-Math.exp(-(run>0?(goal>f.v?9:2.2):beat?1.6:.8)*h));
 const amp=run>0?.34+.12*run:beat?.34:f.gait===0?.09+.3*Math.min(1,Math.abs(f.w)):.10;f.amp+=(amp-f.amp)*(1-Math.exp(-5*h));f.phase+=6.283*Math.max(.38,f.v/(.72*f.len))*h;
 // the body follows the way the head went; standing still it straightens slowly
 f.lag[0]=f.yaw;f.tilt[0]=f.pitch;const flow=Math.min(.9,(f.v/(f.len/7)+1.5)*h);for(let i=6;i>0;i--){f.lag[i]+=(f.lag[i-1]-f.lag[i])*flow;f.tilt[i]+=(f.tilt[i-1]-f.tilt[i])*flow}
 for(let i=1;i<7;i++){f.lag[i]=f.lag[i-1]+clamp(f.lag[i]-f.lag[i-1],-.3,.3);f.tilt[i]=f.tilt[i-1]+clamp(f.tilt[i]-f.tilt[i-1],-.2,.2)}
 const c=Math.cos(f.pitch);f.dir=[c*Math.sin(f.yaw),Math.sin(f.pitch),c*Math.cos(f.yaw)];for(let a=0;a<3;a++)f.at[a]+=f.dir[a]*f.v*h;f.roll+=(clamp(f.w*.28,-.45,.45)-f.roll)*(1-Math.exp(-5*h));
 koiBody(f);
 // no part of it through a wall, tail fin and all: the glass is open to one that comes in, and only at the opening
 const P=f.cur,out=[0,0,0],tail=a=>P[21+a]+(P[21+a]-P[18+a])*1.7;let inside=true;for(let i=0;i<=8;i++){const z=i<8?P[i*3+2]:tail(2),wide=z<0?-z*1.1:0;if(z<20)inside=false;
  for(let a=0;a<3;a++){const q=i<8?P[i*3+a]:tail(a),pad=a===2?14:M+6+f.girth*(a===0?.6:i<8?1.1:.7)-wide,lo=a===2&&f.mode==='in'?-1e9:pad,hi=(a===0?W:a===1?H:BACK)-pad,x=q<lo?lo-q:q>hi?hi-q:0;if(Math.abs(x)>Math.abs(out[a]))out[a]=x}}
 for(let a=0;a<3;a++)if(out[a]){f.at[a]+=out[a];for(let i=0;i<8;i++)P[i*3+a]+=out[a]}
 if(f.mode==='in'&&inside){f.mode='swim';koiGoal(f)}
 const dark=f.mode==='out'?clamp((BACK-150-P[2])/380,0,1):1;f.fade+=clamp(dark-f.fade,-h*.9,h*(f.mode==='in'?4:.9));return f.mode==='out'&&f.fade<=0}
function koiTick(h){kTime+=h;
 for(const f of KOI){f.old.set(f.cur);if(f.rest>0){if((f.rest-=h)<=0)koiNew(f,'in');continue}
  const dice=kDice;kDice=f.dice;const gone=koiMind(f,h);f.dice=kDice;kDice=dice; // each has a dice of its own, so what happens to one changes nothing for the rest
  if(gone){f.fade=0;f.blur=0;f.shy=-1;f.rest=kr(.5,3)}}
 // now and then the one that is deepest goes off into the dark, and another comes from where you are
 if((kNext-=h)<0){const c=KOI.filter(f=>f.mode==='swim'&&f.shy<0&&!(f.rest>0));if(c.length>3&&c.length===KOI.length){const f=c.reduce((a,x)=>x.at[2]>a.at[2]?x:a);f.mode='out';f.goal=[W/2+kr(-60,60),H/2+kr(-80,80),BACK+400];f.goalT=99}kNext=kr(22,42)}}
// the nearest that the marble's way through this frame, a to c, comes to one bone of the spine, p to q: how far, and where along the bone (two straight pieces, closest points)
function koiNear(a,c,p,q){const u=[0,1,2].map(i=>c[i]-a[i]),v=[0,1,2].map(i=>q[i]-p[i]),w=[0,1,2].map(i=>a[i]-p[i]),A=dot3(u,u),B=dot3(u,v),C=dot3(v,v),D=dot3(u,w),E=dot3(v,w),n=A*C-B*B;let s=n>1e-6?clamp((B*E-C*D)/n,0,1):0,k=clamp((B*s+E)/C,0,1);if(A>1e-9)s=clamp((B*k-D)/A,0,1);return[Math.hypot(...w.map((x,i)=>x+u[i]*s-v[i]*k)),k]}
function koiStep(dt){if(!W)return;if(!KOI.length)for(let i=0;i<5;i++)KOI.push(i<4?koiNew({},'swim'):{...koiNew({},'swim'),rest:3.5}); // the fifth comes in past you
 koiStep.left=(koiStep.left||0)+dt;let n=0;while(koiStep.left>=KH&&n++<12){koiStep.left-=KH;koiTick(KH)}const k=clamp(koiStep.left/KH,0,1);
 const m=[b.x,b.y,b.z],from=kLast&&Math.hypot(m[0]-kLast[0],m[1]-kLast[1],m[2]-kLast[2])<6500*dt+40?kLast:m;kLast=m;
 for(const f of KOI){for(let i=0;i<24;i++)f.p[i]=f.old[i]+(f.cur[i]-f.old[i])*k;if(f.rest>0){f.fade=0;continue}
  let best=1e9,u=0;if(f.fade>.25&&Math.hypot(m[0]-f.at[0],m[1]-f.at[1],m[2]-f.at[2])<f.len+R*2+Math.hypot(m[0]-from[0],m[1]-from[1],m[2]-from[2])){for(let i=0;i<7;i++){const[d,k]=koiNear(from,m,[f.p[i*3],f.p[i*3+1],f.p[i*3+2]],[f.p[i*3+3],f.p[i*3+4],f.p[i*3+5]]),x=(i+k)/7,g=f.girth*.75*Math.sqrt(Math.max(.1,1-((x-.38)/.75)**2)),e=d-g-R*.55;if(e<best){best=e;u=i+k}}} // well into it, not only at its skin
  if(best<0){f.hitU=u;f.blur=1;if(f.armed){f.armed=false;f.hurt=m;if(f.shy<0||f.shy>SHY.after+.5)f.shy=0;if(typeof koi==='function')koi(clamp(Math.hypot(b.vx,b.vy,b.vz)/2400,.15,1))}}
  else{f.blur=Math.max(0,f.blur-dt/SHY.heal);if(f.blur<.5)f.armed=true}
  const i=Math.min(6,Math.floor(f.hitU)),q=f.hitU-i;for(let a=0;a<3;a++)f.hit[a]=f.p[i*3+a]*(1-q)+f.p[i*3+3+a]*q}}
