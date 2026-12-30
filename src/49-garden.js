// ---------- the garden, for somebody who has just come: what is heard under a finger, how one finds out that it answers, and when the name goes. The fingers themselves are in 48-stir.js (dabs, puff, skinAt)
// Nothing explains the garden. Until somebody has touched it once on this device, the fluid does it: every few seconds a dent comes into the skin by itself, as if a drop had fallen, rests a moment and goes, and a curious koi comes to look. No sound: no finger was there
// The name stays while you only look, and through the first touches. When a finger has been in there for two and a half seconds it has found the garden, and the name goes; after half a minute of nobody touching it is back
const GARDEN={first:4,every:8,rest:2.6,enough:2.5,back:30};
let touchedOnce=false;try{touchedOnce=!!localStorage.getItem('koi-touched')}catch(e){}
let idle=0,playing=0,rain=GARDEN.first,ghosts=0;const fingered=new Map();
const canStir=()=>typeof dabs!=='undefined'&&!!gpu&&sideUp()==='garden'&&!boxAway();
// a dent without a finger, s seconds long
function dentBy(x,y,s,who='drop'){if(!canStir())return false;const id=who+ghosts++;dabs.set(id,{p:skinAt(x,y),v:[0,0,0],x,y,down:true,on:0,log:[[0,x,y,0,0]],ends:s,ghost:true});return true}
function callKoi(){hide();if(!dentBy(W/2,H*.55,5,'call'))return false;dent();return true}
function scatterKoi(){if(!canStir())return false;puff(skinAt(W/2,H*.5),[0,0,1900]);swish(.8);return true}
function gardenStep(real){if(!canStir()){fingered.clear();drawn(0);idle=playing=0;return}
 let real1=false,fast=0,pan=0;for(const[id,f]of dabs){if(f.ghost){if(f.down&&(f.ends-=real)<=0)f.down=false;continue}
  const side=clamp(f.x/W*2-1,-1,1)*.5,was=fingered.get(id);if(f.down){real1=true;if(!was){fingered.set(id,{top:0});dent(side)}const s=Math.hypot(...f.v);if(s>fast){fast=s;pan=side}fingered.get(id).top=s}
  else if(was){fingered.delete(id);const L=f.log,z=L[L.length-1],a=L.find(p=>z[0]-p[0]<=90)||z,d=(z[0]-a[0])/1000,s=d>.004?Math.hypot(z[3]-a[3],z[4]-a[4])/d:0;s>FLICK.from*3?swish((s-FLICK.from)/FLICK.full,side):dent(side,true)}}
 for(const id of fingered.keys())if(!dabs.has(id))fingered.delete(id);
 drawn(clamp((fast-40)/1100,0,1),pan);
 if(real1){idle=0;playing+=real;if(playing>GARDEN.enough)hide();if(!touchedOnce){touchedOnce=true;for(const f of dabs.values())if(f.ghost)f.down=false;try{localStorage.setItem('koi-touched','1')}catch(e){}}}
 else{idle+=real;if(idle>GARDEN.back&&hid){hid=false;playing=0}if(!touchedOnce&&(rain-=real)<=0){rain=GARDEN.every;dentBy(W*(.3+.4*Math.random()),H*(.48+.22*Math.random()),GARDEN.rest)}}}
