// ---------- the light of all three sides: sun through lily pads. There are no beams anywhere: 70-webgpu.js draws one small map of what the surface lets through (WG.light, from the pads and a slow swell), and shafts, pools, the light on the koi, on the dust and on the marble are all read from it, down along the sun
// SUNS: how strong it is on each side; the hoop and the clock come first in the gauntlet. A page opens almost dark; the first touch of the garden brings the light, from the touched place outwards and downwards. Whoever has touched it before waits less
const SUNS={garden:1,wheel:.62,gauntlet:.34},DAWN={first:3.6,again:2.0,dark:.26,at:null,k:0};
// until 49-lily.js has bodies for them: seven that only drift. x, z: where, on the surface; r: how large; turn: which way the slit points; tilt: how the leaf leans, its slope along x and along z; dip: how far it is pressed under
const STILLPADS=[[95,150,58],[318,92,40],[300,300,74],[120,430,66],[352,560,52],[205,690,70],[90,900,60]].map(([x,z,r],i)=>({x,z,r,x0:x,z0:z,turn:i*2.1,tilt:[0,0],dip:0}));
const lilies=()=>{if(typeof PADS!=='undefined')return PADS;STILLPADS.forEach((p,i)=>{p.x=p.x0+9*Math.sin(t*.09+i*1.7);p.z=p.z0+14*Math.sin(t*.07+i*2.3);p.turn+=.00035*(i%2?1:-1);p.tilt=[.05*Math.sin(t*.4+i),.05*Math.cos(t*.33+i*2)]});return STILLPADS};
function dawnFrom(x,z=30){if(!DAWN.at)DAWN.at=[x,z]}
// k: 0 dark, 1 broad day. Any side but the garden has its light already, and who has been there finds the garden lit
function dawnStep(real){if(sideUp()!=='garden'){DAWN.at=DAWN.at||[W/2,30];DAWN.k=1}
 else if(!DAWN.at)for(const[id,f]of dabs)if(f.down&&(!f.ghost||/^call/.test(id)))dawnFrom(f.x);
 if(DAWN.at&&DAWN.k<1)DAWN.k=Math.min(1,DAWN.k+real/(calm?.8:DAWN.long??=touchedOnce&&!dawnStep.first?DAWN.again:DAWN.first))}
dawnStep.first=!touchedOnce;
// how light it is at a place, 0 to 1, for whoever wants to know: under a pad it is dark
const LEAN=()=>[.12+.05*Math.sin(t*.031),-.30+.04*Math.sin(t*.023)];
function shadeAt(x,y,z){const[a,c]=LEAN(),d=Math.max(0,y-M),X=x-a*d,Z=z-c*d,s=10+d*.07;let k=0;for(const p of lilies())k=Math.max(k,clamp((p.r+s-Math.hypot(X-p.x,Z-p.z))/(2*s),0,1));return k}
