// ---------- the light of all three sides: sun through lily pads. There are no beams anywhere: 70-webgpu.js draws one small map of what the surface lets through (WG.light, from the pads and a slow swell), and shafts, pools, the light on the koi, on the dust and on the marble are all read from it, down along the sun
// SUNS: how strong it is on each side; the hoop and the clock come first in the gauntlet. A page opens almost dark; the first touch of the garden brings the light, from the touched place outwards and downwards. Whoever has touched it before waits less
const SUNS={garden:1,wheel:.62,gauntlet:.34},DAWN={first:3.6,again:2.0,dark:.26,at:null,k:0,long:3.6};
// 49-garden.js calls it, for a finger, however short its tap, and for the button. long: seconds
function dawnFrom(x,z=30){if(DAWN.at)return;DAWN.at=[x,z];DAWN.long=calm?.8:touchedOnce?DAWN.again:DAWN.first}
// k: 0 dark, 1 broad day. Any side but the garden has its light already, and who has been there finds the garden lit
function dawnStep(real){if(sideUp()!=='garden'){DAWN.at=DAWN.at||[W/2,30];DAWN.k=1}
 if(DAWN.at&&DAWN.k<1)DAWN.k=Math.min(1,DAWN.k+real/DAWN.long)}
// how light it is at a place, 0 to 1, for whoever wants to know: under a pad it is dark
const LEAN=()=>[.12+.05*Math.sin(t*.031),-.30+.04*Math.sin(t*.023)];
function shadeAt(x,y,z){const[a,c]=LEAN(),d=Math.max(0,y-SURF),X=x-a*d,Z=z-c*d,s=10+d*.07;let k=0;for(const p of PADS)k=Math.max(k,clamp((p.r+s-Math.hypot(X-p.x,Z-p.z))/(2*s),0,1));return k}
