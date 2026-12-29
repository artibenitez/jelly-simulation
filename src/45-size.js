// the screen changed under a finger (a phone turned, a window pulled): the finger is still on the same spot of the glass, so everything it remembers is said again in the new measure. No jump, no throw, no turn
function refit(z,x,y){if(z===zoom&&x===offX&&y===offY)return;const X=v=>(v*z+x-offX)/zoom,Y=v=>(v*z+y-offY)/zoom;for(const f of fing.values()){for(const k of['px','gx','tx'])if(f[k]!==undefined)f[k]=X(f[k]);for(const k of['py','gy','ty'])if(f[k]!==undefined)f[k]=Y(f[k]);for(const p of f.log){p[1]=X(p[1]);p[2]=Y(p[2])}f.past=[]}for(const p of turning.values()){p[0]=X(p[0]);p[1]=Y(p[1])}}
// ---------- sizes: the cube as large as the shorter side of the screen allows, in the middle; a fine CRT grid (about one dot per point), a slightly larger grid for lettering, and a scene scale that adapts
let lw=1,lh=1,dpr=1,cs=1,cell=1,hs=1.5,hw=1,hh=1,sscale=.84;const hc=document.createElement('canvas'),hx=hc.getContext('2d');
let zoom=1,offX=0,offY=0; // screen points per point of the world, and where the square picture starts
function size(){const r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;dpr=Math.min(devicePixelRatio||1,3);const was=[zoom,offX,offY],room=Math.min(r.width,r.height),z=clamp(room/440,1,1.6);
 cell=Math.max(1,Math.round(z*dpr));lw=lh=Math.max(64,Math.floor(room*dpr/cell+.01));const side=lw*cell/dpr;W=H=SIDE;zoom=side/SIDE;cs=SIDE/lw;c.width=c.height=lw*cell; // whole dots, so that the grid stays even
 offX=Math.round((r.width-side)/2*dpr)/dpr;offY=Math.round((r.height-side)/2*dpr)/dpr;c.style.padding=`${offY}px ${r.width-side-offX}px ${r.height-side-offY}px ${offX}px`; // the empty rim still feels fingers, to turn the box
 refit(...was);hs=Math.max(1,Math.round(1.5*z*dpr))/dpr/zoom;hw=hh=Math.ceil(SIDE/hs);hc.width=hw;hc.height=hh;
 if(!born){b.x=W*.5;b.y=H-M-R;for(const p of P){p.x=M+p.hx*(W-2*M);p.y=M+p.hy*(H-2*M)}born=true}}
