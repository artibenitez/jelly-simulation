// ---------- the still: the last picture of the side that leaves, while the live canvas rides the one that comes
// The new engine paints it itself: its last step runs once more, into the still. No WebGPU canvas is ever copied with drawImage: whether every phone can is not known, and here, where it cannot, it hands over black without a word
// The older engine is copied, in the very moment a picture has been drawn; the first copies are looked at, and a black one is never shown: then the box turns with the one live canvas (84-turn.js)
const STILL={good:0,bad:false};
const askStill=g=>{if(gpu&&gpu.dev){gpu.gave=false;gpu.still=g}};
function makeStill(g){g.style.padding=c.style.padding;
 if(gpu){const got=!!gpu.gave;gpu.still=null;gpu.gave=false;if(!got)dropStill(g);else STILL.good++;return got}
 if(STILL.bad)return false;try{g.width=c.width;g.height=c.height;const x=g.getContext('2d',{alpha:false});x.drawImage(c,0,0);
  if(STILL.good<2){ // a thin strip down the middle crosses the frame of the box twice, which is never dark
   const s=document.createElement('canvas');s.width=8;s.height=c.height;const y=s.getContext('2d',{willReadFrequently:true});y.drawImage(g,c.width>>1,0,8,c.height,0,0,8,c.height);const d=y.getImageData(0,0,8,c.height).data;let m=0;for(let i=0;i<d.length;i++)if(i%4<3&&d[i]>m)m=d[i];s.width=s.height=1;if(m<24)throw Error('black');STILL.good++}
  return true}catch(e){STILL.bad=true;BOOT.log.push('no still: '+e.message);dropStill(g);return false}}
// ten megabytes on a large phone: given back as soon as the turn is over
function dropStill(g){if(gpu&&gpu.dev)try{g.getContext('webgpu').unconfigure()}catch(e){}g.width=g.height=1;g.hidden=true}
