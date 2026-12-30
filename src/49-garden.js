// ---------- the garden, for somebody who has just come: how one finds out that it answers, and when the name goes. The fingers themselves are in 48-stir.js (dabs, puff, skinAt)
// It opens almost dark. A finger leaves no trace on the water and makes no sound: what answers is the light, and the koi. Within a second the one that is still awake comes to look, by itself, and again every few seconds
// THE DAWN is in 49-light.js (DAWN.k, dawnFrom). Every visit begins in the dark, because the light is the garden's answer to you; it does not grow dark again, for whoever only watches is not to be punished for it. Here is what wakes it (a finger on the water or on the marble, a key, a button), how it sounds and when the name goes
const GARDEN={first:.7,every:4.4,rest:2.5,back:30};
let touchedOnce=false;try{touchedOnce=!!localStorage.getItem('koi-touched')}catch(e){}
let idle=0,lure=GARDEN.first,lures=0,thrown=b.thrown;
function wakeUp(x=W/2){if(DAWN.at)return;dawnFrom(x);touchedOnce=true;sung=false;for(const f of dabs.values())if(f.ghost&&!f.called)f.down=false;try{localStorage.setItem('koi-touched','1')}catch(e){}}
// the sound of the light. A phone lets no sound out before the first finger is lifted: then it joins the dawn where it is
let sung=true;
function dawnSings(){if(!sung&&ac&&ac.state==='running'){sung=true;sunrise(Math.max(1.6,DAWN.long*(1-DAWN.k)),DAWN.at[0]/W*2-1)}if(DAWN.at&&DAWN.k>.55&&!hid&&idle<GARDEN.back)hide()}
const canStir=()=>inGarden()&&!ROOM.wheel;
// it calls the koi like a quiet finger, and nobody's finger is there, s seconds long
function callTo(x,y,s,who='lure'){if(!canStir())return false;const id=who+lures++;dabs.set(id,{p:skinAt(x,y),v:[0,0,0],x,y,down:true,on:0,log:[[0,x,y,0,0]],ends:s,ghost:true,called:who==='call'});return true}
function callKoi(){if(!canStir())return false;wakeUp();return callTo(W/2,H*.55,5,'call')}
function scatterKoi(){if(!canStir())return false;wakeUp();puff(skinAt(W/2,H*.5),[0,0,1900]);return true}
// a finger is noted on the finger itself (known), so that even a tap shorter than a picture brings the light
function gardenStep(real){if(!canStir()){idle=0;sung=true;thrown=b.thrown;return}dawnSings();
 let x=null;for(const f of dabs.values())if(f.ghost){if(f.down&&(f.ends-=real)<=0)f.down=false}else if(f.down||!f.known){f.known=true;x??=f.x}
 for(const f of fing.values())x??=f.tx;if(b.thrown!==thrown||b.call){thrown=b.thrown;x??=b.x}
 if(x!==null){idle=0;wakeUp(x);return}
 idle+=real;if(idle>GARDEN.back&&DAWN.at)hid=false;if(!DAWN.at&&(lure-=real)<=0){lure=GARDEN.every;callTo(W*.5,H*.62,GARDEN.rest)}}
