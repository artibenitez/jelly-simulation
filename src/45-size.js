// the tube bulges (BULGE, the same sum as in the shaders): the picture is drawn a little curved, so what is seen at a point of the screen is not quite what lies there on a flat one. The middle of each side stays put, corners come in
// seenAt: the point of the world's picture that is seen at a point of the screen; shown: the other way round
function seenAt(x,y){const u=(x-offX)/zoom/W-.5,v=(y-offY)/zoom/H-.5,k=(1+BULGE*(u*u+v*v))/(1+BULGE*.25);return[W*(.5+u*k),H*(.5+v*k)]}
function shown(x,y){const u=x/W-.5,v=y/H-.5,p=Math.hypot(u,v),a=p*(1+BULGE*.25);let r=a;for(let i=0;i<6;i++)r-=(r*(1+BULGE*r*r)-a)/(1+3*BULGE*r*r);const k=p?r/p:1;return[(.5+u*k)*W*zoom+offX,(.5+v*k)*H*zoom+offY]}
// the screen changed under a finger (a phone turned, a window pulled): the finger is still on the same spot of the glass, so everything it remembers is looked up again there. No jump, no throw
function refit(){for(const f of fing.values()){for(const p of f.log)[p[1],p[2]]=seenAt(p[3],p[4]);const z=f.log[f.log.length-1];f.px=f.gx=f.tx=z[1];f.py=f.gy=f.ty=z[2];f.past=[]}}
// ---------- sizes: the box fills the screen, whatever its shape; a fine CRT grid (about one dot per point), a slightly larger grid for lettering, and a scene scale that adapts
let lw=1,lh=1,dpr=1,cs=1,cell=1,hs=1.5,hw=1,hh=1,sscale=.84;const hc=document.createElement('canvas'),hx=hc.getContext('2d');
let zoom=1,offX=0,offY=0; // screen points per point of the world, and where the picture starts
function size(){const r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;dpr=Math.min(devicePixelRatio||1,3);const was=[zoom,offX,offY,W,H].join(),ow=W,oh=H,z=clamp(Math.sqrt(r.width*r.height)/546,1,1.6);
 cell=Math.max(1,Math.min(2,Math.round(z*dpr)),Math.round(z*.75*dpr));lw=Math.max(64,Math.floor(r.width*dpr/cell+.01));lh=Math.max(64,Math.floor(r.height*dpr/cell+.01));const sw=lw*cell/dpr,sh=lh*cell/dpr;zoom=Math.min(sw,sh)/SIDE;W=sw/zoom;H=sh/zoom;cs=cell/dpr/zoom;c.width=lw*cell;c.height=lh*cell; // whole dots, so that the grid stays even; never one screen pixel where there is room for two, or it stops being a tube
 offX=Math.round((r.width-sw)/2*dpr)/dpr;offY=Math.round((r.height-sh)/2*dpr)/dpr;c.style.padding=`${offY}px ${r.width-sw-offX}px ${r.height-sh-offY}px ${offX}px`; // a few points at most
 if([zoom,offX,offY,W,H].join()!==was)refit();hs=Math.max(1,Math.round(1.5*z*dpr))/dpr/zoom;hw=Math.ceil(W/hs);hh=Math.ceil(H/hs);hc.width=hw;hc.height=hh;
 if(!born){b.x=W*.5;b.y=H-M-R;for(const p of P){p.x=M+p.hx*(W-2*M);p.y=M+p.hy*(H-2*M)}born=true}
 else if(Math.abs(W-ow)+Math.abs(H-oh)>.5){const L=M+R;b.x=clamp(L+(b.x-L)*(W-2*L)/(ow-2*L),L,W-L);b.y=clamp(L+(b.y-L)*(H-2*L)/(oh-2*L),L,H-L);carry(ow,oh)}} // another shape of screen: the room changes shape, and what is in it keeps its place in it
