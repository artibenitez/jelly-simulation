// ---------- koi: holograms of fish. They swim about, in and out through the walls as if there were none. While a round is on they know nothing of the marble, the hoop or you. In the garden they feel whatever moves the fluid, and your finger. Where the marble goes through one, its picture tears and knits together again; the fish swims on
// Drawn by 70-webgpu.js from: p, 8 joints of the spine, nose first, evenly spaced, the last at the root of the tail fin; len, girth (half its height), kind (its coat), seed; fade, how present it is; blur, how torn; hit, where, carried along with the body;
// dir, which way it swims; roll, how far it leans into a turn (radians, small)
// ONE SCHOOL IN ONE ROOM. When a round begins most of it swims off into the depth and fades, one by one; when it ends they come back the same way, the same fish. rank: who stays longest, also on a phone that is short of breath
// len: how long, in points of the world (the marble is 62 across); near, far: how many keep to the front, and how many to the deep; heal: seconds a tear takes to close. n: how many there are; pace: how briskly they go about
const KOI=[],KH=1/120,KOIS={heal:2,len:[46,150],near:5,far:4},SCHOOL={garden:{n:14,pace:.72},gauntlet:{n:5,pace:1}};
const koiHere=()=>SCHOOL[ROOM.place];
let koiMinds=true,koiPace=SCHOOL.garden.pace; // koiMinds: are they their own masters, curious, shy and sleepy? Not while a round is on
let kTime=0,kNext=9,kLast=null,kDice=1+Math.floor(performance.now()*1000)%2147483000; // a dice of their own: the koi never change where a hoop comes
const kr=(a=0,b=1)=>{kDice=kDice*16807%2147483647;return a+(b-a)*kDice/2147483647},turnTo=x=>Math.atan2(Math.sin(x),Math.cos(x));
function koiNew(f,how){const len=KOIS.len[0]+(KOIS.len[1]-KOIS.len[0])*(f.big??=kr())**1.35;
 Object.assign(f,{p:new Float32Array(24),len,girth:len*.13,kind:koiCoat(f),seed:kr(),bold:f.nerve??kr(),bolt:null,guest:null,wary:0,bored:0,look:0,late:0,shade:null,bed:null,fade:0,blur:0,hit:[0,0,0],dir:[0,0,1],roll:0,mode:how,cruise:len**.7*3.9*kr(.55,.8),v:50,w:0,wp:0,phase:kr(0,6),amp:.2,hitU:3,side:1,goalT:0,goal:null,gait:1,gaitT:kr(1,3),lag:new Float64Array(7),tilt:new Float64Array(7),cur:new Float64Array(24),old:new Float64Array(24)});
 f.dice=1+Math.floor(kr()*2147483000);
 if(how==='in'){const k=(EYE-300)/EYE,over=kr()<.35,s=kr()<.5?-1:1;f.at=over?[W/2+s*kr(10,70),H/2-H/2*k-30-kr(0,20),-300]:[W/2+s*(W/2*k+30+kr(0,25)),H/2+kr(-.18,.12)*H,-300];f.goal=[W/2-s*kr(10,80),H/2+kr(-.12,.18)*H,330];f.goalT=9;f.v=f.cruise*koiPace*1.8;f.gaitT=5} // from behind your shoulder or over your head, close by, then in through the glass
 else{f.at=koiSpot(f,()=>[kr(M,W-M),kr(M+20,H-M-20),kr(...koiDeep(f))],o=>o.at);koiGoal(f)}
 const d=f.goal.map((g,i)=>g-f.at[i]);f.yaw=Math.atan2(d[0],d[2]);f.pitch=clamp(Math.atan2(d[1],Math.hypot(d[0],d[2])),-.6,.6);f.lag.fill(f.yaw);f.tilt.fill(f.pitch);koiBody(f);f.old.set(f.cur);f.p.set(f.cur);return f}
// ---------- the garden: what a finger is to a koi. It feels only how fast the fluid moves where it is: stirAt() (48-stir.js). Quiet draws it, haste drives it off
// bold, 0 to 1, is its own for the whole visit. A bold one comes at once and stays, flees only from a stronger push and is back sooner; a shy one never comes at all. Observed so of koi and other fish (research/koi-minds.md), though nobody has measured koi
// guests: at most so many at the finger; shy: below this none comes; flee: the alarm that makes the shyest and the boldest bolt; bend: seconds of the first C; beat: of the strong strokes after it
const MIND={guests:5,shy:.36,flee:[.07,.18],bend:.10,beat:[.35,.8],home:46};
// a hard flick is seen, too, by those it does not reach: the nearest few start, a short turn away and two strokes, and soon forget it. So it is never without an answer
const START={from:600,reach:430,few:3};
function koiStart(){if(typeof puffs==='undefined')return;for(const o of puffs){if(o.seen)continue;o.seen=true;if(Math.hypot(...o.v)<START.from)continue;
 const near=KOI.map(f=>[Math.hypot(...f.at.map((x,i)=>x-o.p[i])),f]).filter(([d,f])=>d<START.reach&&f.mode==='swim'&&!(f.rest>0)&&!f.spare&&!f.bolt&&!asleep(f)&&f.at[0]>0&&f.at[0]<W).sort((a,c)=>a[0]-c[0]).slice(0,START.few);
 for(const[d,f]of near){koiFlee(f,o.p,.15+.25*(1-d/START.reach));f.wary=3+4*(1-f.bold)}}}
// away from what moved the fluid, a little to its own side, never towards your eye
function koiFlee(f,from,by){const x=from?f.at[0]-from[0]:kr(-1,1),y=from?f.at[1]-from[1]:kr(-1,1),l=Math.hypot(x,y)||1;
 f.bolt={t:0,by,beat:MIND.beat[0]+(MIND.beat[1]-MIND.beat[0])*by,yaw:Math.atan2(x/l+kr(-.25,.25),.35+f.at[2]/900+kr(0,.3)),pitch:clamp(y/l*.5,-.5,.5)};f.guest=f.shade=null;f.look=f.tempt=f.bored=0}
function koiFeel(f,h){f.wary=Math.max(0,(f.wary||0)-h);f.bored=Math.max(0,(f.bored||0)-h);
 const S=stirAt(...f.at),s=S.alarm,q=MIND.flee[0]+(MIND.flee[1]-MIND.flee[0])*f.bold;
 if(s>q&&!(f.bolt&&f.bolt.t<.6)){const by=clamp((s-q)/(1-q),.15,1);koiFlee(f,S.at,by);f.wary=(8+22*(1-f.bold))*(.5+by);return}
 if(s>q*.4&&!f.bolt&&f.gait!==1){f.gait=1;f.gaitT=kr(1,2)} // only noticed: it swims on a little brisker
 const call=S.alarm>.05?0:S.call,g=f.guest;f.tempt=clamp((f.tempt||0)+(call>.05?call*1.4:-.5)*h,0,9); // the longer a finger lies quiet, and the nearer, the more it is drawn
 if(g){g.t+=h;if(call>.12){g.o=[...S.at];g.left=false}else if(!g.left){g.left=true;g.stay=Math.min(g.stay,g.t+kr(.3,2.5))}if(g.t>g.stay){f.guest=null;f.tempt=0;f.bored=kr(9,22);koiGoal(f)}}
 else if(call>.05&&!asleep(f)&&f.mode==='swim'&&!f.wary&&!f.bored&&f.bold>MIND.shy&&f.tempt>.45+(1-f.bold)*6&&KOI.filter(o=>o.guest).length<MIND.guests)f.guest={o:[...S.at],t:0,stay:7+12*f.bold+kr(0,5),way:Math.atan2(f.at[1]-S.at[1],f.at[0]-S.at[0])}}
// a finger comes down: the nearest bold one that has nothing better to do turns to it and comes about half the way, looks, and goes on. More taps call, as they always did
function koiTurn(){if(typeof spots==='undefined')return;for(const o of spots){if(o.seen)continue;o.seen=true;let best=null,d=1e9;for(const f of KOI){if(f.mode!=='swim'||f.rest>0||f.guest||f.bolt||f.wary||f.look>0||f.bold<.5||asleep(f)||f.spare)continue;const q=Math.hypot(...f.at.map((x,i)=>x-o.p[i]))*(1.6-f.bold);if(q<d){d=q;best=f}}
 if(!best)continue;const f=best,l=Math.hypot(...f.at.map((x,i)=>x-o.p[i])),k=clamp((l-f.len*.6-25)/l,0,.55);f.shade=null;f.look=f.goalT=5.5;f.gait=1;f.gaitT=5.5;f.goal=f.at.map((x,i)=>x+(o.p[i]-x)*k);f.goal[2]=Math.max(60,f.goal[2]);f.eye=[...o.p]}}
// the marble, while it lies or hardly moves, is a body among them: they keep off it by the same two rules as from each other, and it, being heavy, stays. One that flies is no body: it goes through them. In a round they know nothing of it
const STONE={at:[0,0,0],cur:new Float64Array(24),len:2*R,girth:R,v:0,rest:0,mode:'swim',fade:1,seed:0},BODIES=[];
function koiBodies(){BODIES.length=0;BODIES.push(...KOI);if(koiMinds&&Math.hypot(b.vx,b.vy,b.vz)<250){STONE.at[0]=b.x;STONE.at[1]=b.y;STONE.at[2]=b.z;for(let i=0;i<24;i++)STONE.cur[i]=STONE.at[i%3];BODIES.push(STONE)}return BODIES}
// no body lies in another: whoever is too close to one, wherever along the two backs, is carried off sideways, softly. Of two that hang about it counts what you see, so there depth separates little; two that swim may pass before one another
function koiApart(h){const B=koiBodies();for(const f of B)f.off=[0,0,0];for(let i=0;i<B.length;i++)for(let j=0;j<i;j++){const a=B[i],c=B[j];if(a.rest>0||c.rest>0||!a.fade||!c.fade||a.bolt||c.bolt||a.mode!=='swim'||c.mode!=='swim')continue;const lazy=f=>f.v<f.len*.3,e=a!==STONE&&lazy(a)&&lazy(c)?.3:1,L=(a.len+c.len)*.75;if(Math.abs(a.at[0]-c.at[0])>L||Math.abs(a.at[1]-c.at[1])>L||Math.abs(a.at[2]-c.at[2])*e>L)continue;
  let q=1e9,v=null;for(let m=0;m<8;m++)for(let n=0;n<8;n++){const x=a.cur[m*3]-c.cur[n*3],y=a.cur[m*3+1]-c.cur[n*3+1],z=(a.cur[m*3+2]-c.cur[n*3+2])*e,l=Math.hypot(x,y,z);if(l<q){q=l;v=[x,y,z]}}
  const need=(a.girth+c.girth)*1.15+8;if(q>=need)continue;if(q<3){const w=a.seed>c.seed?1:-1;v=[w*.3,w,0];q=1}const s=46*Math.min(1,(need-q)/need*1.6)/q;for(let k=0;k<3;k++){a.off[k]+=v[k]*s;c.off[k]-=v[k]*s}}
 for(const f of KOI){const o=f.slide||(f.slide=[0,0,0]);for(let k=0;k<3;k++){o[k]+=(clamp(f.off[k],-60,60)-o[k])*(1-Math.exp(-3*h));f.at[k]+=o[k]*h}if(f.shade){f.shade.x+=o[0]*h;f.shade.y=Math.max(SHADE.under[0],f.shade.y+o[1]*h);f.shade.z+=o[2]*h}}}
// ---------- shade. Koi like to stand under a lily pad, out of the light. A pull, not a rule: the shyer one is, the likelier it goes there next; it hangs there a while just under the leaf, slowly fanning, moves along when the leaf drifts, and swims on. The others cross the light. A pad has room for as many as fit
const SHADE={most:.45,stay:[9,24],under:[34,120]}; // most: the share of the school that rests at once; under: how far below the skin of the fluid
const pads=()=>typeof PADS==='undefined'?[]:PADS;
function koiShade(f){const P=pads();f.shade=null;if(!P.length||KOI.filter(o=>o.shade).length>=KOI.length*SHADE.most||kr()>.72-.45*f.bold)return false;
 let best=null,d=1e9;for(const p of P){const full=KOI.filter(o=>o!==f&&o.shade&&o.shade.p===p).length>=Math.max(1,Math.floor(p.r/30));if(full||p.r<f.len*.3)continue;const q=Math.hypot(p.x-f.at[0],(p.z-f.at[2])*.7)+kr(0,260);if(q<d){d=q;best=p}}
 if(!best)return false;const a=kr(0,6.283),e=kr(0,.45)*best.r;f.shade={p:best,x:Math.cos(a)*e,z:Math.sin(a)*e,y:kr(...SHADE.under)+f.girth,t:0,stay:kr(...SHADE.stay)*(1.2-.5*f.bold),in:false};f.goalT=40;return true}
// its place, wherever the leaf is now
function koiUnder(f,h,d){const s=f.shade,g=[s.p.x+s.x,M+s.y,clamp(s.p.z+s.z,90,BACK-60)];for(let a=0;a<3;a++)d[a]=g[a]-f.at[a];const l=Math.hypot(...d);if(l<f.len*.55+18)s.in=true;else if(l>s.p.r*1.5+90)s.in=false;if(s.in&&(s.t+=h)>s.stay||f.goalT<1){f.shade=null;f.goalT=-1}
 if(!s.in)return l;for(let a=0;a<3;a++){f.at[a]+=d[a]*(1-Math.exp(-.35*h))}d[0]=f.dir[0];d[1]=0;d[2]=f.dir[2];return 1e3} // there it keeps the way it came in, and is carried along
// ---------- night. Before the first touch the garden is almost dark, and they are asleep: low over the floor, hardly moving, a slow fin now and then. As the light comes they wake one by one, the bold first
const dawn=()=>typeof DAWN==='undefined'?1:DAWN.k,WAKE=[.3,5.5]; // DAWN.k: 0 night, 1 day; seconds until the boldest and the shyest are up
const asleep=f=>koiMinds&&!f.woken&&f.mode==='swim'&&f.bold<.93; // the very boldest one is up all night: it is the one that comes to look when a drop falls
function koiSleep(f,h){if(dawn()>.03&&(f.wakeIn=(f.wakeIn??WAKE[0]+(WAKE[1]-WAKE[0])*(1-f.bold)*(dawn()>.97?.3:1))-h)<=0||f.bolt){f.woken=true;f.gait=1;f.gaitT=kr(2,3.5);f.goalT=-1;return false}return true}
// each sleeps in a bed of its own, near the floor, clear of the others and of the marble as you see them: singly, or two not far apart. bed: x as a share of the width, up: how high over the floor, z
function koiBed(f){let best=null,far=-1;const eye=(x,y,z,len)=>{const e=project([x,y,z]);return[e.x,e.y,len*e.s]},rest=KOI.filter(o=>o!==f&&o.bed).map(o=>eye(o.bed.x*W,H-M-o.bed.up,o.bed.z,o.len));rest.push(eye(b.x,b.y,b.z,2*R));
 for(let i=0;i<150&&far<1.6;i++){const g={x:kr(.5*f.len/W,1-.5*f.len/W),up:kr(24,H*.3),z:kr(90,BACK-90),in:false},p=eye(g.x*W,H-M-g.up,g.z,f.len),k=Math.min(...rest.map(o=>Math.hypot(p[0]-o[0],p[1]-o[1])/(.5*(p[2]+o[2]))));if(k>far){far=k;best=g}}return best}
// it swims there if it is not there yet; there it lies, the way it came in, and moves a fin
function koiLie(f,h,d){const g=f.bed??=koiBed(f),to=[g.x*W,H-M-g.up,g.z];for(let i=0;i<3;i++)d[i]=to[i]-f.at[i];const l=Math.hypot(...d);if(l<f.len*.5+18)g.in=true;if(!g.in)return l;for(let i=0;i<3;i++){f.at[i]+=(d[i]-f.dir[i]*f.v/.35)*(1-Math.exp(-.35*h));d[i]=i===1?0:f.dir[i]}return 1e3} // what its fins push it forward, the pull takes back
// a flight: the body bends into a C, head away; then strong strokes; then it glides, slower and slower. Returns true while it lasts
function koiBolt(f,h){const o=f.bolt;o.t+=h;const e=turnTo(o.yaw-f.yaw),b=o.t<MIND.bend,k=b?1:.45;f.w+=(clamp(e*16,-15,15)*k-f.w)*(1-Math.exp(-(b?45:14)*h));f.yaw+=f.w*h;f.wp+=(clamp((o.pitch-f.pitch)*8,-5,5)*k-f.wp)*(1-Math.exp(-30*h));f.pitch+=f.wp*h;
 const go=o.t>MIND.bend*.6&&o.t<MIND.bend+o.beat,top=f.len**.5*(55+75*o.by);f.v+=((go?top:f.cruise*koiPace)-f.v)*(1-Math.exp(-(go?11:1.5)*h));f.amp+=((go?.42:.05)-f.amp)*(1-Math.exp(-(go?14:5)*h));f.phase+=6.283*(go?Math.min(9,f.v/(.72*f.len)+2.5):.5)*h;
 if(o.t>MIND.bend+o.beat+.9){f.bolt=null;f.mode='swim';f.w=clamp(f.w,-1.3,1.3);koiGoal(f);return false}return true}
// a guest: towards its own place round the finger, near the glass, slowly at the end; there it hangs, looks at the fingertip, noses up to it and draws back
function koiVisit(f,h,d){const g=f.guest,o=g.o,all=KOI.filter(x=>x.guest).sort((a,b)=>a.guest.way-b.guest.way),n=all.length,i=all.indexOf(f),near=g.near=Math.hypot(o[0]-f.at[0],o[1]-f.at[1])<f.len*1.6+30&&f.at[2]<190;
 if(n>1){const a=all[(i+1)%n].guest.way-g.way+(i===n-1?6.283:0),b=g.way-all[(i+n-1)%n].guest.way+(i===0?6.283:0);g.way+=(a-b)*.5*h} // they make room for each other all round
 const nose=.5+.5*Math.sin(kTime*.9+f.seed*40),r=f.len*.36+10+22*(1-nose),z=MIND.home+26*f.seed+(i%2)*22,to=[o[0]+Math.cos(g.way)*r,o[1]+Math.sin(g.way)*r,z];
 if(!near){for(let a=0;a<3;a++)d[a]=to[a]-f.at[a];return Math.hypot(...d)}
 // near: it looks at the finger; its speed is what brings its middle to its place, on or back
 g.creep=clamp(((to[0]-f.at[0])*f.dir[0]+(to[1]-f.at[1])*f.dir[1]+(to[2]-f.at[2])*f.dir[2])*1.1,-14,f.cruise*koiPace*.9);
 const s=1-Math.exp(-1.3*h);f.at[0]+=(to[0]-f.at[0])*s*.5;f.at[1]+=(to[1]-f.at[1])*s*.5;f.at[2]+=(to[2]-f.at[2])*s*.5;d[0]=o[0]-f.at[0];d[1]=o[1]-f.at[1];d[2]=clamp(18-f.at[2],-40,10);return Math.hypot(...d)}
// the coat that is worn least just now, so that all eight are to be seen
function koiCoat(f){const n=Array(8).fill(0);for(const o of KOI)if(o!==f&&o.at)n[o.kind]++;const least=Math.min(...n),c=[];n.forEach((x,i)=>x===least&&c.push(i));return c[Math.floor(kr(0,c.length-.001))]}
// how deep it likes to be: some near, where you see them well, some far down in the dark, the others between
const koiDeep=f=>[[140,470],[380,900],[850,BACK-60]][f.zone];
// of a few places the one that is farthest from where the others are, as you see it: never a crowd at one spot
function koiSpot(f,make,where){let best=null,far=-1;for(let k=0;k<5;k++){const p=make(),a=project(p);let d=1e9;for(const o of KOI){if(o===f||!o.at||o.rest>0)continue;const q=where(o);if(q){const e=project(q);d=Math.min(d,Math.hypot(a.x-e.x,a.y-e.y)+Math.abs(p[2]-q[2])*.12)}}if(d>far){far=d;best=p}}return best}
// where to next: across to the other side and often out through the wall, a turn in the dark, and back in somewhere else
function koiGoal(f){const side=f.at[0]<W/2?1:-1,[a,b]=koiDeep(f);
 f.goal=koiSpot(f,()=>[W/2+side*(W/2+kr(-110,80)),clamp(f.at[1]+kr(-260,260),M+10,H-M-10),clamp(f.at[2]+kr(-190,190),a,b)],o=>o.goal);f.goalT=kr(7,13)/koiPace}
// the spine from its angles, so its length can never change: where the body follows the head, plus the wave that grows towards the tail. Held at the third joint, so the head sways a little against the tail
function koiBody(f){const n=7,g=f.len/n,Y=[],c=f.cur;for(let i=0;i<n;i++)Y[i]=f.lag[i]+f.amp*(.12+.88*(i/6)**1.4)*Math.sin(f.phase-i*.72);
 const most=.46;for(let i=3;i<n;i++)Y[i]=Y[i-1]+clamp(Y[i]-Y[i-1],-most,most);for(let i=1;i>=0;i--)Y[i]=Y[i+1]+clamp(Y[i]-Y[i+1],-most,most);
 const way=i=>{const q=Math.cos(f.tilt[i]);return[q*Math.sin(Y[i]),Math.sin(f.tilt[i]),q*Math.cos(Y[i])]};
 for(let a=0;a<3;a++)c[6+a]=f.at[a];for(let i=2;i<n;i++){const d=way(i);for(let a=0;a<3;a++)c[(i+1)*3+a]=c[i*3+a]-d[a]*g}for(let i=1;i>=0;i--){const d=way(i);for(let a=0;a<3;a++)c[i*3+a]=c[(i+1)*3+a]+d[a]*g}}
function koiMind(f,h){f.goalT-=h;f.gaitT-=h;const d=[0,1,2].map(a=>f.goal[a]-f.at[a]),free=f.mode!=='swim';if(koiMinds&&!f.spare)koiFeel(f,h);const sleeps=asleep(f)&&koiSleep(f,h);if(f.guest||f.bolt)f.shade=null;
 const bolt=f.bolt&&koiBolt(f,h),l=(f.guest?koiVisit(f,h,d):f.shade?koiUnder(f,h,d):sleeps?koiLie(f,h,d):Math.hypot(...d))||1,still=sleeps&&!!f.bed?.in||f.shade&&f.shade.in,near=f.guest&&f.guest.near;if(f.guest)f.goalT=9;const look=f.look>0&&!f.guest&&!f.bolt;f.look=look?f.look-h:0;if(look&&l<60)for(let a=0;a<3;a++)d[a]=f.eye[a]-f.at[a]; // there: it only looks
 // two of them side by side drift apart, softly: room enough for each
 if(!free)for(const o of koiBodies())if(o!==f&&!(o.rest>0)&&!(o.spare&&!o.fade)){const x=f.at[0]-o.at[0],y=f.at[1]-o.at[1],z=f.at[2]-o.at[2],q=Math.hypot(x,y,z),m=(f.len+o.len)*(f.guest&&o.guest?.45:.75);if(q<m&&q>1){const k=l*.8*(1-q/m)/q;d[0]+=x*k;d[1]+=y*k;d[2]+=z*k}}
 if(!bolt){if(f.goalT<0||l<70&&!f.spare&&!f.guest&&!f.shade&&!look){if(f.mode==='in')f.mode='swim';if(f.mode==='swim'&&!sleeps&&(!koiMinds||!koiShade(f)))koiGoal(f)}
 if(still)f.gait=2;else if(f.gaitT<0){const x=kr();f.gait=f.gait===1?(x<.18?2:0):1;f.gaitT=f.gait===1?kr(1.4,3.4):f.gait===0?kr(.8,2):kr(1.5,3.5)} // beats, glides, and now and then all but hangs still
 let e=turnTo(Math.atan2(d[0],d[2])-f.yaw);if(Math.abs(e)>2.4)e=Math.abs(e)*f.side;else f.side=Math.sign(e)||f.side; // once it has chosen a side it keeps turning that way
 const lim=near?1.1:look?2.2:f.guest?1.7:f.gait===2&&!free?.4:1.3,steep=look?.85:.45,tp=clamp(Math.atan2(d[1],Math.hypot(d[0],d[2])),-steep,steep); // for something right above it a koi tilts up further than it ever swims
 f.w+=(clamp(e*1.6,-lim,lim)-f.w)*(1-Math.exp(-3*h));f.yaw+=f.w*h;f.wp+=(clamp((tp-f.pitch)*1.6,-.7,.7)-f.wp)*(1-Math.exp(-4*h));f.pitch+=f.wp*h;
 // speed: the tail drives it, the water takes it back
 const beat=free||f.spare||f.gait===1,goal=near?f.guest.creep:f.cruise*koiPace*(still?.10:look?(f.look>4?2.2:1.3)*clamp((l-20)/70,.08,1):f.guest?1.15+.5*Math.min(1,l/500):free||f.spare?1.45:f.gait===1?1.12:f.gait===0?.65:.15);f.v+=(goal-f.v)*(1-Math.exp(-(beat?1.6:.8)*h));
 f.amp+=((beat?.34:still?.055+.045*Math.sin(kTime*.5+f.seed*30):f.gait===0?.09+.3*Math.min(1,Math.abs(f.w)):.10)-f.amp)*(1-Math.exp(-5*h));f.phase+=6.283*Math.max(.38,f.v/(.72*f.len))*h}
 // the body follows the way the head went; standing still it straightens slowly
 f.lag[0]=f.yaw;f.tilt[0]=f.pitch;const flow=Math.min(.9,(f.v/(f.len/7)+1.5)*h);for(let i=6;i>0;i--){f.lag[i]+=(f.lag[i-1]-f.lag[i])*flow;f.tilt[i]+=(f.tilt[i-1]-f.tilt[i])*flow}
 for(let i=1;i<7;i++){f.lag[i]=f.lag[i-1]+clamp(f.lag[i]-f.lag[i-1],-.3,.3);f.tilt[i]=f.tilt[i-1]+clamp(f.tilt[i]-f.tilt[i-1],-.2,.2)}
 const c=Math.cos(f.pitch);f.dir=[c*Math.sin(f.yaw),Math.sin(f.pitch),c*Math.cos(f.yaw)];for(let a=0;a<3;a++)f.at[a]+=f.dir[a]*f.v*h;f.roll+=(clamp(f.w*.28,-.45,.45)-f.roll)*(1-Math.exp(-5*h));koiBody(f);
 if(f.guest||f.bolt){let z=9;for(let i=0;i<8;i++)z=Math.min(z,f.cur[i*3+2]);if(z<9)f.at[2]+=(9-z)*(1-Math.exp(-30*h));if(z<2){const m=2-z;f.at[2]+=m;for(let i=0;i<8;i++)f.cur[i*3+2]+=m}} // whatever it does so close to you, it stays behind the glass
 if(f.late>0)f.late-=h;else f.fade=clamp(f.fade+h*(f.spare?-.4:f.mode==='in'?4:.5),0,1);return f.mode==='out'&&f.cur[23]>BACK+40}
function koiTick(h){kTime+=h;koiPace+=(koiHere().pace-koiPace)*(1-Math.exp(-h/1.5));if(koiMinds){koiTurn();koiStart();koiApart(h)}
 for(const f of KOI){f.old.set(f.cur);if(f.rest>0){if((f.rest-=h)<=0)koiNew(f,'in');continue}if(f.spare&&!f.fade)continue; // rests, unseen, until the phone has room for it again
  const dice=kDice;kDice=f.dice;const gone=koiMind(f,h);f.dice=kDice;kDice=dice;if(gone){f.fade=0;f.blur=0;f.rest=kr(.5,3)}} // each has a dice of its own
 // now and then the one that is deepest leaves through the back, and another comes from where you are
 if((kNext-=h)<0){const c=KOI.filter(f=>f.mode==='swim'&&!(f.rest>0)&&!f.spare);if(c.length>koiRoom()-2){const f=c.reduce((a,x)=>x.at[2]>a.at[2]?x:a);f.mode='out';f.goal=[W/2+kr(-90,90),H/2+kr(-160,160),BACK+900];f.goalT=99}kNext=kr(14,28)}}
// how many there is room for: fewer in a round, and fewer on a phone that is short of breath
const koiRoom=()=>{const n=koiHere().n;return Math.max(4,Math.round(n*(.45+.55*Math.min(1,koiDetail/.8))))};
// one leaves: it turns towards the depth and is lost there, each after a moment of its own; called back in the middle it simply turns round. One that was gone comes out of the dark at a new place, the same fish
function koiLeave(f){f.spare=true;f.late=.5+1.2*f.seed;f.guest=f.shade=null;f.look=0;if(f.mode==='swim'){f.goal=[f.at[0]+(W/2-f.at[0])*.4,f.at[1]+(H/2-f.at[1])*.3,BACK+400];f.goalT=99}}
function koiReturn(f){f.spare=false;if(f.rest>0)return;if(!f.fade){const{kind,seed}=f;koiNew(f,'swim');f.kind=kind;f.seed=seed}else if(f.mode==='swim')koiGoal(f);f.late=f.fade?0:.2+2.2*f.seed}
// a round begins: whoever stays forgets the finger, comes out of the shade or out of its sleep and swims on; a flight is flown to its end. It ends: they have their minds back
function koiRound(minds){koiMinds=minds;if(!minds)for(const f of KOI){f.woken=true;f.tempt=0;const was=f.guest||f.shade||f.look>0;f.guest=f.shade=null;f.look=0;if(was&&!f.spare&&f.mode==='swim')koiGoal(f)}}
// the nearest that the marble's way through this frame, a to c, comes to one bone of the spine, p to q: how far, and where along the bone (two straight pieces, closest points)
function koiNear(a,c,p,q){const u=[0,1,2].map(i=>c[i]-a[i]),v=[0,1,2].map(i=>q[i]-p[i]),w=[0,1,2].map(i=>a[i]-p[i]),A=dot3(u,u),B=dot3(u,v),C=dot3(v,v),D=dot3(u,w),E=dot3(v,w),n=A*C-B*B;let s=n>1e-6?clamp((B*E-C*D)/n,0,1):0,k=clamp((B*s+E)/C,0,1);if(A>1e-9)s=clamp((B*k-D)/A,0,1);return[Math.hypot(...w.map((x,i)=>x+u[i]*s-v[i]*k)),k]}
// the school as it is met for the first time: already swimming for a while, spread over the room; one comes in past you a little later. Those of middle size stay for a round: three near, one deep, one between
function koiSchool(){const n=SCHOOL.garden.n,{near,far}=KOIS,who=Math.floor(kr(0,n-.001));for(let i=0;i<n;i++){const f={nerve:((i*9+who)%n+.5)/n,zone:i<near?0:i<near+far?2:1,big:((i*5)%n+.5)/n};KOI.push(f);koiNew(f,'swim');f.fade=1;f.woken=dawn()>.5;if(asleep(f)){const g=f.bed=koiBed(f);g.in=true;f.at=[g.x*W,H-M-g.up,g.z];koiBody(f);f.old.set(f.cur)}}
 const fit=KOI.slice().sort((a,c)=>Math.abs(a.len-87)-Math.abs(c.len-87)),stay=[3,1,1].flatMap((k,z)=>fit.filter(f=>f.zone===z).slice(0,k));[...stay,...KOI.filter(f=>!stay.includes(f))].forEach((f,i)=>f.rank=i);
 for(const f of KOI)if(f.rank>=koiRoom()){f.spare=true;f.fade=0}for(let i=0;i<240;i++)koiTick(KH);const f=stay[2];f.rest=3.5;f.fade=0;for(const g of KOI)g.p.set(g.cur)}
function koiStep(dt){if(!W)return;const minds=koiHere()===SCHOOL.garden;if(minds!==koiMinds)koiRound(minds);if(!KOI.length)koiSchool();{const n=koiRoom();for(const f of KOI)if(f.rank>=n!==!!f.spare)f.spare?koiReturn(f):koiLeave(f)}
 koiStep.left=(koiStep.left||0)+dt;let n=0;while(koiStep.left>=KH&&n++<12){koiStep.left-=KH;koiTick(KH)}const k=clamp(koiStep.left/KH,0,1);
 const m=[b.x,b.y,b.z],from=kLast&&Math.hypot(m[0]-kLast[0],m[1]-kLast[1],m[2]-kLast[2])<22000*dt+40?kLast:m;kLast=m;
 for(const f of KOI){for(let i=0;i<24;i++)f.p[i]=f.old[i]+(f.cur[i]-f.old[i])*k;if(f.rest>0){f.fade=0;continue}
  let best=1e9;if(f.fade>.25&&Math.hypot(m[0]-f.at[0],m[1]-f.at[1],m[2]-f.at[2])<f.len+R*2+Math.hypot(m[0]-from[0],m[1]-from[1],m[2]-from[2])){for(let i=0;i<7;i++){const[d,k]=koiNear(from,m,[f.p[i*3],f.p[i*3+1],f.p[i*3+2]],[f.p[i*3+3],f.p[i*3+4],f.p[i*3+5]]),x=(i+k)/7,g=f.girth*.75*Math.sqrt(Math.max(.1,1-((x-.38)/.75)**2)),e=d-g-R*.7;if(e<best){best=e;if(e<0)f.hitU=i+k}}}
  f.blur=best<0?1:Math.max(0,f.blur-dt/KOIS.heal);
  const i=Math.min(6,Math.floor(f.hitU)),q=f.hitU-i;for(let a=0;a<3;a++)f.hit[a]=f.p[i*3+a]*(1-q)+f.p[i*3+3+a]*q}}
