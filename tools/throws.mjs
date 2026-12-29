// How throws and pokes really fly in the box. usage: node tools/throws.mjs ["code to run first, e.g. HEFT.thick=.9"]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),pre=process.argv[2]||'';const T={pointerType:'touch'};
const watch=(s)=>{const o={cross:null,vHit:null,sink:null,vBack:null,front:null,hits:0,len:0,rest:null,floor:null};const y0=s.b.y,x0=s.b.x;let t=0,still=0,pv=0,p=[s.b.x,s.b.y,s.b.z],n0=s.hits.length;s.ev('window.__n=0;window.__t=0;{const o=hit;hit=(k,v,...a)=>{if(k!=="stick"&&v>30)window.__n++;return o(k,v,...a)}}');
 for(;t<15000;){pv=Math.hypot(s.b.vx,s.b.vy,s.b.vz);const vz=s.b.vz;s.frame(1000/120);t+=1000/120;const q=[s.b.x,s.b.y,s.b.z];o.len+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);p=q;
  if(vz>25&&s.b.vz<=0&&o.cross===null){if(s.b.z>1500){o.cross=Math.round(t);o.vHit=Math.round(vz);o.sink=Math.round(s.b.y-y0);o.vBack=Math.round(-s.b.vz)}else o.cross='-'}
  if(vz<-25&&s.b.vz>=0&&o.front===null)o.front=Math.round(t);if(o.floor===null&&s.b.y>=s.ev('H-M-R')-1)o.floor=Math.round(t);
  const v=Math.hypot(s.b.vx,s.b.vy,s.b.vz);if(v<8){still+=1;if(still>30){o.rest=Math.round(t-250);break}}else still=0}
 o.knocks=s.g.__n;o.len=Math.round(o.len/400*10)/10;return o};
const row=(n,o)=>console.log(n.padEnd(26),Object.entries(o).filter(([k])=>k!=='hits').map(([k,v])=>`${k} ${v}`).join('  '));
for(const[X,Y]of[[212,380],[212,200],[320,300]]){console.log(`thrown from the glass at ${X},${Y}`);for(const ms of[200,400,600,850,1100,1450,2000]){const s=await load(root,{});s.ev('wait=99;'+pre);s.ev(`Object.assign(b,{x:${X},y:${Y},z:R,vx:0,vy:0,vz:0})`);const m=s.J().seen;s.down(m.x,m.y,1,T);s.run(ms,120);const p=s.ev('b.power');s.up(1,T);s.frame(1);const v=Math.hypot(s.b.vx,s.b.vy,s.b.vz);row(` hold ${ms} p${p.toFixed(2)} v${v.toFixed(0)}`,watch(s))}}
console.log('poked');for(const[n,z,floor,ox,oy]of[['air, middle',180,0,0,0],['at the front glass',27,0,0,0],['on the floor, middle',140,1,0,0],['floor, low',140,1,0,.6],['floor, side',140,1,.6,0],['floor, top',140,1,0,-.6]]){const s=await load(root,{});s.ev('wait=99;'+pre);s.ev(`Object.assign(b,{x:W/2,y:${floor?'H-M-R':'H/2'},z:${z},vx:0,vy:0,vz:0})`);const m=s.J().seen;s.down(m.x+ox*m.r,m.y+oy*m.r,1,T);s.run(90,120);const y0=s.b.y,q0=[s.b.x,s.b.y,s.b.z];s.up(1,T);s.frame(1);let up=0;s.run(400,120,()=>up=Math.max(up,y0-s.b.y));const q=[s.b.x,s.b.y,s.b.z].map((x,i)=>Math.round(x-q0[i]));row(' '+n,{up:Math.round(up),moved400ms:q.join(','),...watch(s)})}
process.exit(0)
