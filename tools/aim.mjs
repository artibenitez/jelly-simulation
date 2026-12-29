// Skill, luck and depth. For hoops near, middle and far, a player lifts the marble, finds a good flick, then repeats it with a human's shake. usage: node tools/aim.mjs [hoops per depth] [HEFT as JSON]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),N=+process.argv[2]||4,T={pointerType:'touch'};
const s=await load(root,{game:true,seed:11});s.ev('hid=true');if(process.argv[3])0;s.run(300);
const take=()=>{s.g.__k=s.ev('hoop')};
// from: height on the screen where the marble is let go
export const flick=(X,Y,hold,up,sec=3)=>{s.ev('{hoop=null;wait=9;Object.assign(b,{x:W/2,y:H-M-R,z:REST,vx:0,vy:0,vz:0,fz:0,s:0,sv:0,lift:0,power:0,stuck:false,in:true,out:false});fing.clear();holder=null;gate={a:2,s:1}}');
 const m=s.J().seen;s.down(m.x,m.y,1,T);for(let i=1;i<=8;i++){s.move(m.x+(X-m.x)*i/8,m.y+(Y-m.y)*i/8,1,T);s.run(25)}s.run(Math.max(0,hold*1000-(up?100:0)));s.ev('{hoop=window.__k;hoop.won=false;hoop.grow=1;over=side();going=0;rimmed=-9;score=0;SCORE.age=9;SCORE.broke=true}');
 if(up)for(let i=1;i<=6;i++){s.move(X,Y-up*.0167*i,1,T);s.run(16.7)}s.up(1,T);let hit=false;for(let i=0;i<sec*30&&!hit;i++){s.run(33.4);hit=s.ev('score')>0}s.ev('hoop=null;wait=9');return hit};
const gauss=()=>Math.sqrt(-2*Math.log(Math.random()+1e-9))*Math.cos(6.283*Math.random());
for(const[name,lo,hi]of[['near',180,320],['middle',320,460],['far',460,600]]){let best=[],rand=0,n=0;for(let k=0;k<N;k++){let q=0;do s.ev(`spawn(${name==='far'&&k%2?4:k%4})`);while((s.ev('hoop.c[2]')<lo||s.ev('hoop.c[2]')>hi)&&q++<3000);take();const cx=s.ev('hoop.c[0]');let good=[];
  for(const X of[110,196,285])for(const Y of[130,260,400,540])for(const h of[.2,.5,.8,1.1])for(const up of[0,450,-450]){n++;if(flick(X,Y,h,up)){rand++;good.push([X,Y,h,up])}}
  let top=0;for(const g of good.filter((_,i)=>i%Math.ceil(good.length/8)===0)){let w=0;for(let i=0;i<8;i++)w+=flick(g[0]+gauss()*12,g[1]+gauss()*12,g[2]+gauss()*.07,g[3]&&g[3]*(1+gauss()*.15));top=Math.max(top,w/8)}best.push(+top.toFixed(2))}
 console.log(name.padEnd(7),'a practised throw',(best.reduce((a,x)=>a+x,0)/N*100).toFixed(0)+'%',JSON.stringify(best),' any old throw',(rand/n*100).toFixed(0)+'%')}
process.exit(0)
