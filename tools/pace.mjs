// The toy protecting itself, with a made-up phone: a screen that refreshes at hz, a chip that needs so many ms. usage: node tools/pace.mjs
import {load} from './sim.mjs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
// picture and fluid: ms at full quality; flat: what the old fluid costs; stall: the browser itself waits for the chip instead of skipping
async function phone({hz=60,picture=4,fluid=3,flat=.5,koi=0,light=0,stall=false,noise=0,plain=false}){const s=await load(root),d=1000/hz,q=[],log=[];let free=0,odd=0,k=0,drawn=0;const P={picture,fluid,flat,koi,light};
 const chip={hits:[],busy:0,dev:{queue:{onSubmittedWorkDone:()=>({then:f=>{q[q.length-1].f=f}})}},draw(){this.hits.length=0;chip.busy=q.length;if(q.length>2)return;const[sc,th,kd,ls]=s.ev('[sscale,thrift,koiDetail,lightSteps]');odd^=1;const j=th===3?P.flat:th===2?(odd?P.fluid*.75:.1):th===1?P.fluid*.75:P.fluid;
  free=Math.max(free,s.now)+P.picture*(.3+.7*sc*sc)+j+P.koi*kd+P.light*ls/14;q.push({t:free});drawn++}};if(plain){delete chip.dev;delete chip.busy;chip.draw=function(){this.hits.length=0}}
 s.g.__chip=chip;s.ev('gpu=window.__chip');const st=()=>s.J();
 const tick=()=>{let gap=d*(1+noise*(((k++*7919)%13)/13-.5));if(stall)while(q.length&&q[0].t>s.now+gap)gap+=d;const to=s.now+gap;while(q.length&&q[0].t<=to){const x=q.shift(),n=s.now;s.wait(x.t-n);x.f&&x.f();s.wait(n-x.t)}s.frame(to-s.now)};
 const run=sec=>{const end=s.now+sec*1000,n=drawn,t0=s.now;while(s.now<end){tick();const r=st().rung;if(!log.length||log[log.length-1][1]!==r)log.push([+((s.now-1032)/1000).toFixed(2),r])}return(drawn-n)/(s.now-t0)*1000};return{s,run,log,P,st}}
for(const hz of[60,120])for(const stall of[false,true]){const n=`${hz} Hz${stall?', browser waits':''}: `;
 {const p=await phone({hz,stall,picture:3,fluid:2,noise:.3});p.run(60);ok(n+'a good phone gives nothing away',p.st().rung===0,JSON.stringify(p.log))}
 {const p=await phone({hz,stall,picture:16,fluid:3});p.run(1.2);const r=p.st().rung,f=p.run(5);ok(n+'a bit slow: only the scene softens',r>=1&&p.st().rung<=6&&f>56,JSON.stringify(p.log)+' fps '+f.toFixed(0))}
 {const p=await phone({hz,stall,picture:10,fluid:16});p.run(1.2);const r=p.st().rung,f=p.run(5);ok(n+'fluid too dear: saves on it',r>=6&&(stall||p.st().rung<9)&&f>56,JSON.stringify(p.log)+' fps '+f.toFixed(0))}
 {const p=await phone({hz,stall,picture:12,fluid:45});p.run(1.5);const r=p.st().rung,f=p.run(60);ok(n+'hopeless: flat fluid within 1.5 s, stays there',r===9&&p.st().rung===9&&f>56&&p.log.length<9,JSON.stringify(p.log)+' fps '+f.toFixed(0))}
 {const p=await phone({hz,stall});p.run(10);p.P.picture=20;p.P.fluid=14;p.run(20);const low=p.st().rung;p.P.picture=2;p.P.fluid=1;p.run(8);const wait=p.st().rung;p.run(200);ok(n+'hot for a while: down, waits, then back to full',low>=7&&wait===low&&p.st().rung===0,JSON.stringify(p.log))}
 {const p=await phone({hz,stall,picture:18,fluid:2});p.run(400);let ups=0;for(let i=1;i<p.log.length;i++)if(p.log[i][1]<p.log[i-1][1])ups++;ok(n+'on the edge: does not seesaw',ups<8,`${ups} climbs in 400 s, ends at ${p.st().rung}`)}
 {const p=await phone({hz,stall});p.run(5);p.P.picture=70;p.run(.1);p.P.picture=4;p.run(5);ok(n+'one hitch changes nothing',p.st().rung===1,JSON.stringify(p.log))}}
{const p=await phone({hz:30,picture:5,fluid:2});p.run(60);ok('low power mode, 30 Hz with an idle chip: gives nothing away',p.st().rung===0,JSON.stringify(p.log))}
{const p=await phone({hz:120,picture:7,fluid:4});p.run(30);ok('120 Hz, chip good for 90: keeps the fluid whole',p.st().rung<=6,JSON.stringify(p.log))}
{const p=await phone({picture:11,fluid:4,light:7});p.run(8);ok('light a little too dear: only its fineness gives way',p.st().rung===2&&p.s.ev('koiDetail===1&&lightSteps===8'),JSON.stringify(p.log))}
{const p=await phone({picture:11,fluid:4,koi:6});p.run(8);ok('koi a little too dear: light first, then they give way, the scene stays sharp',p.st().rung===3&&p.s.ev('koiDetail<1&&sscale===.84'),JSON.stringify(p.log))}
{const p=await phone({});p.run(2);const a=p.st().rung;p.s.wait(20000);p.run(5);ok('back from another app: nothing changes',a===1&&p.st().rung===1)}
{const p=await phone({hz:24,plain:true});p.run(120);ok('no chip to ask (WebGL): only the scene softens',p.st().rung===6&&p.st().thrift===0,JSON.stringify(p.log))}
{const p=await phone({picture:12,fluid:45});p.run(3);const r=p.st().rung;p.s.ev('gpu={...window.__chip}');p.run(1);ok('a new chip after a loss keeps what was learnt',p.st().rung===r,r)}
{const p=await phone({picture:12,fluid:45});p.s.g.__still=1;p.run(5);ok('tools can hold it still',p.st().rung===1)}
console.log(bad?`FAILED ${bad}`:'ALL OK');process.exit(bad?1:0);
