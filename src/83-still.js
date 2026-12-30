// ---------- the still: a copy of the picture that rides the side of the box that leaves, while the live canvas rides the one that comes
// It must be taken in the very moment a picture has been drawn, or the canvas is empty by then. And a phone may refuse to copy such a canvas, or hand over a black one: so the first copies are looked at, and one that is no good is never shown
const STILL={good:0,bad:false};
function makeStill(g){if(STILL.bad)return false;try{g.width=c.width;g.height=c.height;const x=g.getContext('2d',{alpha:false});x.drawImage(c,0,0);
  if(STILL.good<2){ // a thin strip down the middle crosses the frame of the box twice, which is never dark
   const s=document.createElement('canvas');s.width=8;s.height=c.height;const y=s.getContext('2d',{willReadFrequently:true});y.drawImage(g,c.width>>1,0,8,c.height,0,0,8,c.height);const d=y.getImageData(0,0,8,c.height).data;let m=0;for(let i=0;i<d.length;i++)if(i%4<3&&d[i]>m)m=d[i];s.width=s.height=1;if(m<24)throw Error('black');STILL.good++}
  return true}catch(e){STILL.bad=true;BOOT.log.push('no still: '+e.message);dropStill(g);return false}}
// ten megabytes on a large phone: given back as soon as the turn is over
const dropStill=g=>{g.width=g.height=1;g.hidden=true};
