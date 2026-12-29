// The koi: whole, inside, unaware until pierced. usage: node tools/koi.mjs
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,typeof x==='string'?x:JSON.stringify(x))},r=(x,n=2)=>+x.toFixed(n);
const start=async(o={},dice=7)=>{const s=await load(root,{game:false,...o});s.ev(`KOI.length=0;kDice=${dice};kNext=14;koiStep.left=0;kLast=null;HEFT.pull=0;Object.assign(b,{x:W/2,y:-4000,z:140,vx:0,vy:0,vz:0});step=()=>{}`);return s}; // the marble far away, and moved only by the test
const fish=s=>s.ev('KOI'),J=(f,i)=>[f.p[i*3],f.p[i*3+1],f.p[i*3+2]],D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// a long quiet life on three screens
for(const[w,h]of[[393,760],[1440,850],[844,342]]){let out=0,kink=0,long=0,jump=0,nan=0,came=0,went=0,visible=0,blurred=0,still=0,frames=0,close=1e9,vs=[],zs=[],near=0;for(const dice of[7,4242]){const s=await start({w,h},dice),W=s.ev('W'),H=s.ev('H'),B=s.ev('BACK');let prev=[],pf=[],pm=[];
  s.run(180000,60,()=>{const K=fish(s);frames++;K.forEach((f,i)=>{if(!f.at)return;if(f.rest>0){if(pf[i]>.02)out+=100;if(pm[i]==='out')went++;pm[i]='rest';prev[i]=null;pf[i]=0;return}if(f.mode==='in'&&pm[i]!=='in')came++;pm[i]=f.mode;if(f.fade>.5)visible++;if(f.blur>0)blurred++;vs.push(f.v/f.len);zs.push(f.at[2]);if(f.v<f.len*.15)still++;
    for(let j=0;j<8;j++){const q=J(f,j);if(!q.every(Number.isFinite))nan++;if(q[2]>=0||f.mode!=='in')out=Math.max(out,12-q[0],q[0]-(W-12),12-q[1],q[1]-(H-12),f.mode==='in'?0:-q[2],q[2]-B);if(j){long=Math.max(long,Math.abs(D(q,J(f,j-1))/(f.len/7)-1))}
     if(j>1){const a=J(f,j-2),c=J(f,j-1),u=c.map((x,k)=>x-a[k]),v=q.map((x,k)=>x-c[k]);kink=Math.max(kink,Math.acos(Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/Math.hypot(...u)/Math.hypot(...v))))}}
    const a=J(f,2);if(prev[i])jump=Math.max(jump,D(a,prev[i]));prev[i]=a;pf[i]=f.fade;for(const o of K)if(o!==f&&!(o.rest>0))close=Math.min(close,D(o.at,f.at))})})}
 vs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);const q=(A,k)=>r(A[Math.floor(A.length*k)]);
 console.log(`${w}x${h}, 6 minutes: came ${came}, left ${went}, seen at once ${r(visible/frames,1)}, body lengths/s ${q(vs,.1)} ${q(vs,.5)} ${q(vs,.9)}, hanging still ${r(still/vs.length*100,0)}%, depth ${q(zs,.1)} ${q(zs,.5)} ${q(zs,.9)}, closest two ${r(close,0)}`);
 ok(' inside the box',out<=0&&!nan,r(out));ok(' length holds',long<.02,(long*100).toFixed(2)+'%');ok(' no kinks: worst angle between two bones',kink<.62,r(kink*57.3,0)+' degrees');ok(' no jumps: farthest in one picture',jump<16,r(jump,1));ok(' they come in and go',came>=6&&went>=4);ok(' never torn by themselves',blurred===0)}
// thrown through: twins, one with a marble coming at a fish, one without
{let early=0,late=0,hits=0,fast=[],end=[],turned=[],heal=[],twin=0,miss=0,flight=0,skip=0;for(let dice=1;dice<=24;dice++){const a=await start({},dice*31),z=await start({},dice*31);for(const s of[a,z])s.run(7000);const i=dice%4,f=fish(a)[i];if(f.rest>0||f.mode!=='swim'||f.at[2]<250)continue;
  const v=[1200,2600,5000][dice%3];const at=[...f.at],s0=[at[0]-0,at[1]-0,at[2]-v*.6];let T=0,torn=-1,pre=0,before=[];
  const inside=()=>{const m=[a.b.x,a.b.y,a.b.z];let d=1e9;for(let j=0;j<8;j++)d=Math.min(d,D(m,J(f,j)));return d};
  a.ev(`Object.assign(b,{x:${s0[0]},y:${s0[1]},z:${s0[2]},vx:0,vy:0,vz:${v}})`);let sp=[],seenAt=-1;const n0=a.ev('PACE')/60;
  for(let k=0;k<420;k++){const aim=f.at;if(torn<0){a.b.x+=(aim[0]-a.b.x)*.4;a.b.y+=(aim[1]-a.b.y)*.4}a.b.z+=v*n0;const b0=JSON.stringify(a.b);a.frame(1000/60);z.frame(1000/60);if(JSON.stringify(a.b)!==b0&&(a.b.vx||a.b.vy||a.b.vz!==v))flight++;const g=fish(z)[i];
   if(f.blur>0&&torn<0){torn=k;if(f.blur!==1)late++;if(D(J(f,2),J(g,2))>1e-6)late++;hits++}
   if(torn<0&&fish(a).some((o,q)=>q!==i&&o.shy>=0)){skip++;break}if(torn<0){for(let q=0;q<24;q++)if(f.p[q]!==g.p[q]){early++;break}before.push(f.v)}else{sp.push(f.v);if(f.blur===0&&heal.length<hits)heal.push((k-torn)/60)}
   if(torn<0&&a.b.z>f.at[2]+300){miss++;break}}
  if(torn>=0){const m=(x,y)=>{const q=sp.slice(x*60,y*60);return q.reduce((p,c)=>p+c,0)/q.length/f.cruise};fast.push(m(.3,1.8));end.push(m(5,5.9))}}
 const avg=x=>x.reduce((a,c)=>a+c,0)/x.length;ok('thrown at: never reacts before it is torn (against a twin without a marble)',early===0&&hits>=8,{hits,miss,early,anotherFirst:skip});ok('torn fully on the frame it is reached, still swimming as before',late===0,late);ok('then clearly faster',Math.min(...fast)>1.8,{slowest:r(Math.min(...fast)),mean:r(avg(fast)),'of cruising':''});console.log('     ',end.map(x=>r(x)).join(' '));ok('and calm again',avg(end)<1.15,r(avg(end)));ok('the tear closes in about a second',avg(heal)>.8&&avg(heal)<1.4,r(avg(heal)));ok('the marble is not touched',flight===0)}
// the real flight, with and without koi
{const go=async on=>{const s=await load(root,{seed:5});if(!on)s.ev('koiStep=()=>{}');s.run(3000);const m=s.J().seen;s.down(m.x,m.y,1,{pointerType:'touch'});s.move(200,300,1,{pointerType:'touch'});s.run(900);s.up(1,{pointerType:'touch'});const o=[];s.run(4000,60,()=>o.push(s.b.x,s.b.y,s.b.z));return JSON.stringify(o)};ok('a real throw flies the same with koi and without',await go(true)===await go(false))}
{const R=[];for(const hz of[30,60,120]){const s=await start({},77);s.run(30000,hz);R.push(fish(s).map(f=>f.rest>0?[0,0,0]:J(f,2)))}let d=0;R[0].forEach((p,i)=>d=Math.max(d,D(p,R[1][i]),D(p,R[2][i])));ok('the same swim at 30, 60 and 120 pictures a second',d<4,r(d))}
{const s=await start({},5);s.run(3000);let t0=performance.now();s.ev('for(let i=0;i<6000;i++)koiStep(1/46)');console.log('     cost a frame',((performance.now()-t0)/6000).toFixed(3),'ms here')}
console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);
