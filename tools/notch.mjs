// Every notch of the ring, thrown straight at the back wall, on three shapes of screen. usage: node tools/notch.mjs ["code to run first"]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),pre=process.argv[2]||'';
for(const[n,w,h]of[['phone',393,760],['laptop',1440,850],['sideways',844,342]]){console.log(n,'| notch: launch speed, seconds to the back, points sunk there, speed left %, box depths flown, knocks, rest s');
 for(let k=0;k<=8;k++){const s=await load(root,{w,h});s.ev('wait=99;'+pre);s.ev(`Object.assign(b,{x:W/2,y:H/2,z:R,vx:0,vy:0,vz:0});window.__n=0;{const o=hit;hit=(k,v,...a)=>{if(k!=='stick'&&v>30)window.__n++;return o(k,v,...a)}}`);
  const V=s.ev(`letGo([0,0],{shot:${k}/8,tx:W/2,ty:H/2});Math.hypot(b.vx,b.vy,b.vz)`),y0=s.b.y;let t=0,at=null,len=0,far=0,still=0,p=[s.b.x,s.b.y,s.b.z];
  while(t<20&&still<30){const vz=s.b.vz;s.frame(1000/120);t+=1/120;const q=[s.b.x,s.b.y,s.b.z];len+=Math.hypot(...q.map((x,i)=>x-p[i]));p=q;far=Math.max(far,q[2]);if(!at&&q[2]>=s.ev('BACK-R')-9&&s.b.vz<vz*.9)at=[t.toFixed(2),Math.round(s.b.y-y0),Math.round(vz/V*100)+'%'];still=Math.hypot(s.b.vx,s.b.vy,s.b.vz)<8?still+1:0}
  console.log('  ',k,Math.round(V),...(at||['never, got to '+Math.round(far/s.ev('BACK')*100)+'%']),(len/s.ev('BACK')).toFixed(1),s.g.__n,(t-.25).toFixed(1))}}
process.exit(0)
