// The rhythm of one round in real milliseconds: the ring fills, a throw goes through, the world stops, the glass breaks, it is dark, the next hoop comes. usage: node tools/rhythm.mjs [hz] [root of another copy]
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=process.argv[3]||path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),hz=+process.argv[2]||120,ms=1000/hz,T={pointerType:'touch'};
const out={};{const s=await load(root,{game:true,seed:7});s.ev('hid=true;wait=99');s.run(3000);const m=s.J().seen;s.down(m.x,m.y,1,T);let t=0;while(s.ev('b.power')<1&&t<4000){s.run(ms,hz);t+=ms;if(!out.firstTick&&s.ev('b.power')>=.125)out.firstTick=t}out.full=t}
for(const clean of[1,0]){const s=await load(root,{game:true,seed:7});s.ev('hid=true');s.run(200);s.ev('hoop=null;spawn(.2)');s.run(1500);
 s.ev(`score=6;{const a=hoop.axis,c=hoop.c;[b.x,b.y,b.z]=c.map((x,i)=>x-a[i]*60);[b.vx,b.vy,b.vz]=a.map(x=>x*900);over=side();going=0;rimmed=${clean?-9:'t'}}`);
 let n=0;while(s.ev('score')===6&&n++<200)s.run(ms,hz);let t=0;const o=out[clean?'clean':'rim']={},mark=(k,v)=>{if(v&&o[k]===undefined)o[k]=Math.round(t)};
 while(t<4000){s.run(ms,hz);t+=ms;mark('breaks',s.ev('SCORE.broke'));if(o.breaks===undefined)continue;mark('fullSpeed',t-o.breaks>=s.ev('STOP.ease')*1000);mark('totalShows',s.ev("board()")[0]!=='+');mark('hologramGone',s.ev('SCORE.age')>s.ev('HOLO.from+HOLO.len'));mark('darkest',false);o.dimmest=+Math.min(o.dimmest??1,s.ev('dim')).toFixed(2);mark('hoopComes',s.ev('!!hoop'));mark('hoopPlayable',s.ev('!!hoop&&hoop.grow>=.6'));mark('lit',o.hoopComes&&s.ev('dim')>.9)}}
out.firstTick=Math.round(out.firstTick);out.full=Math.round(out.full);console.log(JSON.stringify(out,null,1).replace(/\n\s+/g,' '));process.exit(0)
