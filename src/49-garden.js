// ---------- the garden, for somebody who has just come: what is heard under a finger, how one finds out that it answers, and when the name goes. The fingers themselves are in 48-stir.js (dabs, puff, skinAt)
// It opens almost dark. Within a second something breathes in there: a dent comes into the skin by itself, rests, goes, and comes again in the same place, under your thumb, and a curious koi comes to look. No sound and no words: no finger was there
// THE DAWN is in 49-light.js (DAWN.k, dawnFrom). Every visit begins in the dark, because the light is the garden's answer to you; it does not grow dark again, for whoever only watches is not to be punished for it. Here is what wakes it, how it sounds and when the name goes
const GARDEN={first:.7,every:4.4,rest:2.5,back:30};
let touchedOnce=false;try{touchedOnce=!!localStorage.getItem('koi-touched')}catch(e){}
let idle=0,rain=GARDEN.first,ghosts=0;
function wakeUp(x=W/2){if(DAWN.at)return;dawnFrom(x);touchedOnce=true;sung=false;for(const f of dabs.values())if(f.ghost&&!f.called)f.down=false;try{localStorage.setItem('koi-touched','1')}catch(e){}}
// the sound of the light. A phone lets no sound out before the first finger is lifted: then it joins the dawn where it is
let sung=true;
function dawnSings(){if(!sung&&ac&&ac.state==='running'){sung=true;sunrise(Math.max(1.6,DAWN.long*(1-DAWN.k)),DAWN.at[0]/W*2-1)}if(DAWN.at&&DAWN.k>.55&&!hid&&idle<GARDEN.back)hide()}
const canStir=()=>typeof dabs!=='undefined'&&!!gpu&&sideUp()==='garden'&&!boxAway();
// a dent without a finger, s seconds long
function dentBy(x,y,s,who='drop'){if(!canStir())return false;const id=who+ghosts++;dabs.set(id,{p:skinAt(x,y),v:[0,0,0],x,y,down:true,on:0,log:[[0,x,y,0,0]],ends:s,ghost:true,called:who==='call'});return true}
function callKoi(){if(!canStir())return false;wakeUp();if(!dentBy(W/2,H*.55,5,'call'))return false;dent();return true}
function scatterKoi(){if(!canStir())return false;wakeUp();puff(skinAt(W/2,H*.5),[0,0,1900]);swish(.8);return true}
// on a lily pad (49-lily.js) it sounds otherwise than on the bare skin
// a finger is noted on the finger itself (known, gone), so that even a tap shorter than a picture is heard and brings the light
function gardenStep(real){if(!canStir()){drawn(0);idle=0;sung=true;return}dawnSings();
 let touch=false,fast=0,pan=0,first,leaf;for(const f of dabs.values()){if(f.ghost){if(f.down&&(f.ends-=real)<=0)f.down=false;continue}
  const side=clamp(f.x/W*2-1,-1,1)*.5,s=Math.hypot(...f.v);if(!f.known){f.known=touch=true;first=f.x;pan=side;(leaf=lilyUnder(f.x,f.y))?padTouch(.6,leaf.p.x+leaf.dx):dent(side)}if(f.down){touch=true;if(s>=fast){fast=s;pan=side}}
  else if(!f.gone){f.gone=true;const L=f.log,z=L[L.length-1],a=L.find(p=>z[0]-p[0]<=90)||z,d=(z[0]-a[0])/1000,q=d>.004?Math.hypot(z[3]-a[3],z[4]-a[4])/d:0;q>FLICK.from*3?swish((q-FLICK.from)/FLICK.full,side):(leaf=lilyUnder(f.x,f.y))?padTouch(.6,leaf.p.x,true):dent(side,true)}}
 drawn(clamp((fast-40)/1100,0,1),pan);
 if(touch){idle=0;wakeUp(first)}
 else{idle+=real;if(idle>GARDEN.back&&DAWN.at)hid=false;if(!DAWN.at&&(rain-=real)<=0){rain=GARDEN.every;dentBy(W*.5,H*.62,GARDEN.rest)}}}
