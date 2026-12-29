// ---------- sizes: a fine CRT grid (about one dot per point), a slightly larger grid for lettering, and a scene scale that adapts
let lw=1,lh=1,dpr=1,cs=1,cell=1,hs=1.5,hw=1,hh=1,sscale=.84;const hc=document.createElement('canvas'),hx=hc.getContext('2d');
function size(){const r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;const ow=W,oh=H;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,3);
 const z=clamp(Math.sqrt(W*H)/546,1,1.6);cell=Math.max(1,Math.round(z*dpr));cs=cell/dpr;lw=Math.ceil(W/cs);lh=Math.ceil(H/cs);c.width=lw*cell;c.height=lh*cell;hs=Math.max(1,Math.round(1.5*z*dpr))/dpr;hw=Math.ceil(W/hs);hh=Math.ceil(H/hs);hc.width=hw;hc.height=hh;R=clamp(Math.min(W,H)*.098,29,58);
 if(!born){b.x=W*.5;b.y=H-M-R;for(const p of P){p.x=M+p.hx*(W-2*M);p.y=M+p.hy*(H-2*M)}born=true}else{b.x*=W/ow;b.y*=H/oh}}
