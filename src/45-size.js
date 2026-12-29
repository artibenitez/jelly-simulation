// ---------- sizes: the cube as large as the shorter side of the screen allows, in the middle; a fine CRT grid (about one dot per point), a slightly larger grid for lettering, and a scene scale that adapts
let lw=1,lh=1,dpr=1,cs=1,cell=1,hs=1.5,hw=1,hh=1,sscale=.84;const hc=document.createElement('canvas'),hx=hc.getContext('2d');
let zoom=1,offX=0,offY=0; // screen points per point of the world, and where the square picture starts
function size(){const r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;dpr=Math.min(devicePixelRatio||1,3);const room=Math.min(r.width,r.height),z=clamp(room/440,1,1.6);
 cell=Math.max(1,Math.round(z*dpr));lw=lh=Math.max(64,Math.floor(room*dpr/cell+.01));const side=lw*cell/dpr;W=H=SIDE;zoom=side/SIDE;cs=SIDE/lw;c.width=c.height=lw*cell; // whole dots, so that the grid stays even
 offX=Math.round((r.width-side)/2*dpr)/dpr;offY=Math.round((r.height-side)/2*dpr)/dpr;c.style.padding=`${offY}px ${r.width-side-offX}px ${r.height-side-offY}px ${offX}px`; // the empty rim still feels fingers, to turn the box
 hs=Math.max(1,Math.round(1.5*z*dpr))/dpr/zoom;hw=hh=Math.ceil(SIDE/hs);hc.width=hw;hc.height=hh;
 if(!born){b.x=W*.5;b.y=H-M-R;for(const p of P){p.x=M+p.hx*(W-2*M);p.y=M+p.hy*(H-2*M)}born=true}}
