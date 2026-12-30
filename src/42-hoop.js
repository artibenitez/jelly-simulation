// ---------- the hoop: a rigid glass ring that floats in the jelly, always square to you, near or far. Clean through it, from either side, scores
const RIM={near:2.25,far:2.5,tube:.17,e:.65,mu:.25}; // radii in marble radii, a far one a little larger; how much a hit on the rim gives back, and how much it grips
let hoop=null,score=0,wait=.9,lastZ=-9999,over=0,rimmed=-9,scoreOn=0,going=0,dim=1;
const SCORE={age:9,clean:0,broke:true,n:0,worth:2},WAVE={age:9,at:[0,0,0],amp:0,shards:0,axis:[0,1,0],Q:1};
const HEFT={pull:150,thick:.60,form:.00055}; // the marble in the jelly: its weight less what the jelly bears and must be pushed aside, then how thick the jelly is, slow and fast
// anywhere in the box: k is how deep, 0 near to 1 far; the farther, the harder. Never at the depth of the last one, never on top of the marble
const SPOT={near:260,far:BACK-150},deepOf=z=>clamp((z-SPOT.near)/(SPOT.far-SPOT.near),0,1);
// the depths come in phrases of four: one close, one farther, one far, one farther still, and home again. Each step is a stretch, not a point
const PHRASE=[[0,.28],[.18,.52],[.42,.76],[.66,1]];let verse=0;
// a hand shakes as much on a small screen as on a large one, so where the world is drawn small the hoop is a little larger in it, and the other way round
const ringFor=k=>(RIM.near+(RIM.far-RIM.near)*k)*R*clamp(Math.sqrt(.927/zoom),.82,1.12);
// how hard the round is by now, 0 to 1: nothing for the first half, gently to the last ten seconds, then plainly. The hoops get smaller; in the last ten they also drift, slowly enough to be led
const HARD={small:.16,drift:46,pace:1.5},hard=()=>{const p=press();return p<=.5?0:p<2/3?(p-.5)*1.8:Math.min(1,.45+(p-2/3)*1.9)};
// where the hoop will be in h seconds of the world. sure() asks it too, or its glow would lie
const place=(h=0)=>{const{home,sway,age}=hoop,s=Math.sin(HARD.pace*(age+h));return[home[0]+sway[0]*s,home[1]+sway[1]*s,home[2]]};
function spawn(k,tries=0){const rnd=(a,b)=>a+Math.random()*(b-a),deep=k===undefined?rnd(...PHRASE[verse%4]):k,z=SPOT.near+(SPOT.far-SPOT.near)*deep,L=hard(),Q=ringFor(deep)*(1-HARD.small*L),T=RIM.tube*R,m=M+Q+T+R*.6,A=L>.4?HARD.drift*L:0,g=rnd(0,2*Math.PI),sway=[Math.min(A,W/2-m)*Math.cos(g),Math.min(A,H/2-m)*Math.sin(g)*.7],mx=m+Math.abs(sway[0]),my=m+Math.abs(sway[1]),c=[rnd(mx,W-mx),rnd(my,H-my),z];
 if(tries<60&&(k===undefined&&Math.abs(z-lastZ)<.17*(SPOT.far-SPOT.near)||Math.hypot(b.x-c[0],b.y-c[1],b.z-z)<Q+2.2*R))return spawn(k,tries+1);lastZ=z;if(k===undefined)verse++;
 hoop={c,home:[...c],sway,age:0,axis:[0,0,1],Q,T,grow:0,v:0,glow:0,hit:0};over=side();going=0;rimmed=-9;pop(.62,260,.75)}
// the room changes shape: the hoop keeps its place in it
function carry(ow,oh){if(!hoop)return;const{home,sway,c,Q,T}=hoop,m=M+Q+T+R*.6;[[ow,W],[oh,H]].forEach(([o,n],i)=>{const k=(n-2*m)/(o-2*m);home[i]=m+(home[i]-m)*k;sway[i]*=Math.min(1,k)});place().forEach((x,i)=>c[i]=x);over=side();going=0}
// a throw flown ahead in thought, by the same drag, weight and spin, to where the hoop will be by then: how far beside its middle it comes, or null when a wall or the jelly stops it first
function fly(v,sp){const p=[b.x,b.y,b.z],h=1/60;v=[...v];
 for(let i=0;i<180;i++){const k=Math.exp(-(HEFT.thick+HEFT.form*Math.hypot(...v))*h);sp=whirl(v,sp,h);for(let a=0;a<3;a++)v[a]*=k;v[1]+=HEFT.pull*h;const z=p[2];for(let a=0;a<3;a++)p[a]+=v[a]*h;
  if(p[2]>=hoop.c[2]){const g=(hoop.c[2]-z)/(p[2]-z)-1,c=place(h*(i+2+g));return[p[0]+v[0]*h*g-c[0],p[1]+v[1]*h*g-c[1]]}if(v[2]<25||p[0]<M+R||p[0]>W-M-R||p[1]<M+R||p[1]>H-M-R)return null}return null}
// help with aiming, for a hold: the hoop glows while letting go now, standing still, would score
function sure(){const f=fing.get(holder);if(!f||f.up||!hoop||hoop.won||b.hold<.25||b.z>REACH)return false;const s=arm(b.power),m=fly(under(f.tx,f.ty).ray.map(x=>x*s),b.spin);return!!m&&Math.hypot(...m)<hoop.Q-R*.95}
// help for a flick, which nobody can aim to the point: one that would pass close by leaves the hand turned part of the way towards the hoop. A wild one gets nothing, the speed stays the flick's own, and late in the round it helps less
const HELP={near:150,pull:.72};
function help(v,sp){if(!hoop||hoop.won||hoop.grow<.6)return v;const m=fly(v,sp),l=m?Math.hypot(...m):1e9;if(l>HELP.near)return v;const k=HELP.pull*(1-.4*hard())*Math.min(1,2-2*l/HELP.near)*v[2]/(hoop.c[2]-b.z),d=[v[0]-m[0]*k,v[1]-m[1]*k,v[2]],q=Math.hypot(...v)/Math.hypot(...d);return d.map(x=>x*q)}
// a pop in the jelly where the hoop is: four pushes outward from the ring, a shell of light, and bits of glass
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
function bar(q,T,held){const d=[b.x-q[0],b.y-q[1],b.z-q[2]],l=Math.hypot(...d),m=R+T;if(l>=m||l<1e-6)return false;const n=d.map(x=>x/l);b.x=q[0]+n[0]*m;b.y=q[1]+n[1]*m;b.z=q[2]+n[2]*m;
 const vn=b.vx*n[0]+b.vy*n[1]+b.vz*n[2];if(vn<0){const e=held?.2:-vn<70?0:RIM.e,j=-(1+e)*vn,t=[b.vx-vn*n[0],b.vy-vn*n[1],b.vz-vn*n[2]],tl=Math.hypot(...t),f=tl>1?Math.min(RIM.mu*j,tl*2/7)/tl:0; // 2/7: a solid ball that stops sliding and starts to roll
  b.vx+=n[0]*j-t[0]*f;b.vy+=n[1]*j-t[1]*f;b.vz+=n[2]*j-t[2]*f;if(-vn>45){hoop.hit=Math.max(hoop.hit,force(-vn));hoop.v+=force(-vn)*2;hit('rim',-vn,-n[0],-n[1],-n[2])}}rimmed=t;return true}
function hoopStep(h,held){if(held)b.curve=0;else if(b.curve)for(const g of fing.values())if(g.on)b.curve=0;if(!hoop)return;if(!hoop.won){hoop.age+=h;place().forEach((x,i)=>hoop.c[i]=x)}if(hoop.grow<.6)return;const{c,axis,Q,T}=hoop,d=[b.x-c[0],b.y-c[1],b.z-c[2]],up=dot3(d,axis),r=d.map((x,i)=>x-axis[i]*up),l=Math.hypot(...r);
 if(l>1e-4)bar(c.map((x,i)=>x+r[i]/l*Q),T,held); // on the axis every point of the ring is equally far, and none can touch
 // the score: let go of by every hand, its middle passes the ring's plane inside the ring, either way, and it comes clear on the other side
 const now=side(),was=over;over=now;if(held){going=0;return}if(was*now<=0&&was!==now&&l<Q&&Math.abs(now-was)<R)going=Math.sign(now-was);else if(going&&now*going<-R*.1)going=0;if(going&&now*going>R*.3&&!hoop.won){hoop.way=going;win()}}
const CURVE=.35; // a throw that left the hand with this much spin, and scores before anything of yours touches it again, is a curveball: 3 points
const BUZZ=[[[14,60,26],[18,90,40]],[[22,55,28,45,48],[26,55,34,45,72]]]; // in the hand, the same ladder: straight or curveball, off the rim or clean
function win(){SCORE.worth=Math.abs(b.curve||0)>=CURVE?3:2;score+=SCORE.worth;SCORE.n++;b.curve=0;tally();going=0;scoreOn=1;hoop.won=true;Object.assign(SCORE,{age:0,clean:t-rimmed<1.2?0:1,broke:false});cheer(SCORE.clean);if(navigator.vibrate)try{navigator.vibrate(BUZZ[SCORE.worth-2][SCORE.clean])}catch(e){}}
// time itself, after Masahiro Sakurai's hit stop: a score all but stops the world, then the glass breaks and time runs again, slowly at first. A dead still picture looks like a fault, so the ring shivers and the light swells
const STOP={hold:[.06,.09],ease:.28,slow:.15,creep:.02}; // the round's clock does not wait: a clean score costs .21 s of it
function tempo(real){SCORE.age+=real;WAVE.age+=real;if(SCORE.broke&&SCORE.age>1)return 1;const hold=calm?.03:STOP.hold[SCORE.clean],a=SCORE.age;if(a<hold)return calm?1:STOP.creep;
 if(!SCORE.broke){SCORE.broke=true;if(!hoop)return 1;pop(1,calm?0:SCORE.clean?1500:950,SCORE.clean?1.25:.9);const far=deepOf(hoop.c[2]);crack(far);HOLO.at=[...hoop.c];hoop=null;wait=.30+far*.15}
 if(calm)return 1;const k=(a-hold)/STOP.ease;return k<1?STOP.slow+(1-STOP.slow)*k*k*(3-2*k):1}
function vanish(){pop(.5,calm?0:500,.6);crackle();hoop=null}
function setGame(on){game=on;try{localStorage.setItem('marble-game',on?'on':'off')}catch(e){}hide();verse=0;if(!on){if(hoop&&!hoop.won)vanish();hoop=null;SCORE.broke=true;scoreOn=0}roundTo(on?'intro':'off');tally()}
let tally=()=>{}; // tells the switch and VoiceOver; see 86-mode.js
let phaseWas='off';
function hoopFrame(real,dt){const ph=ROUND.phase;
 if(ph!==phaseWas){if(ph==='play'){wait=0;verse=0}if((ph==='intro'||ph==='over')&&hoop&&!hoop.won)vanish();phaseWas=ph}
 if(ph==='last'&&holder!==null&&hoop&&!hoop.won)vanish(); // time is up: a throw in the air still counts, one still in the hand does not
 if(SCORE.age>HOLO.from+HOLO.len)scoreOn=0;if(!gpu)return;
 if(hoop){hoop.lit=(hoop.lit||0)+((sure()?1:0)-(hoop.lit||0))*(1-Math.exp(-real*16));hoop.hit=Math.max(hoop.hit*Math.exp(-real*7),hoop.lit*.5);
  if(!hoop.won){hoop.v+=((1-hoop.grow)*260-hoop.v*15)*dt;hoop.grow=clamp(hoop.grow+hoop.v*dt,0,1.2)}}
 else if(ph==='play'&&W&&(wait-=dt)<=0){spawn();appear()}
 dim+=((hoop||!score||!game?1:.45)-dim)*(1-Math.exp(-real*(hoop?9:5)))} // the room holds its breath until the next one is there
