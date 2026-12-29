// ---------- the hoop: a rigid glass ring on a short arm, on the back wall or one of the four sides. It stands exactly square to its wall. Clean through it, from either side, scores
const RIM={ring:2.1,far:.15,tube:.17,gap:.16,e:.65,mu:.25}; // radii in marble radii; how much a hit on the rim gives back, and how much it grips; far: how much smaller a ring that faces you is at the back
// the ones that lie flat, in a tall room and in a low one: how large, and between which depths the one on the back wall reaches out on its arm. In a low room you look along them, so they are larger and nearer; on a small screen held sideways a finger is coarse, so larger still
const BASKET={tall:{ring:2.95,near:450,far:600},low:{ring:3.2,near:340,far:500},small:.5};
function basket(){const k=clamp((H-600)/160,0,1),mix=n=>BASKET.low[n]+(BASKET.tall[n]-BASKET.low[n])*k,tiny=(1-k)*clamp((1-zoom)/.19,0,1);return{ring:mix('ring')+BASKET.small*tiny,near:mix('near'),far:mix('far'),under:1-.6*tiny}} // under: how often it hangs below your eye, where a throw sinks into it from above
let hoop=null,score=0,wait=.9,lastWall=-1,over=0,rimmed=-9,scoreOn=0,going=0,dim=1;
const SCORE={age:9,clean:0,broke:true},WAVE={age:9,at:[0,0,0],amp:0,shards:0,axis:[0,1,0],Q:1};
const HEFT={pull:150,thick:.60,form:.00055}; // the marble in the jelly: its weight less what the jelly bears and must be pushed aside, then how thick the jelly is, slow and fast
const WALLS=[[0,1],[0,-1],[1,1],[1,-1],[2,-1]]; // left, right, top, bottom, back: axis, and which way is in
function spawn(w,tries=0){if(w===undefined)do{w=Math.floor(Math.random()*(lastWall<0?4:5));if(w===4&&Math.random()<.5)w=Math.floor(Math.random()*4)}while(w===lastWall);const[a,s]=WALLS[w];
 // the hard one, on the back wall, comes half as often as the others, and never first
 // which way it opens. From ceiling and floor it faces you. From the back wall it lies flat like a basket; from the sides either. One that faces you is easier to point at, so it is smaller
 const B=basket(),flat=a===2||a===0&&Math.random()<.2,axis=flat?[0,1,0]:[0,0,1],Q0=(flat?B.ring:RIM.ring)*R,T=RIM.tube*R,off=Q0+T+RIM.gap*R,rnd=(a,b)=>b>a?a+Math.random()*(b-a):(a+b)/2;
 // anywhere from near to far: the farther, the harder. Beside it the marble always has room to pass
 const lo=[M+Q0+T+2.15*R,M+Q0+T+R*.5,REST+R],hi=[W-M-Q0-T-2.15*R,H-M-Q0-T-R*.5,BACK-off-R*.3],c=[0,1,2].map(i=>rnd(lo[i],hi[i]));const Q=flat?Q0:Q0*(1-RIM.far*clamp((c[2]-lo[2])/(hi[2]-lo[2]),0,1));c[a]=glass(a,s)+s*(off-Q0+Q);
 if(a!==0&&lo[0]>hi[0]){const h=Q+T+RIM.gap*R;c[0]=Math.random()<.5?M+h:W-M-h} // a narrow box: close to one side, so that the marble can get past on the other
 if(flat){const y=Math.min(H/2-M-3*R,275);c[1]=H/2+(Math.random()<B.under?1:-1)*rnd(y*.55,y);if(a===2)c[2]=rnd(B.near,B.far)} // well off your eye, so that you see into it
 // never on top of the marble: another place on the same wall first, or the floor loses half of its turns to the others
 if(Math.hypot(b.x-c[0],b.y-c[1],b.z-c[2])<Q+2.2*R&&tries<20)return spawn(tries<12?w:undefined,tries+1);lastWall=w;
 const from=[...c],to=[...c];from[a]=glass(a,s);to[a]-=s*Q; // the arm: straight out of the wall to the nearest point of the ring
 hoop={c,axis,Q,T,a,s,w,from,to,grow:0,v:0,glow:0,hit:0};over=side();going=0;rimmed=-9;pop(.62,260,.75)}
// the room changes shape: the hoop goes with its wall and keeps its place along it, as far as it fits
function carry(ow,oh){if(!hoop)return;const{c,from,to,a,s,Q,T}=hoop;[[ow,W,Q+T+2.15*R],[oh,H,Q+T+R*.5]].forEach(([o,n,m],i)=>{const lo=M+m,hi=n-M-m,x=i===a?(s>0?c[i]:n-o+c[i]):lo>hi?(c[i]<o/2?M+Q+T+RIM.gap*R:n-M-Q-T-RIM.gap*R):clamp(n/2+(c[i]-o/2)*(n-2*M)/(o-2*M),lo,hi),d=x-c[i];c[i]+=d;from[i]+=d;to[i]+=d});over=side();going=0}
// a pop in the jelly where the hoop is: four pushes outward from the ring, a shell of light, and bits of glass
// the score as a hologram: where the glass broke, moved in just far enough to be read whole, facing you and swinging a little. Gives its middle, its right and up, and how far it is unfolded
const HOLO={at:[0,0,0],from:.16,len:1.23,flip:.42,z:4},board=()=>SCORE.age-HOLO.from<HOLO.flip?'+2':String(score); // first what it was worth, then what you have; folded up again as the next hoop lights
function hologram(){const a=SCORE.age-HOLO.from;if(!scoreOn||a<0||a>HOLO.len||!SCORE.broke)return null;const V=view(),n=board().length*4-1,p=project(HOLO.at),k=1/p.s,cell=Math.min(W*.62/n,H*.05,20),hw2=n*cell/2+14,hh2=cell*2.5+14;
 const sx=clamp(p.x,M+hw2,W-M-hw2),sy=clamp(p.y-24*Math.min(1,a*3),M+hh2+8,H-M-hh2-50),q=[0,1,2].map(i=>V.eye[i]+(V.fwd[i]*V.focal+V.right[i]*(sx-W/2)+V.up[i]*(sy-H/2))*k),g=calm?0:-1.05*Math.exp(-a*4.2)+.34*Math.sin(a*2.3),c=Math.cos(g),s=Math.sin(g);
 const open=Math.min(1,a/.13),shut=clamp((HOLO.len-a)/.22,0,1)*clamp(Math.abs(a-HOLO.flip)/.09,0,1);return{at:q,right:V.right.map((x,i)=>x*c+V.fwd[i]*s),up:V.up,cell:cell*k,open:open*open*(3-2*open)*shut,a}}
function pop(f,shards,amp){const{c,axis,Q}=hoop,u=Math.abs(axis[0])<.9?[1,0,0]:[0,1,0],k=dot3(u,axis),e1=u.map((x,i)=>x-axis[i]*k),l=Math.hypot(...e1),A=e1.map(x=>x/l),B=[axis[1]*A[2]-axis[2]*A[1],axis[2]*A[0]-axis[0]*A[2],axis[0]*A[1]-axis[1]*A[0]];
 Object.assign(WAVE,{age:0,at:[...c],amp:calm?amp*.3:amp,shards:calm?0:shards,axis:axis.map(x=>x*(hoop.way||1)),Q});if(!gpu)return;
 for(let i=0;i<4;i++){const g=i*Math.PI/2+.4,n=A.map((x,j)=>x*Math.cos(g)+B[j]*Math.sin(g));gpu.hits.push({x:0,y:0,f,nx:0,ny:0,n:0,w:true,wx:c[0]+n[0]*Q,wy:c[1]+n[1]*Q,wz:c[2]+n[2]*Q,rx:-n[0],ry:-n[1],nz:-n[2]})}}
const side=()=>hoop?(b.x-hoop.c[0])*hoop.axis[0]+(b.y-hoop.c[1])*hoop.axis[1]+(b.z-hoop.c[2])*hoop.axis[2]:0; // on which side of the ring the marble is, and how far
// a solid ball against a thin bar: q is the nearest point of the bar's middle line
function bar(q,T,held){const d=[b.x-q[0],b.y-q[1],b.z-q[2]],l=Math.hypot(...d),m=R+T;if(l>=m||l<1e-6)return false;const n=d.map(x=>x/l);b.x=q[0]+n[0]*m;b.y=q[1]+n[1]*m;b.z=q[2]+n[2]*m;
 const vn=b.vx*n[0]+b.vy*n[1]+b.vz*n[2];if(vn<0){const e=held?.2:-vn<70?0:RIM.e,j=-(1+e)*vn,t=[b.vx-vn*n[0],b.vy-vn*n[1],b.vz-vn*n[2]],tl=Math.hypot(...t),f=tl>1?Math.min(RIM.mu*j,tl*2/7)/tl:0; // 2/7: a solid ball that stops sliding and starts to roll
  b.vx+=n[0]*j-t[0]*f;b.vy+=n[1]*j-t[1]*f;b.vz+=n[2]*j-t[2]*f;if(-vn>45){hoop.hit=Math.max(hoop.hit,force(-vn));hoop.v+=force(-vn)*2;hit('rim',-vn,-n[0],-n[1],-n[2])}}rimmed=t;return true}
function hoopStep(h,held){if(!hoop||hoop.grow<.6)return;const{c,axis,Q,T,from,to}=hoop,d=[b.x-c[0],b.y-c[1],b.z-c[2]],up=dot3(d,axis),r=d.map((x,i)=>x-axis[i]*up),l=Math.hypot(...r);
 if(l>1e-4)bar(c.map((x,i)=>x+r[i]/l*Q),T,held); // on the axis every point of the ring is equally far, and none can touch
 const g=to.map((x,i)=>x-from[i]),gg=dot3(g,g),k=clamp(((b.x-from[0])*g[0]+(b.y-from[1])*g[1]+(b.z-from[2])*g[2])/gg,0,1);bar(from.map((x,i)=>x+g[i]*k),T*.8,held);
 // the score: let go of by every hand, its middle passes the ring's plane inside the ring, either way, and it comes clear on the other side
 const now=side(),was=over;over=now;if(held){going=0;return}if(was*now<=0&&was!==now&&l<Q&&Math.abs(now-was)<R)going=Math.sign(now-was);else if(going&&now*going<-R*.1)going=0;if(going&&now*going>R*.3&&!hoop.won){hoop.way=going;win()}}
function win(){score+=2;tally();going=0;scoreOn=1;hoop.won=true;Object.assign(SCORE,{age:0,clean:t-rimmed<1.2?0:1,broke:false});cheer(SCORE.clean);if(navigator.vibrate)try{navigator.vibrate(SCORE.clean?[18,90,40]:[14,60,26])}catch(e){}}
// time itself, after Masahiro Sakurai's hit stop: a score all but stops the world, then the glass breaks and time runs again, slowly at first. A dead still picture looks like a fault, so the ring shivers and the light swells
const STOP={hold:[.09,.13],ease:.40,slow:.15,creep:.02};
function tempo(real){SCORE.age+=real;WAVE.age+=real;if(SCORE.broke&&SCORE.age>1)return 1;const hold=calm?.03:STOP.hold[SCORE.clean],a=SCORE.age;if(a<hold)return calm?1:STOP.creep;
 if(!SCORE.broke){SCORE.broke=true;if(!hoop)return 1;pop(1,calm?0:SCORE.clean?1500:950,SCORE.clean?1.25:.9);crack();HOLO.at=[...hoop.c];hoop=null;wait=1.15}
 if(calm)return 1;const k=(a-hold)/STOP.ease;return k<1?STOP.slow+(1-STOP.slow)*k*k*(3-2*k):1}
function setGame(on){game=on;try{localStorage.setItem('marble-game',on?'on':'off')}catch(e){}hide();if(!on){if(hoop&&!hoop.won){pop(.5,calm?0:500,.6);crackle()}hoop=null;SCORE.broke=true;scoreOn=0}else wait=.55;tally()}
let tally=()=>{}; // tells the switch and VoiceOver; see 86-mode.js
function hoopFrame(real,dt){if(SCORE.age>HOLO.from+HOLO.len)scoreOn=0;if(!gpu)return;
 if(hoop){hoop.hit*=Math.exp(-real*7);{const d=[b.x-hoop.c[0],b.y-hoop.c[1],b.z-hoop.c[2]],on=holder!==null&&!hoop.won&&hoop.axis[1]===1&&d[1]<0&&Math.hypot(d[0],d[2])<hoop.Q-hoop.T-R*.3;hoop.lit=(hoop.lit||0)+((on?1:0)-(hoop.lit||0))*(1-Math.exp(-real*12))} // it glows a little when a drop would go through
  if(!hoop.won){hoop.v+=((1-hoop.grow)*260-hoop.v*15)*dt;hoop.grow=clamp(hoop.grow+hoop.v*dt,0,1.2)}}
 else if(game&&hid&&W&&(wait-=dt)<=0){spawn();appear()}
 dim+=((hoop||!score||!game?1:.45)-dim)*(1-Math.exp(-real*(hoop?9:5)))} // the room holds its breath until the next one is there
