// Is it even? The same guessing player as court.mjs, seeded so that two takes can be compared, by wall, by the way the hoop lies, and by depth; and how long a throw flies. usage: node tools/even.mjs [hoops per wall] [width height] [walls, like 4 or 01234]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),N=+process.argv[2]||60,SW=+process.argv[3]||424,SH=+process.argv[4]||760,WS=[...(process.argv[5]||'01234')].map(Number),names=['left','right','top','bottom','back'],G={},T={pointerType:'touch'};
// it reads the ring, so it holds for the power it wants, however fast the world's clock runs
const PACE=(await load(root)).ev("typeof PACE==='number'?PACE:1");
let sd=1;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,r=()=>rnd()*2-1,add=(k,won,first,t)=>{const g=G[k]??={n:0,got:0,first:0,fly:[]};g.n++;g.got+=won;g.first+=first;if(won)g.fly.push(t)};
for(const w of WS)for(let k=0;k<N;k++){sd=1+k*7919+w*104729;const s=await load(root,{seed:k*77+w*13+5,game:true,w:SW,h:SH});s.ev('hid=true');s.run(200);s.ev(`hoop=null;spawn(${w})`);s.run(2100);
 const flat=s.ev('hoop.axis[1]===1'),low=s.ev('hoop.c[1]>H/2'),z=s.ev('hoop.c[2]'),real=s.ev('hoop.w');let shots=0,won=false,fly=0;
 while(shots<8&&!won){const sc=p=>s.ev(`[${p.x}*zoom+offX,${p.y}*zoom+offY]`),Z=s.ev('zoom'),mm=sc(s.J().seen),hh=sc(s.ev('project(hoop.c)')),m={x:mm[0],y:mm[1]},h={x:hh[0],y:hh[1]};s.down(m.x,m.y,1,T);s.run(150);const pow=Math.min(1,.35+rnd()*.5),X=h.x+r()*20,Y=Math.min(SH-40,Math.max(30,h.y-22*Z*(1-pow)+r()*20));
  for(let i=1;i<=12;i++){s.move(m.x+(X-m.x)*i/12,m.y+(Y-m.y)*i/12,1,T);s.run(33)}s.run(Math.max(60,(pow*1250+296)/PACE-546));s.up(1,T);shots++;for(let i=0;i<150&&!won;i++){s.run(17);won=s.ev('score')>0;fly=i*17}}
 for(const g of[names[real],flat?'  flat '+(low?'below eye':'above eye'):'  facing',flat?'flat z'+(z<420?' near':' far'):'facing z'+(z<330?' near':z<500?' middle':' far'),'ALL'])add(g,won,won&&shots===1,fly)}
for(const[k,g]of Object.entries(G)){g.fly.sort((a,b)=>a-b);console.log(k.padEnd(20),`n ${g.n}`.padEnd(7),`scored ${(g.got/g.n*100).toFixed(0)}%`.padEnd(12),`first throw ${(g.first/g.n*100).toFixed(0)}%`.padEnd(17),`flight ${g.fly[g.fly.length>>1]} ms`)}
process.exit(0)
