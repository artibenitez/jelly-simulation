// Skill, luck and depth. For hoops near, middle and far, a player lifts the marble, finds a good flick, then repeats it with a human's shake. usage: node tools/aim.mjs [hoops per depth] [HEFT as JSON]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),N=+process.argv[2]||4,T={pointerType:'touch'};
const s=await load(root,{game:true,seed:11});s.ev('hid=true');if(process.argv[3])s.ev(`Object.assign(HEFT,${process.argv[3]})`);s.run(300);
const take=()=>{s.g.__k=s.ev('hoop')};
// from: height on the screen where the marble is let go
export const flick=(from,ang,v,sec=2.6)=>{s.ev('{hoop=null;wait=9;Object.assign(b,{x:W/2,y:H-M-R,z:REST,vx:0,vy:0,vz:0,fz:0,s:0,sv:0,lift:0,in:true,out:false});fing.clear();holder=null;gate={a:2,s:1}}');
 const m=s.J().seen;s.down(m.x,m.y,1,T);for(let i=1;i<=12;i++){s.move(m.x,m.y+(from-m.y)*i/12,1,T);s.run(33)}s.run(350);s.ev('{hoop=window.__k;hoop.won=false;hoop.grow=1;over=side();going=0;rimmed=-9;score=0;SCORE.age=9;SCORE.broke=true}');
 for(let i=1;i<=5;i++){s.move(m.x+Math.sin(ang)*v*.0167*i,from-Math.cos(ang)*v*.0167*i,1,T);s.run(16.7)}s.up(1,T);let hit=false,peak=0;for(let i=0;i<sec*30&&!hit;i++){s.run(33.4);if(i<30)peak=Math.max(peak,s.b.z);hit=s.ev('score')>0}s.ev('hoop=null;wait=9');return[hit,peak]};
const gauss=()=>Math.sqrt(-2*Math.log(Math.random()+1e-9))*Math.cos(6.283*Math.random());
s.ev('spawn(4)');take();console.log('a flick straight up, how deep within a second:',[200,400,700,1000,1500,2200].map(v=>v+'→'+Math.round(flick(420,0,v)[1])).join('  '),'| back wall 640');
for(const[name,lo,hi]of[['near',180,320],['middle',320,460],['far',460,600]]){let best=[],rand=0,n=0;for(let k=0;k<N;k++){let q=0;do s.ev(`spawn(${name==='far'&&k%2?4:k%4})`);while((s.ev('hoop.c[2]')<lo||s.ev('hoop.c[2]')>hi)&&q++<3000);take();let good=[];
  for(const y of[600,440,280])for(let a=-.6;a<=.6001;a+=.2)for(const v of[200,350,550,800,1150,1600]){n++;if(flick(y,a,v)[0]){rand++;good.push([y,a,v])}}
  let top=0;for(const[y,a,v]of good.filter((_,i)=>i%Math.ceil(good.length/8)===0)){let w=0;for(let i=0;i<8;i++)w+=flick(y+gauss()*12,a+gauss()*.05,v*(1+gauss()*.10))[0];top=Math.max(top,w/8)}best.push(+top.toFixed(2))}
 console.log(name.padEnd(7),'a practised flick',(best.reduce((a,x)=>a+x,0)/N*100).toFixed(0)+'%',JSON.stringify(best),' any old flick',(rand/n*100).toFixed(0)+'%')}
process.exit(0)
