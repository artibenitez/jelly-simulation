// ---------- the hoop: a rigid glass ring on a short arm, on the back wall or one of the four sides. The wall is its backboard. Through it from above scores
const RIM={ring:1.7,tube:.15,gap:.16,e:.65,mu:.25}; // radii in marble radii; how much a hit on the rim gives back, and how much it grips
let hoop=null,lay=REST,score=0,wait=.9,lastWall=-1,over=0,rimmed=-9,scoreOn=0,going=false,dim=1;
const SCORE={age:9,clean:0,broke:true},WAVE={age:9,at:[0,0,0],amp:0,shards:0,axis:[0,1,0],Q:1};
const WALLS=[[0,1],[0,-1],[1,1],[1,-1],[2,-1]]; // left, right, top, bottom, back: axis, and which way is in
function spawn(w,tries=0){const Q=RIM.ring*R,T=RIM.tube*R,off=Q+T+RIM.gap*R,rnd=(a,b)=>b>a?a+Math.random()*(b-a):(a+b)/2;
 if(w===undefined)do w=lastWall<0?4:Math.floor(Math.random()*5);while(w===lastWall);const[a,s]=WALLS[w];
 const lo=[M+Q+2.2*R,M+3.1*R,off+R*.4],hi=[W-M-Q-2.2*R,H-M-2.9*R,BACK-off],c=[0,1,2].map(i=>rnd(lo[i],hi[i]));if(a!==2)c[2]=clamp(c[2],REST-50,BACK-off-R*.5);
 if(a===0)c[0]=s>0?M+off:W-M-off;if(a===2)c[2]=BACK-off;if(a===1)c[1]=s>0?M+3.1*R:H-M-2.9*R;
 // never on top of the marble
 if(Math.hypot(b.x-c[0],b.y-c[1],b.z-c[2])<Q+2.2*R&&tries<20)return spawn(undefined,tries+1);lastWall=w;
 // tipped a little so that you look into it from the front, whether it hangs above your eye or stands below it
 const tip=(c[1]<H/2?1:-1)*(.14+.42*(1-Math.min(1,Math.abs(c[1]-H/2)/(H*.5)))),axis=[0,Math.cos(tip),-Math.sin(tip)]; // points down, the way a ball goes through
 const foot=[...c];foot[a]=glass(a,s);const arm=[0,0,0];arm[a]=-s;const k=dot3(arm,axis),flat=arm.map((x,i)=>x-axis[i]*k),l=Math.hypot(...flat);
 const near=l>.3?c.map((x,i)=>x+flat[i]/l*Q):null; // the arm meets the ring at its nearest point; from ceiling or floor it comes down as a post beside it
 let from=near?foot.map((x,i)=>i===a?x:near[i]):null,to=near;if(!near){to=c.map((x,i)=>x+(i===2?Q:0));const z=dot3([0,0,Q],axis);to=[c[0],c[1]-axis[1]*z,c[2]+Q-axis[2]*z];const n=Math.hypot(...to.map((x,i)=>x-c[i]));to=to.map((x,i)=>c[i]+(x-c[i])/n*Q);from=[to[0],glass(1,s),to[2]]}
 hoop={c,axis,Q,T,a,s,w,from,to,foot,grow:0,v:0,glow:0,hit:0};over=side();going=false;rimmed=-9;pop(.62,260,.75)}
// a pop in the jelly where the hoop is: four pushes outward from the ring, a shell of light, and bits of glass
// the score as a hologram: where the glass broke, moved in just far enough to be read whole, facing you and swinging a little. Gives its middle, its right and up, and how far it is unfolded
const HOLO={at:[0,0,0],from:.16,len:1.6,flip:.55,z:4},board=()=>SCORE.age-HOLO.from<HOLO.flip?'+2':String(score); // first what it was worth, then what you have
function hologram(){const a=SCORE.age-HOLO.from;if(!scoreOn||a<0||a>HOLO.len||!SCORE.broke)return null;const V=view(),n=board().length*4-1,p=project(HOLO.at),k=1/p.s,cell=Math.min(W*.62/n,H*.05,20),hw2=n*cell/2+14,hh2=cell*2.5+14;
 const sx=clamp(p.x,M+hw2,W-M-hw2),sy=clamp(p.y-24*Math.min(1,a*3),M+hh2+8,H-M-hh2-50),q=[0,1,2].map(i=>V.eye[i]+(V.fwd[i]*V.focal+V.right[i]*(sx-W/2)+V.up[i]*(sy-H/2))*k),g=calm?0:-1.05*Math.exp(-a*4.2)+.34*Math.sin(a*2.3),c=Math.cos(g),s=Math.sin(g);
 const open=Math.min(1,a/.13),shut=clamp((HOLO.len-a)/.22,0,1)*clamp(Math.abs(a-HOLO.flip)/.09,0,1);return{at:q,right:V.right.map((x,i)=>x*c+V.fwd[i]*s),up:V.up,cell:cell*k,open:open*open*(3-2*open)*shut,a}}
function pop(f,shards,amp){const{c,axis,Q}=hoop,u=Math.abs(axis[0])<.9?[1,0,0]:[0,1,0],k=dot3(u,axis),e1=u.map((x,i)=>x-axis[i]*k),l=Math.hypot(...e1),A=e1.map(x=>x/l),B=[axis[1]*A[2]-axis[2]*A[1],axis[2]*A[0]-axis[0]*A[2],axis[0]*A[1]-axis[1]*A[0]];
 Object.assign(WAVE,{age:0,at:[...c],amp:calm?amp*.3:amp,shards:calm?0:shards,axis:[...axis],Q});if(!gpu)return;
 for(let i=0;i<4;i++){const g=i*Math.PI/2+.4,n=A.map((x,j)=>x*Math.cos(g)+B[j]*Math.sin(g));gpu.hits.push({x:0,y:0,f,nx:0,ny:0,n:0,w:true,wx:c[0]+n[0]*Q,wy:c[1]+n[1]*Q,wz:c[2]+n[2]*Q,rx:-n[0],ry:-n[1],nz:-n[2]})}}
const side=()=>hoop?(b.x-hoop.c[0])*hoop.axis[0]+(b.y-hoop.c[1])*hoop.axis[1]+(b.z-hoop.c[2])*hoop.axis[2]:0; // below zero: the marble is above the ring
// a solid ball against a thin bar: q is the nearest point of the bar's middle line
function bar(q,T,held){const d=[b.x-q[0],b.y-q[1],b.z-q[2]],l=Math.hypot(...d),m=R+T;if(l>=m||l<1e-6)return false;const n=d.map(x=>x/l);b.x=q[0]+n[0]*m;b.y=q[1]+n[1]*m;b.z=q[2]+n[2]*m;
 const vn=b.vx*n[0]+b.vy*n[1]+b.vz*n[2];if(vn<0){const e=held?.2:-vn<70?0:RIM.e,j=-(1+e)*vn,t=[b.vx-vn*n[0],b.vy-vn*n[1],b.vz-vn*n[2]],tl=Math.hypot(...t),f=tl>1?Math.min(RIM.mu*j,tl*2/7)/tl:0; // 2/7: a solid ball that stops sliding and starts to roll
  b.vx+=n[0]*j-t[0]*f;b.vy+=n[1]*j-t[1]*f;b.vz+=n[2]*j-t[2]*f;if(-vn>45){hoop.hit=Math.max(hoop.hit,force(-vn));hoop.v+=force(-vn)*2;hit('rim',-vn,-n[0],-n[1],-n[2])}}rimmed=t;return true}
function hoopStep(h,held){if(!hoop||hoop.grow<.6)return;const{c,axis,Q,T,from,to}=hoop,d=[b.x-c[0],b.y-c[1],b.z-c[2]],up=dot3(d,axis),r=d.map((x,i)=>x-axis[i]*up),l=Math.hypot(...r);
 if(l>1e-4)bar(c.map((x,i)=>x+r[i]/l*Q),T,held); // on the axis every point of the ring is equally far, and none can touch
 const g=to.map((x,i)=>x-from[i]),gg=dot3(g,g),k=clamp(((b.x-from[0])*g[0]+(b.y-from[1])*g[1]+(b.z-from[2])*g[2])/gg,0,1);bar(from.map((x,i)=>x+g[i]*k),T*.8,held);
 // the score: let go of by every hand, its middle crosses the ring's plane from above, inside the ring, and keeps going
 const now=side(),was=over;over=now;if(held){going=false;return}if(was<0&&now>=0&&l<Q&&now-was<R)going=true;else if(now<-R*.1)going=false;if(going&&now>R*.25&&!hoop.won)win()}
function win(){score+=2;tally();going=false;scoreOn=1;hoop.won=true;Object.assign(SCORE,{age:0,clean:t-rimmed<1.2?0:1,broke:false});cheer(SCORE.clean);if(navigator.vibrate)try{navigator.vibrate(SCORE.clean?[18,90,40]:[14,60,26])}catch(e){}}
// time itself, after Masahiro Sakurai's hit stop: a score all but stops the world, then the glass breaks and time runs again, slowly at first. A dead still picture looks like a fault, so the ring shivers and the light swells
const STOP={hold:[.09,.13],ease:.40,slow:.15,creep:.02};
function tempo(real){SCORE.age+=real;WAVE.age+=real;if(SCORE.broke&&SCORE.age>1)return 1;const hold=calm?.03:STOP.hold[SCORE.clean],a=SCORE.age;if(a<hold)return calm?1:STOP.creep;
 if(!SCORE.broke){SCORE.broke=true;pop(1,calm?0:SCORE.clean?1500:950,SCORE.clean?1.25:.9);crack();HOLO.at=[...hoop.c];hoop=null;wait=1.15}
 if(calm)return 1;const k=(a-hold)/STOP.ease;return k<1?STOP.slow+(1-STOP.slow)*k*k*(3-2*k):1}
// the room grows deeper for the game, and shallow again without it
let deepAt=-1;function roomFrame(real){const to=game&&gpu?380:250;if(deepAt<0&&gpu){deepAt=to}else if(deepAt>=0){deepAt+=(to-deepAt)*(1-Math.exp(-real*6));if(Math.abs(to-deepAt)<.5)deepAt=to}if(deepAt>0&&deepAt!==BACK){BACK=deepAt;CZ=BACK/2;REST=105+(BACK-250)/130*45}}
function setGame(on){game=on;try{localStorage.setItem('marble-game',on?'on':'off')}catch(e){}hide();if(!on){if(hoop&&!hoop.won){pop(.5,calm?0:500,.6);crackle()}hoop=null;SCORE.broke=true;scoreOn=0}else wait=.55;tally()}
let tally=()=>{}; // tells the switch and VoiceOver; see 86-mode.js
function hoopFrame(real,dt){roomFrame(real);if(SCORE.age>HOLO.from+HOLO.len)scoreOn=0;if(!gpu)return;
 if(hoop){hoop.hit*=Math.exp(-real*7);if(!hoop.won){hoop.v+=((1-hoop.grow)*260-hoop.v*15)*dt;hoop.grow=clamp(hoop.grow+hoop.v*dt,0,1.2)}}
 else if(game&&hid&&W&&BACK>379&&(wait-=dt)<=0){spawn();appear()}
 dim+=((hoop||!score||!game?1:.30)-dim)*(1-Math.exp(-real*(hoop?9:5))); // the room holds its breath until the next one is there
 const z=hoop?hoop.c[2]:game?lay:REST;lay+=(z-lay)*(1-Math.exp(-dt*2.5))}
