// The hoop: is it solid, does it count fairly, can people score? A made-up player throws at it from the front. usage: node tools/court.mjs [shots per wall]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),N=+process.argv[2]||40;let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)},names=['left','right','top','bottom','back'];
const ready=async(w,seed,size={})=>{const s=await load(root,{seed,game:true,...size});s.ev('hid=true');s.run(200);s.ev(`hoop=null;spawn(${w})`);s.run(1500);return s};
const deep=s=>s.ev(`hoop&&hoop.grow>=.6?(()=>{const d=[b.x-hoop.c[0],b.y-hoop.c[1],b.z-hoop.c[2]],u=dot3(d,hoop.axis),l=Math.hypot(...d.map((x,i)=>x-hoop.axis[i]*u));return R+hoop.T-Math.hypot(l-hoop.Q,u)})():0`);
let all=0,wins=0;for(const size of[{},{w:844,h:390},{w:1200,h:800}]){for(let w=0;w<5;w++){let got=0,first=0,clean=0,worst=0,nan=false,fast=0,times=[];const n=size.w?Math.ceil(N/3):N;
 for(let k=0;k<n;k++){const s=await ready(w,k*77+w*13+5,size);let t=0,shots=0;const s0=s.ev('score');s.run(600);
  while(t<20&&s.ev('score')===s0){const m=s.J().seen,h=s.ev('project([hoop.c[0],hoop.c[1]-R*1.6,hoop.c[2]])'),r=()=>Math.random()*2-1;s.down(m.x,m.y,1,{pointerType:'touch'});s.run(150);
   const dx=h.x-m.x+r()*50,dy=h.y-m.y+r()*50,l=Math.hypot(dx,dy)||1,v=(300+Math.random()*900)/1000;for(let i=1;i<=6;i++){s.move(m.x+dx/l*v*17*i,m.y+dy/l*v*17*i,1,{pointerType:'touch'});s.run(17)}s.up(1,{pointerType:'touch'});shots++;
   for(let i=0;i<150&&s.ev('score')===s0;i++){s.run(17);const j=s.J();worst=Math.max(worst,deep(s));nan||=!Number.isFinite(j.x+j.y+j.z+j.vx);fast=Math.max(fast,Math.hypot(j.vx,j.vy,j.vz))}t+=2.8}
  if(s.ev('score')>s0){got++;times.push(t);if(shots===1)first++;clean+=s.ev('SCORE.clean')}}
 times.sort((a,b)=>a-b);all+=n;wins+=got;console.log(`     ${size.w||393} wide, ${names[w].padEnd(6)}: scored within 20 s ${got}/${n}, first throw ${first}, clean ${clean}, median ${times.length?times[times.length>>1].toFixed(0):'-'} s | deepest overlap ${worst.toFixed(2)} pt`);ok('  solid and sane',worst<3&&!nan)}}
console.log('scored',wins,'of',all);
// counts once, only from above, never while held
{const s=await ready(4,3);const put=(k,v)=>s.ev(`{const a=hoop.axis,c=hoop.c;b.x=c[0]+a[0]*${k};b.y=c[1]+a[1]*${k};b.z=c[2]+a[2]*${k};b.vx=a[0]*${v};b.vy=a[1]*${v};b.vz=a[2]*${v};over=side();going=false}`);
 put(90,-700);s.run(500);ok('from below does not count',s.ev('score')===0);await 0;const q=await ready(4,3);q.ev('{const a=hoop.axis,c=hoop.c;b.x=c[0]-a[0]*90;b.y=c[1]-a[1]*90;b.z=c[2]-a[2]*90;b.vx=a[0]*600;b.vy=a[1]*600;b.vz=a[2]*600;over=side()}');q.run(320);ok('from above counts once',q.ev('score')===2,q.ev('score'));q.run(500);ok('the glass is gone',q.ev('hoop')===null);const d=q.ev('dim');q.run(3000);ok('dimmed, then a new hoop on another wall',d<.75&&q.ev('hoop!==null&&hoop.w!==4&&dim>.9')&&q.ev('score')<=4,[d.toFixed(2),q.ev('dim').toFixed(2)])}
console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
