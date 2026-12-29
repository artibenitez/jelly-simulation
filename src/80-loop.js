// ---------- pace: follow the screen's own refresh rate; if the phone can't keep up, soften the scene a little, never the frame rate
let times=[],since=0;const stats={ms:0,engine:'',scale:1};
function pace(ms){if(ms>100)return;times.push(ms);if(times.length<90)return;const s=[...times].sort((a,b)=>a-b),mid=s[45],best=s[8];times=[];stats.ms=mid;since++;
 if(window.__still)return;if((mid>best*1.35||mid>18)&&sscale>.5){sscale=Math.max(.5,sscale*.84);since=0}else if(mid<best*1.12&&mid<17.5&&since>12&&sscale<1){sscale=Math.min(1,sscale*1.1);since=0}stats.scale=sscale}
let prev=0,hid=false;
// a finger's speed is measured over at least one sixtieth of a second, so a fast screen feels the same finger as a slow one
function speed(f,dt){const q=f.past||(f.past=[]);q.push([dt,f.tx-f.px,f.ty-f.py]);let T=0,x=0,y=0,i=q.length;while(i>0&&T<.0125){i--;T+=q[i][0];x+=q[i][1];y+=q[i][2]}q.splice(0,i);f.vx=x/T;f.vy=y/T}
function frame(now){requestAnimationFrame(frame);if(!W){size();if(!W)return}const dt=clamp((now-prev)/1000,.001,.034);pace(now-prev);prev=now;t+=dt;settle();coast(dt,turning.size>0);carry();let far=Math.max(Math.hypot(b.vx,b.vy),Math.abs(b.vz))*dt;
 for(const f of fing.values()){f.px=f.gx??f.px;f.py=f.gy??f.py;f.gx=f.tx;f.gy=f.ty;speed(f,dt);far=Math.max(far,Math.hypot(f.tx-f.px,f.ty-f.py))}
 const n=clamp(Math.ceil(far/10),Math.max(3,Math.round(dt*360)),120);for(let i=1;i<=n;i++)step(dt/n,i/n);jelly(dt);
 flash*=Math.exp(-7*dt);glitch=Math.max(0,glitch-dt*3.2);const e=1-Math.exp(-dt*(glitch>0?14:5));for(let i=0;i<3;i++){colA[i]+=(PAL[pal][0][i]-colA[i])*e;colB[i]+=(PAL[pal][1][i]-colB[i])*e}
 for(const o of rip)o.a+=dt;hintOn+=((hid?0:1)-hintOn)*(1-Math.exp(-dt*4));
 if(!gpu)flow(dt);if(gpu||ok){overlay();gpu?gpu.draw(dt):draw(dt)}for(const[id,f]of fing)if(f.up&&f.gx===f.tx&&f.gy===f.ty){fing.delete(id);if(holder===id){holder=null;if(f.go)letGo(f.go)}}}

