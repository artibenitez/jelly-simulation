// ---------- the light: sun through lily pads. There are no beams anywhere: 70-webgpu.js draws one small map of what the surface lets through (WG.light, from the pads and a slow swell), and shafts, pools, the light on the koi, on the dust and on the marble are all read from it, down along the sun
// SUNS: how strong it is; in the gauntlet the hoop and the clock come first. A page opens almost dark; the first touch of the garden brings the light, from the touched place outwards and downwards. Whoever has touched it before waits less
const SUNS={garden:1,gauntlet:.34},DAWN={first:3.6,again:2.0,dark:.26,at:null,k:0,long:3.6};
// 49-garden.js calls it, for a finger, however short its tap, and for the button. long: seconds
function dawnFrom(x,z=30){if(DAWN.at)return;DAWN.at=[x,z];DAWN.long=calm?.8:touchedOnce?DAWN.again:DAWN.first}
// LIT: garden: 1 the garden, 0 the gauntlet, and it goes over in about a second and a half. ball: how loud the marble's own light is. In the gauntlet it lights the room; in the garden the sun does, and the marble is no louder than the koi. In the dark before the first touch it is an ember that breathes: that is the invitation
// dim: 1 while the color wheel is up. It is done to the light itself, not with a veil over the picture: a veil turns what is brighter than white into gray, which looks brown beside so much blue
const LIT={garden:1,ball:.3,dim:0};
// DAWN.k: 0 dark, 1 broad day. Whoever goes straight to the gauntlet gets the light on the way, quickly
function dawnStep(real){if(!inGarden()&&!DAWN.at){dawnFrom(W/2);DAWN.long=1.4}if(DAWN.at&&DAWN.k<1)DAWN.k=Math.min(1,DAWN.k+real/DAWN.long);
 const go=clamp(real/(calm?.3:1.5),0,1);LIT.garden=clamp(LIT.garden+(inGarden()?go:-go),0,1);
 const night=calm?.34:.22+.26*(.5-.5*Math.cos(t*1.25))**2,day=.48+(holder!==null?.30:0),g=LIT.garden,to=(1-g)+g*(night+(day-night)*DAWN.k);LIT.ball+=(to-LIT.ball)*(1-Math.exp(-real*5));LIT.dim=clamp(LIT.dim+(ROOM.wheel?real:-real)/.2,0,1)}
// how light it is at a place, 0 to 1, for whoever wants to know: under a pad it is dark
const LEAN=()=>[.12+.05*Math.sin(t*.031),-.30+.04*Math.sin(t*.023)];
function shadeAt(x,y,z){const[a,c]=LEAN(),d=Math.max(0,y-SURF),X=x-a*d,Z=z-c*d,s=10+d*.07;let k=0;for(const p of PADS)k=Math.max(k,clamp((p.r+s-Math.hypot(X-p.x,Z-p.z))/(2*s),0,1));return k}
