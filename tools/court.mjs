// The hoop: is it solid, does it count fairly, can people score? A made-up player throws at it from the front. usage: node tools/court.mjs [shots per wall]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),N=+process.argv[2]||40;let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)},names=['left','right','top','bottom','back'];
const ready=async(w,seed,size={})=>{const s=await load(root,{seed,game:true,...size});s.ev('hid=true');s.run(200);s.ev(`hoop=null;spawn(${w})`);s.run(1500);return s};
const deep=s=>s.ev(`hoop&&hoop.grow>=.6?(()=>{const d=[b.x-hoop.c[0],b.y-hoop.c[1],b.z-hoop.c[2]],u=dot3(d,hoop.axis),l=Math.hypot(...d.map((x,i)=>x-hoop.axis[i]*u));return R+hoop.T-Math.hypot(l-hoop.Q,u)})():0`);
let all=0,wins=0;for(const size of[{},{w:844,h:342},{w:1440,h:850}]){for(let w=0;w<5;w++){let got=0,first=0,clean=0,worst=0,nan=false,fast=0,times=[];const n=size.w?Math.ceil(N/3):N;
 for(let k=0;k<n;k++){const s=await ready(w,k*77+w*13+5,size);let t=0,shots=0;const s0=s.ev('score');s.run(600);
  while(t<20&&s.ev('score')===s0){const m=s.J().seen,Z=s.ev('zoom'),h=s.ev('project(hoop.c)'),r=()=>Math.random()*2-1;m.x*=Z;m.y*=Z;h.x*=Z;h.y*=Z;s.down(m.x,m.y,1,{pointerType:'touch'});s.run(150);
   // points at the hoop on the screen (a flat one from the side it can see into), a little above for the sinking, holds for the power it guesses and lets go; all with a shaky hand
   const T={pointerType:'touch'},flat=s.ev('hoop?hoop.axis[1]===1:true'),pw=size.w||424,ph=size.h||760,pow=Math.min(1,.35+Math.random()*.5),X=h.x+r()*20,Y=Math.min(ph-40,Math.max(30,h.y-22*(1-pow)+r()*20));
   for(let i=1;i<=12;i++){s.move(m.x+(X-m.x)*i/12,m.y+(Y-m.y)*i/12,1,T);s.run(33)}s.run(Math.max(60,(pow*1250+296)/s.ev('PACE')-546));s.up(1,{pointerType:'touch'});shots++;
   for(let i=0;i<150&&s.ev('score')===s0;i++){s.run(17);const j=s.J();worst=Math.max(worst,deep(s));nan||=!Number.isFinite(j.x+j.y+j.z+j.vx);fast=Math.max(fast,Math.hypot(j.vx,j.vy,j.vz))}t+=2.8}
  if(s.ev('score')>s0){got++;times.push(t);if(shots===1)first++;clean+=s.ev('SCORE.clean')}}
 times.sort((a,b)=>a-b);all+=n;wins+=got;console.log(`     ${size.w||424} wide, ${names[w].padEnd(6)}: scored within 20 s ${got}/${n}, first throw ${first}, clean ${clean}, median ${times.length?times[times.length>>1].toFixed(0):'-'} s | deepest overlap ${worst.toFixed(2)} pt`);ok('  solid and sane',worst<3&&!nan)}}
console.log('scored',wins,'of',all);
// counts once, from either side, never while held or when it only peeks in
const through=async(d,v,o='')=>{const q=await ready(4,3);q.ev(`{const a=hoop.axis,c=hoop.c;b.x=c[0]+a[0]*${d};b.y=c[1]+a[1]*${d};b.z=c[2]+a[2]*${d};b.vx=a[0]*${v};b.vy=a[1]*${v};b.vz=a[2]*${v};b.fz=Math.abs(b.vz);over=side();going=0;${o}}`);q.run(330);return q};
for(const[d,v]of[[60,-900],[-60,900]]){const q=await through(d,v);ok(`through it ${d>0?'one way':'the other way'} counts once`,q.ev('score')===2,q.ev('score'));if(d<0){q.run(500);ok('the glass is gone',q.ev('hoop')===null);const m=q.ev('dim');q.run(3000);ok('dimmed, then a new hoop on another wall',m<.75&&q.ev('hoop!==null&&hoop.w!==4&&dim>.9'),[m.toFixed(2),q.ev('dim').toFixed(2)])}}
{const q=await through(-60,150,'HEFT.pull=0');ok('peeking in and stopping does not count',q.ev('score')===0)}
{const s=await ready(0,5);let worst=0;for(let i=0;i<400;i++){s.ev(`spawn(${i%5})`);const g=s.ev('dot3(hoop.axis,hoop.to.map((x,i)=>x-hoop.from[i]))');worst=Math.max(worst,Math.abs(g))}ok('always square to its wall',worst<1e-9,worst)}
console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
