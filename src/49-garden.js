// ---------- the garden, for somebody who has just come: what is heard under a finger, how one finds out that it answers, and when the name goes. The fingers themselves are in 48-stir.js (dabs, puff, skinAt)
// It opens almost dark. Within a second something breathes in there: a dent comes into the skin by itself, rests, goes, and comes again in the same place, under your thumb, and a curious koi comes to look. No sound and no words: no finger was there
// THE DAWN. The first touch lets the light in, from above, between the pads. Every visit begins in the dark, because the light is the garden's answer to you; but only the very first dawn on a device takes its full time. Left alone it grows dark again, and the next touch wakes it again. Whoever comes home from the gauntlet or the wheel finds it light
// DAWN.k: how much of the light is there, 0 the dark start to 1 day, already eased: the one number for the picture. It is 1 on the other sides of the box, always. DAWN.x: where across the picture the touch was that woke it, for whoever wants to begin there
const GARDEN={first:.7,every:4.4,rest:2.5,back:30},DAWN={k:0,x:.5,up:false,t:0,s:4,long:4,short:2.2,dusk:9,heard:true};
let touchedOnce=false;try{touchedOnce=!!localStorage.getItem('koi-touched')}catch(e){}
let idle=0,rain=GARDEN.first,ghosts=0;
function wakeUp(x=.5){if(DAWN.up)return;Object.assign(DAWN,{up:true,x,s:touchedOnce?DAWN.short:DAWN.long,heard:false});for(const f of dabs.values())if(f.ghost&&!f.called)f.down=false;touchedOnce=true;try{localStorage.setItem('koi-touched','1')}catch(e){}}
// the light, once a picture. A phone lets no sound out before the first finger is lifted: then the sound joins the dawn where it is
function dawnStep(real){if(!gpu){DAWN.k=1;return}if(sideUp()!=='garden'){DAWN.k=DAWN.t=1;DAWN.up=DAWN.heard=true;return}
 DAWN.t=clamp(DAWN.t+real/(DAWN.up?DAWN.s:-DAWN.dusk),0,1);DAWN.k=DAWN.t*DAWN.t*(3-2*DAWN.t);
 if(DAWN.up&&!DAWN.heard&&ac&&ac.state==='running'){DAWN.heard=true;sunrise(Math.max(1.6,DAWN.s*(1-DAWN.t)),DAWN.x*2-1)}if(DAWN.up&&DAWN.t>.55&&!hid&&idle<GARDEN.back)hide()}
const canStir=()=>typeof dabs!=='undefined'&&!!gpu&&sideUp()==='garden'&&!boxAway();
// a dent without a finger, s seconds long
function dentBy(x,y,s,who='drop'){if(!canStir())return false;const id=who+ghosts++;dabs.set(id,{p:skinAt(x,y),v:[0,0,0],x,y,down:true,on:0,log:[[0,x,y,0,0]],ends:s,ghost:true,called:who==='call'});return true}
function callKoi(){if(!canStir())return false;wakeUp();if(!dentBy(W/2,H*.55,5,'call'))return false;dent();return true}
function scatterKoi(){if(!canStir())return false;puff(skinAt(W/2,H*.5),[0,0,1900]);swish(.8);return true}
// on a lily pad (49-lily.js) it sounds otherwise than on the bare skin
// a finger is noted on the finger itself (known, gone), so that even a tap shorter than a picture is heard and brings the light
function gardenStep(real){dawnStep(real);if(!canStir()){drawn(0);idle=0;return}
 let touch=false,fast=0,pan=0,leaf;for(const f of dabs.values()){if(f.ghost){if(f.down&&(f.ends-=real)<=0)f.down=false;continue}
  const side=clamp(f.x/W*2-1,-1,1)*.5,s=Math.hypot(...f.v);if(!f.known){f.known=touch=true;pan=side;(leaf=lilyUnder(f.x,f.y))?padTouch(.6,leaf.p.x+leaf.dx):dent(side)}if(f.down){touch=true;if(s>=fast){fast=s;pan=side}}
  else if(!f.gone){f.gone=true;const L=f.log,z=L[L.length-1],a=L.find(p=>z[0]-p[0]<=90)||z,d=(z[0]-a[0])/1000,q=d>.004?Math.hypot(z[3]-a[3],z[4]-a[4])/d:0;q>FLICK.from*3?swish((q-FLICK.from)/FLICK.full,side):(leaf=lilyUnder(f.x,f.y))?padTouch(.6,leaf.p.x,true):dent(side,true)}}
 drawn(clamp((fast-40)/1100,0,1),pan);
 if(touch){idle=0;wakeUp(pan+.5)}
 else{idle+=real;if(idle>GARDEN.back&&DAWN.up){hid=DAWN.up=false;rain=GARDEN.every}if(!DAWN.up&&(rain-=real)<=0){rain=GARDEN.every;dentBy(W*.5,H*.62,GARDEN.rest)}}}
