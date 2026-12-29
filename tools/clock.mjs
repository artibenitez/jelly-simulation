// The clock, in real time: throws, sink, a tap's grace, a finger's push, at 30, 60 and 120 pictures a second. usage: node tools/clock.mjs [folder of the version to measure]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(process.argv[2]||path.join(path.dirname(fileURLToPath(import.meta.url)),'..')),T={pointerType:'touch'},n1=x=>+x.toFixed(2);
for(const hz of[30,60,120]){const o=[];
 for(const k of[.25,.5,1]){const s=await load(root);s.ev('wait=99;Object.assign(b,{x:W/2,y:H/2,z:R,vx:0,vy:0,vz:0})');s.ev(`letGo([0,0],{shot:${k},tx:W/2,ty:H/2})`);const y=s.b.y;let t=0,pz=0;while(t<6&&s.b.z>pz-1&&s.b.z<s.ev('BACK-R-1')){pz=s.b.z;s.frame(1000/hz);t+=1/hz}o.push(`power ${k}: ${n1(t)} s sinks ${Math.round(s.b.y-y)}`)}
 {const s=await load(root);s.run(300,hz);s.ev('Object.assign(b,{x:W/2,y:H/2,z:300,vx:0,vy:0,vz:0})');s.ev('HEFT.pull=0');const m=s.J().seen,z=s.b.z;s.down(m.x,m.y,1,T);s.run(190,hz);o.push(`190 ms touch: ring ${n1(s.ev('b.power'))} crept ${Math.round(z-s.b.z)}`)}
 {const s=await load(root);s.run(300,hz);const m=s.J().seen;s.down(m.x,m.y,1,T);let t=0;while(s.ev('b.power')<1&&t<3){s.frame(1000/hz);t+=1/hz}o.push(`full ring ${n1(t)} s`)}
 {const s=await load(root);s.run(300,hz);s.ev('HEFT.pull=0;Object.assign(b,{x:W/2-60,y:H/2,z:140,vx:0,vy:0,vz:0})');const m=s.J().seen;s.down(m.x-70,m.y,1,T);s.run(100,hz);let top=0,px=s.J().seen.x;s.run(330,hz,t=>{const x=s.J().seen.x;top=Math.max(top,(x-px)*hz);px=x;s.move(m.x-70+(t+1000/hz)*.4,m.y,1,T)});o.push(`finger at 400: marble reaches ${Math.round(top)}, moved ${Math.round(s.J().seen.x-m.x)}`)}
 console.log(hz+' Hz | '+o.join(' | '))}
process.exit(0)
