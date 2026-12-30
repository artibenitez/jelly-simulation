// ---------- the hoop: a rigid glass ring that floats in the fluid, always square to you, near or far. Clean through it, from either side, scores
const RIM={near:2.25,far:2.5,tube:.17,e:.65,mu:.25}; // radii in marble radii, a far one a little larger; how much a hit on the rim gives back, and how much it grips
let hoop=null,score=0,wait=.9,lastZ=-9999,over=0,rimmed=-9,scoreOn=0,going=0,dim=1;
const SCORE={age:9,clean:0,broke:true,n:0,worth:2},WAVE={age:9,at:[0,0,0],amp:0,shards:0,axis:[0,1,0],Q:1};
const HEFT={pull:150,thick:.60,form:.00055}; // the marble in the fluid: its weight less what the fluid bears and must be pushed aside, then how thick the fluid is, slow and fast
// anywhere in the box: k is how deep, 0 near to 1 far; the farther, the harder. Never at the depth of the last one, never on top of the marble
const SPOT={near:260,far:BACK-150},deepOf=z=>clamp((z-SPOT.near)/(SPOT.far-SPOT.near),0,1);
// the depths come in phrases of four: one close, one farther, one far, one farther still, and home again. Each step is a stretch, not a point
const PHRASE=[[0,.28],[.18,.52],[.42,.76],[.66,1]];let verse=0;
// a hand shakes as much on a small screen as on a large one, so where the world is drawn small the hoop is a little larger in it, and the other way round
const ringFor=k=>(RIM.near+(RIM.far-RIM.near)*k)*R*clamp(Math.sqrt(.927/zoom),.82,1.12);
// the gauntlet: what the rings do by now. from: the share of the round at which a stage begins. wide, high, deep: how far they swing to either side, up and down, in and out; turn: how fast, radians a second of the world; ring: how large they are
// 1. still, a friendly welcome. 2. they set off, slowly from side to side. 3. across the room, any way, plainly moving. 4. smaller, in fast circles, and in and out as well
const STAGE=[{from:0,wide:0,high:0,deep:0,turn:0,ring:1},{from:10/30,wide:85,high:0,deep:0,turn:1.35,ring:.86},{from:14/30,wide:116,high:130,deep:0,turn:2.4,ring:.80},{from:20/30,wide:104,high:128,deep:130,turn:2.6,ring:.80}],EASE=.35; // EASE: seconds in which a ring picks up speed: nothing ever jerks
// the clock alone brings the stages on, at 10, 14 and 20 seconds, so that they fall on the bars of the tune (two seconds each). Letting skill hurry them was tried: it cost a practised player three hits in a hundred throws, and took the rings out of step with the music
let staged=0; // the last stage the ear was told of
const stage=()=>{const p=press();let i=3;while(p<STAGE[i].from)i--;return i},hard=()=>stage()/3;
// where a ring may go: never through a wall, never out at the glass or into the back
const roamOf=(Q,T)=>{const m=M+Q+T+R*.6;return[[m,W-m],[m,H-m],[SPOT.near,SPOT.far]]};
// its path: on each axis a swing of `amp` about `mid`, all in one rhythm, in and out half as fast. th: how far round it is; w: how fast it goes now, W: how fast it wants to. Laid so that it goes through where the ring is, and it starts from rest
function setOff(h,i,c,round){const S=STAGE[i],L=roamOf(h.Q,h.T),a=2*Math.PI*Math.random(),line=[Math.cos(a),Math.sin(a),1],amp=[S.wide,S.high,S.deep].map((x,k)=>Math.min(x*(i===2?Math.abs(line[k]):1),(L[k][1]-L[k][0])/2));if(i===2&&amp[0]<45)amp[0]=Math.min(45,(L[0][1]-L[0][0])/2);
 h.mid=c.map((x,k)=>clamp(x,L[k][0]+amp[k],L[k][1]-amp[k]));h.ph=c.map((x,k)=>amp[k]?Math.asin(clamp((x-h.mid[k])/amp[k],-1,1)):0);if(round){h.ph=[a,a+(Math.random()<.5?1:-1)*Math.PI/2,a]}h.amp=amp;h.th=h.w=0;h.want=S.turn;h.stage=i}
// how far round it will be in h seconds of the world, and how fast it goes then; where the ring is by then, and its speed. sure() and help() ask the same, or the glow would lie
const turned=(o,h)=>o.th+o.want*h+(o.w-o.want)*EASE*(1-Math.exp(-h/EASE)),pacing=(o,h)=>o.want+(o.w-o.want)*Math.exp(-h/EASE);
const place=(h=0,o=hoop)=>{const a=turned(o,h);return o.mid.map((x,k)=>x+o.amp[k]*Math.sin(o.ph[k]+a*(k===2?.5:1)))};
const drift=(h=0,o=hoop)=>{const a=turned(o,h),w=pacing(o,h);return o.mid.map((x,k)=>{const r=k===2?.5:1;return o.amp[k]*r*w*Math.cos(o.ph[k]+a*r)})};
// a ring still there when a new stage begins: a still one sets off from where it is, a moving one goes faster on the same path. Never while a throw is in the air, or it would miss what was aimed at
function restage(){if(!hoop||hoop.won||hoop.stage===stage()||holder===null&&Math.hypot(b.vx,b.vy,b.vz)>110)return;if(hoop.stage)Object.assign(hoop,{want:STAGE[stage()].turn,stage:stage()});else setOff(hoop,stage(),hoop.c)}
function spawn(k,tries=0){const rnd=(a,b)=>a+Math.random()*(b-a),deep=k===undefined?rnd(...PHRASE[verse%4]):k,z=SPOT.near+(SPOT.far-SPOT.near)*deep,i=stage(),Q=Math.max(1.55*R,ringFor(deep)*STAGE[i].ring),T=RIM.tube*R,L=roamOf(Q,T),o={Q,T};setOff(o,i,[rnd(...L[0]),rnd(...L[1]),z],i===3);const c=place(0,o);
 if(tries<60&&(k===undefined&&Math.abs(z-lastZ)<.17*(SPOT.far-SPOT.near)||Math.hypot(b.x-c[0],b.y-c[1],b.z-z)<Q+2.2*R))return spawn(k,tries+1);lastZ=z;if(k===undefined)verse++;
 hoop=Object.assign(o,{c,axis:[0,0,1],grow:0,v:0,glow:0,hit:0});over=side();going=0;rimmed=-9;pop(.62,260,.75)}
// the room changes shape: the hoop keeps its place in it, and its path fits again
function carry(ow,oh){if(!hoop)return;const{mid,amp,c,Q,T}=hoop,m=M+Q+T+R*.6;[[ow,W],[oh,H]].forEach(([o,n],i)=>{const k=(n-2*m)/(o-2*m);amp[i]=Math.min(amp[i],(n-2*m)/2);mid[i]=clamp(m+(mid[i]-m)*k,m+amp[i],n-m-amp[i])});place().forEach((x,i)=>c[i]=x);over=side();going=0}
// a throw flown ahead in thought, by the same drag, weight and spin, to where the hoop will be by then: how far beside its middle it comes, or null when a wall or the fluid stops it first
function fly(v,sp,late=0){const p=[b.x,b.y,b.z],h=1/120;v=[...v];let rel=p[2]-place(late)[2]; // late: seconds until it leaves the hand
 for(let i=0;i<360;i++){const o=[...p];sp=whirl(v,sp,h);glide(p,v,h);const c=place(late+h*(i+1)),now=p[2]-c[2];
  if(now>=0){const g=rel/(rel-now),e=place(late+h*(i+g));return[o[0]+(p[0]-o[0])*g-e[0],o[1]+(p[1]-o[1])*g-e[1]]}rel=now;if(v[2]<25||p[0]<M+R||p[0]>W-M-R||p[1]<M+R||p[1]>H-M-R)return null}return null}
// it is on its way through the hoop, or in it: then a tap has to wait
const scoring=()=>!!hoop&&!hoop.won&&hoop.grow>=.6&&(going!==0||b.vz>25&&b.z<hoop.c[2]&&(()=>{const m=fly([b.vx,b.vy,b.vz],b.spin);return!!m&&Math.hypot(...m)<hoop.Q-R*.7})());
// help with aiming, for a hold: the hoop glows while letting go now, standing still, would score
function sure(){const f=fing.get(holder);if(!f||f.up||!hoop||hoop.won||b.hold<.25||b.z>REACH)return false;const s=arm(b.power),m=fly(under(f.tx,f.ty).ray.map(x=>x*s),b.spin,PACE/60);return!!m&&Math.hypot(...m)<hoop.Q-R*.95}
// help for a flick, which nobody can aim to the point: one that would pass close by leaves the hand turned part of the way towards the hoop. A wild one gets nothing, the speed stays the flick's own, and late in the round it helps less
const HELP={turn:.125,near:150,pull:.72};
function help(v,sp){if(!hoop||hoop.won||hoop.grow<.6)return v;const m=fly(v,sp),l=m?Math.hypot(...m):1e9;if(l>HELP.near)return v;const k=HELP.pull*(1-.2*hard())*Math.min(1,2-2*l/HELP.near)*v[2]/(hoop.c[2]-b.z),o=[m[0]*k,m[1]*k],V=Math.hypot(...v),c=Math.min(1,HELP.turn*V/Math.max(1,Math.hypot(...o))),d=[v[0]-o[0]*c,v[1]-o[1]*c,v[2]],q=V/Math.hypot(...d);return d.map(x=>x*q)} // never turned more than HELP.turn, about seven degrees: more, and it feels like somebody else's hand
// a pop in the fluid where the hoop is: four pushes outward from the ring, a shell of light, and bits of glass
// the score as a hologram: where the glass broke, moved in just far enough to be read whole, facing you and swinging a little. Gives its middle, its right and up, and how far it is unfolded
const HOLO={at:[0,0,0],from:.11,len:.80,flip:.36,z:4},board=()=>SCORE.age-HOLO.from<HOLO.flip?'+'+SCORE.worth:String(score); // first what it was worth, then what you have; folded up again as the next hoop lights
function hologram(){const a=SCORE.age-HOLO.from;if(!scoreOn||a<0||a>HOLO.len||!SCORE.broke)return null;const V=view(),n=board().length*4-1,p=project(HOLO.at),k=1/p.s,cell=Math.min(W*.62/n,H*.05,20),hw2=n*cell/2+14,hh2=cell*2.5+14;
 const sx=clamp(p.x,M+hw2,W-M-hw2),sy=clamp(p.y-24*Math.min(1,a*3),M+hh2+8,H-M-hh2-50),q=[0,1,2].map(i=>V.eye[i]+(V.fwd[i]*V.focal+V.right[i]*(sx-W/2)+V.up[i]*(sy-H/2))*k),g=calm?0:-1.05*Math.exp(-a*4.2)+.34*Math.sin(a*2.3),c=Math.cos(g),s=Math.sin(g);
 const open=Math.min(1,a/.13),shut=clamp((HOLO.len-a)/.22,0,1)*clamp(Math.abs(a-HOLO.flip)/.09,0,1);return{at:q,right:V.right.map((x,i)=>x*c+V.fwd[i]*s),up:V.up,cell:cell*k,open:open*open*(3-2*open)*shut,a}}
function pop(f,shards,amp){const{c,axis,Q}=hoop,u=Math.abs(axis[0])<.9?[1,0,0]:[0,1,0],k=dot3(u,axis),e1=u.map((x,i)=>x-axis[i]*k),l=Math.hypot(...e1),A=e1.map(x=>x/l),B=[axis[1]*A[2]-axis[2]*A[1],axis[2]*A[0]-axis[0]*A[2],axis[0]*A[1]-axis[1]*A[0]];
 Object.assign(WAVE,{age:0,at:[...c],amp:calm?amp*.3:amp,shards:calm?0:shards,axis:axis.map(x=>x*(hoop.way||1)),Q});if(!gpu)return;
 for(let i=0;i<4;i++){const g=i*Math.PI/2+.4,n=A.map((x,j)=>x*Math.cos(g)+B[j]*Math.sin(g));gpu.hits.push({x:0,y:0,f,nx:0,ny:0,n:0,w:true,wx:c[0]+n[0]*Q,wy:c[1]+n[1]*Q,wz:c[2]+n[2]*Q,rx:-n[0],ry:-n[1],nz:-n[2]})}}
const side=()=>hoop?(b.x-hoop.c[0])*hoop.axis[0]+(b.y-hoop.c[1])*hoop.axis[1]+(b.z-hoop.c[2])*hoop.axis[2]:0; // on which side of the ring the marble is, and how far
// a solid ball against the ring's bar: q is the nearest point of its middle line
// everything is reckoned from the ring as it moves: u is its speed, and it is far too heavy for the marble to push
function bar(q,T,held,u){const d=[b.x-q[0],b.y-q[1],b.z-q[2]],l=Math.hypot(...d),m=R+T;if(l>=m||l<1e-6)return false;const n=d.map(x=>x/l);b.x=q[0]+n[0]*m;b.y=q[1]+n[1]*m;b.z=q[2]+n[2]*m;
 const V=[b.vx-u[0],b.vy-u[1],b.vz-u[2]],vn=dot3(V,n);if(vn<0){const e=held?.2:-vn<70?0:RIM.e,j=-(1+e)*vn,t=V.map((x,i)=>x-vn*n[i]),tl=Math.hypot(...t),f=tl>1?Math.min(RIM.mu*j,tl*2/7)/tl:0; // 2/7: a solid ball that stops sliding and starts to roll
  b.vx+=n[0]*j-t[0]*f;b.vy+=n[1]*j-t[1]*f;b.vz+=n[2]*j-t[2]*f;if(-vn>45){hoop.hit=Math.max(hoop.hit,force(-vn));hoop.v+=force(-vn)*2;hit('rim',-vn,-n[0],-n[1],-n[2])}}rimmed=t;return true}
function hoopStep(h,held){if(held)b.curve=0;else if(b.curve)for(const g of fing.values())if(g.on)b.curve=0;if(!hoop)return;
 // the ring goes on its way; what counts is where the marble is as seen from it
 const was0=hoop.d;{const o=hoop,a=turned(o,h);o.w=pacing(o,h);o.th=a;place().forEach((x,i)=>o.c[i]=x)}if(hoop.grow<.6){hoop.d=null;return}const{c,axis,Q,T}=hoop,see=()=>[b.x-c[0],b.y-c[1],b.z-c[2]],d=see(),l=Math.hypot(d[0],d[1]);
 // the score: let go of by every hand, its middle passes the ring's plane inside the ring, either way, and comes clear on the other side. Where it passed is worked out between the two moments, so neither can be too fast
 const was=over,now=d[2],old=was0||d,cut=was!==now?clamp(was/(was-now),0,1):0,at=Math.hypot(old[0]+(d[0]-old[0])*cut,old[1]+(d[1]-old[1])*cut);
 if(l>1e-4)bar([c[0]+d[0]/l*Q,c[1]+d[1]/l*Q,c[2]],T,held,drift()); // on the axis every point of the ring is equally far, and none can touch
 hoop.d=see();over=hoop.d[2];if(held){going=0;return}if(was*now<=0&&was!==now&&at<Q&&Math.abs(now-was)<R*3)going=Math.sign(now-was);else if(going&&over*going<-R*.1)going=0;if(going&&over*going>R*.3&&!hoop.won){hoop.way=going;win()}}
const CURVE=.35; // a throw that left the hand with this much spin, and scores before anything of yours touches it again, is a curveball: 3 points
const BUZZ=[[[14,60,26],[18,90,40]],[[22,55,28,45,48],[26,55,34,45,72]]]; // in the hand, the same ladder: straight or curveball, off the rim or clean
function win(){SCORE.worth=Math.abs(b.curve||0)>=CURVE?3:2;score+=SCORE.worth;SCORE.n++;b.curve=0;tally();going=0;scoreOn=1;hoop.won=true;Object.assign(SCORE,{age:0,clean:t-rimmed<1.2?0:1,broke:false});cheer(SCORE.clean);if(navigator.vibrate)try{navigator.vibrate(BUZZ[SCORE.worth-2][SCORE.clean])}catch(e){}}
// time itself, after Masahiro Sakurai's hit stop: a score all but stops the world, then the glass breaks and time runs again, slowly at first. A dead still picture looks like a fault, so the ring shivers and the light swells
const STOP={hold:[.06,.09],ease:.28,slow:.15,creep:.02}; // the round's clock does not wait: a clean score costs .21 s of it
function tempo(real){SCORE.age+=real;WAVE.age+=real;if(SCORE.broke&&SCORE.age>1)return 1;const hold=calm?.03:STOP.hold[SCORE.clean],a=SCORE.age;if(a<hold)return calm?1:STOP.creep;
 if(!SCORE.broke){SCORE.broke=true;if(!hoop)return 1;pop(1,calm?0:SCORE.clean?1500:950,SCORE.clean?1.25:.9);const far=deepOf(hoop.c[2]);crack(far);HOLO.at=[...hoop.c];hoop=null;wait=.30+far*.15}
 if(calm)return 1;const k=(a-hold)/STOP.ease;return k<1?STOP.slow+(1-STOP.slow)*k*k*(3-2*k):1}
function setGame(on){game=on;hide();verse=0;if(!on){if(hoop&&!hoop.won){pop(.5,calm?0:500,.6);crackle()}hoop=null;SCORE.broke=true;scoreOn=0}roundTo(on?boxAway()?'ready':'intro':'off');tally()}
let tally=()=>{}; // tells the switch and VoiceOver; see 86-mode.js
function hoopFrame(real,dt){
 if(SCORE.age>HOLO.from+HOLO.len)scoreOn=0;if(!gpu)return;
 {const i=stage();if(i>staged&&(i===1||i===3))stageCue(i===1?1:2);staged=i}restage();if(hoop){hoop.sure=sure();hoop.lit=(hoop.lit||0)+((hoop.sure?1:0)-(hoop.lit||0))*(1-Math.exp(-real*16));hoop.hit=Math.max(hoop.hit*Math.exp(-real*7),hoop.lit*.5);
  if(!hoop.won){hoop.v+=((1-hoop.grow)*260-hoop.v*15)*dt;hoop.grow=clamp(hoop.grow+hoop.v*dt,0,1.2)}}
 else if(game&&hid&&W&&hoopsCome()&&(wait-=dt)<=0){spawn();appear()}
 dim+=((hoop||!score||!game?1:.45)-dim)*(1-Math.exp(-real*(hoop?9:5)))} // the room holds its breath until the next one is there
