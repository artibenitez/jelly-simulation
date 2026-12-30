// ---------- pace: when the phone cannot keep up, give things away quietly, one rung at a time: first the fineness of the light shafts, then the detail of the koi, then the scene's sharpness, then the fluid's effort, last its volume
// [scene scale, thrift, koiDetail, lightSteps]; it starts on the second rung and climbs when there is clear room; SOFT: the last one that only softens; thrift 1: fewer pressure sweeps, 2: fluid steps every second frame, 3: the flat fluid of release 1.0
const RUNGS=[[1,0,1,14],[.84,0,1,14],[.84,0,1,8],[.84,0,.5,8],[.7,0,.5,8],[.59,0,.35,7],[.5,0,.35,6],[.5,1,.35,6],[.5,2,.2,5],[.5,3,.2,4]],LAST=RUNGS.length-1,SOFT=6,stats={ms:0,engine:'',scale:.84,rung:1,thrift:0,chip:0,drawn:0};
let lightSteps=14; // how often a line of sight asks for the light in the fluid: for 70-webgpu.js. The pads, their shadows and the pools on the walls cost next to nothing and always stay
let koiDetail=1; // 1 all there is to a koi, towards 0 less and less: for 70-webgpu.js
let thrift=0,rung=1,who=null,W0=null,late=0,calmT=0,upAt=-99,fails=0,badN=0,awake=0,rest=0,chipN=0,chipS=0;
function rungTo(n){n=clamp(n,0,gpu&&gpu.dev?LAST:SOFT);if(n===rung)return;rung=n;[sscale,thrift,koiDetail,lightSteps]=RUNGS[n];window.__flat=thrift>2?1:0;stats.scale=sscale;stats.rung=n;stats.thrift=thrift;calmT=0;badN=0;W0=null;rest=.12}
window.__rung=rungTo; // for the tools
// ms: since the last screen refresh. gpu.busy: frames the chip had not finished when this one came; 3 means this one was not drawn at all
function pace(ms){if(window.__still)return;if(boxAway()){W0=null;late=0;badN=0;return} // a turn has costs of its own and is soon over: nothing to learn from it
 if(ms>250){W0=null;late=0;return} // away, not slow
 if(gpu!==who){who=gpu;awake=0;rest=.15;W0=null;late=0;badN=0} // a new chip, or the old one back after a loss: look afresh
 const s=ms/1000;late+=ms;if(gpu&&gpu.busy>2)return;const one=late;late=0;awake+=one/1000;if(rest>0){rest-=one/1000;chipN=chipS=0;return}
 const early=awake<1.5,w=W0||(W0=[]);w.push(one);const T=w.reduce((a,x)=>a+x,0);if(T<(early?200:600)||w.length<4)return;W0=null;
 const o=[...w].sort((a,b)=>a-b),mid=(T-o[o.length-1])/(o.length-1),best=o[o.length>>3],chip=chipN?chipS/chipN:-1;chipN=chipS=0;stats.ms=mid;stats.chip=chip; // one hitch in a window is forgiven
 // long frames while the chip sits idle are a screen held at 30 (low power), not our doing: nothing to give away
 const idle=chip>=0&&chip<9,slow=mid>17.5&&!idle,uneven=!slow&&!idle&&mid>best*1.35&&rung<SOFT;
 if(slow||uneven){calmT=0;if(++badN<(early&&slow?1:2))return;if(performance.now()/1000-upAt<8)fails=Math.min(5,fails+1);rungTo(rung+(uneven?1:clamp(Math.ceil((mid/16.7-1)*3),1,LAST)));return}
 badN=0;if(!rung)return;
 // up again only after a long calm with clear room to spare, one rung at a time; every climb that failed doubles the wait
 const room=chip<0?mid<best*1.12:chip<(rung>SOFT+1?6:8);calmT=room?calmT+T/1000:0;if(calmT>(rung>SOFT+2?30:12)*2**fails){upAt=performance.now()/1000;rungTo(rung-1)}}
// how long the chip needs for a frame, from handing it over to done
function timeChip(){if(!gpu||!gpu.dev||gpu.busy>2)return;const t0=performance.now(),g=gpu;g.dev.queue.onSubmittedWorkDone().then(()=>{if(g===gpu){chipS+=performance.now()-t0;chipN++}},()=>{})}
const PACE=1.3; // the clock of the whole world, against yours: marble, fluid, specks and the filling of the ring all run faster together, so weight and thickness keep their character. A finger's speed is told to it in its own time; what a hand has to judge, a tap or a hold, stays in yours
let prev=0,hid=false,seenT=-1,tones=null;
// a finger's speed is measured over at least one sixtieth of a second, so a fast screen feels the same finger as a slow one
function speed(f,dt){const q=f.past||(f.past=[]);q.push([dt,f.tx-f.px,f.ty-f.py]);let T=0,x=0,y=0,i=q.length;while(i>0&&T<.0125){i--;T+=q[i][0];x+=q[i][1];y+=q[i][2]}q.splice(0,i);f.vx=x/T;f.vy=y/T}
// the pull, heard: a breath in as the marble turns round, a click as it lies at the glass. pulling: true while a tap or a finger calls it from afar
let pulling=false;
function pullEar(){const f=holder===null?null:fing.get(holder),c=!!b.call||!!(f&&f.called&&!f.up);if(c&&!pulling&&b.z>REACH){pulling=true;pulled()}else if(pulling&&b.z<R*2.2){pulling=false;landed()}else if(pulling&&!c&&b.z>REACH)pulling=false}
function frame(now){requestAnimationFrame(frame);if(!W){size();if(!W)return}const real=clamp((now-prev)/1000,.001,.034),live=marbleLives(),dt=real*PACE*(live?tempo(real):1);onBox(real);roundStep(boxAway()?0:(now-prev)/1000);hoopFrame(real,live?dt:0);spin(live?Math.abs(b.spin||0):0);pace(now-prev);prev=now;t+=dt;if(live)settle();else{rimmed+=dt;b.rim+=dt}let far=Math.max(Math.hypot(b.vx,b.vy),Math.abs(b.vz))*dt;
 for(const f of fing.values()){f.px=f.gx??f.px;f.py=f.gy??f.py;f.gx=f.tx;f.gy=f.ty;speed(f,real*PACE);far=Math.max(far,Math.hypot(f.tx-f.px,f.ty-f.py))}
 if(live){const n=clamp(Math.ceil(far/10),Math.max(3,Math.round(dt*360)),120);for(let i=1;i<=n;i++)step(dt/n,i/n)}lilyStep(dt);stirStep(dt,real);dawnStep(real);fluid(dt);koiStep(dt);if(live)pullEar(); // live: the marble moves; while the box turns, or shows another side, it waits (84-turn.js)

 flash*=Math.exp(-7*dt);glitch=Math.max(0,glitch-dt*3.2);const e=1-Math.exp(-dt*(glitch>0?14:5));for(let i=0;i<3;i++){colA[i]+=(PAL[pal][0][i]-colA[i])*e;colB[i]+=(PAL[pal][1][i]-colB[i])*e}{const w=tint===seenT?tones:(seenT=tint,tones=shades(tint)),k=1-Math.exp(-real*12);for(let i=0;i<3;i++){marA[i]+=(w[0][i]-marA[i])*k;marB[i]+=(w[1][i]-marB[i])*k}}
 for(const o of rip)o.a+=dt;hintOn+=((hid?0:1)-hintOn)*(1-Math.exp(-real*4));
 if(!gpu)flow(dt);if(gpu||ok){overlay();if(gpu){gpu.draw(dt,real);timeChip()}else{draw(dt);stats.drawn++}takeStill()}for(const[id,f]of fing)if(f.up&&f.gx===f.tx&&f.gy===f.ty){fing.delete(id);if(holder===id){holder=null;if(f.go)letGo(f.go,f)}}}

