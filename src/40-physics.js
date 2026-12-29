// ---------- physics
// what is at depth z looks smaller and nearer the middle: sc() is that scale, seen() where a point appears
const sc=z=>EYE/(EYE+z),seen=()=>{const s=sc(b.z);return{x:W/2+(b.x-W/2)*s,y:H/2+(b.y-H/2)*s,r:R*s}};
// letting go is a throw: finger speed and then some; let go standing still and it slams straight down into the jelly
function letGo([x,y]){const s=Math.hypot(x,y),g=s>60?Math.min(5000,s*1.7+350)/s:0;b.vx=x*g;b.vy=y*g;b.vz=Math.max(b.vz,0)+420+Math.min(900,s*.4);if(!g){const a=Math.random()*6.28;b.vx=Math.cos(a)*260;b.vy=-380}}
function step(h,k){// fingers touch the glass; they act at the marble's own depth
 const un=1/sc(b.z);for(const f of fing.values()){const X=f.px+(f.tx-f.px)*k,Y=f.py+(f.ty-f.py)*k;f.x=W/2+(X-W/2)*un;f.y=H/2+(Y-H/2)*un}
 // depth. Held: the longer the hold, the further it comes out of the jelly, up to OUT. Let go above the surface and it falls back in.
 const held=holder!==null&&fing.has(holder),was=b.z;
 if(held){b.lift=Math.min(1,b.lift+h/1.5);const e=b.lift*b.lift*(3-2*b.lift),to=REST+(OUT-REST)*e;b.vz+=((to-b.z)*90-b.vz*17)*h}
 else{b.lift=0;if(b.z<0)b.vz+=2600*h;else{const calmly=1/(1+Math.hypot(b.vx,b.vy)/260);b.vz+=((REST-b.z)*(1+1.6*calmly)-b.vz*(.35+2*calmly))*h}}
 b.z+=b.vz*h;if(was<0&&b.z>=0&&!held)hit('zf',b.vz,0,0);else if(!held&&b.z<0&&was>=0){b.z=0;b.vz=Math.abs(b.vz)*.7}if(was>=0&&b.z<0&&held)hit('zo',190,0,0);
 if(b.z>BACK-R){const v=b.vz;b.z=BACK-R;b.vz=-Math.abs(v)*.8;hit('zb',v,0,0)}
 if(holder!==null&&fing.has(holder)){const f=fing.get(holder);b.vx+=((f.x+f.ox-b.x)*1500-b.vx*56)*h;b.vy+=((f.y+f.oy-b.y)*1500-b.vy*56)*h}else{b.vy+=(b.z<0?0:150)*h} // heavier than the jelly: it sinks slowly and lies on the bottom
 // the hand also pulls: jelly between finger and marble drags it along
 if(!held)for(const f of fing.values()){const dx=b.x-f.x,dy=b.y-f.y,d=Math.hypot(dx,dy),g=(R+F)*2.3;if(d<g&&d>R*.5){const k=(1-d/g)*(1-d/g),sp=Math.hypot(f.vx,f.vy);if(sp>20){const m=Math.min(1,k*26*h);b.vx+=(f.vx-b.vx)*m;b.vy+=(f.vy-b.vy)*m}}}

 const sp=Math.hypot(b.vx,b.vy),dr=Math.exp(-(b.z<0?.12:.16+34/(sp+70)+sp*.00005)*h);b.vx*=dr;b.vy*=dr;if(sp>5200){b.vx*=5200/sp;b.vy*=5200/sp}b.x+=b.vx*h;b.y+=b.vy*h;
 for(const[id,f]of fing){if(id===holder)continue;let dx=b.x-f.x,dy=b.y-f.y,d=Math.hypot(dx,dy);if(d<R+F){if(d<.01){dx=0;dy=-1;d=1}const nx=dx/d,ny=dy/d,rv=(b.vx-f.vx)*nx+(b.vy-f.vy)*ny;b.x=f.x+nx*(R+F);b.y=f.y+ny*(R+F);if(rv<0){b.vx-=1.72*rv*nx;b.vy-=1.72*rv*ny;hit('stick',-rv,-nx,-ny)}}}
 const e=.93,x0=M+R,x1=W-M-R,y0=M+R,y1=H-M-R;
 if(b.x<x0){b.x=x0;if(b.vx<0){hit('wl',-b.vx,-1,0);b.vx*=-e}}else if(b.x>x1){b.x=x1;if(b.vx>0){hit('wr',b.vx,1,0);b.vx*=-e}}
 if(b.y<y0){b.y=y0;if(b.vy<0){hit('wt',-b.vy,0,-1);b.vy*=-e}}else if(b.y>y1){b.y=y1;if(b.vy>55){hit('wb',b.vy,0,1);b.vy*=-e}else b.vy=0;b.vx*=Math.exp(-(b.vy===0?1.4:.1)*h)}
 b.sv+=(-b.s*1100-b.sv*19)*h;b.s=clamp(b.s+b.sv*h,-.2,.13);
 // the marble turns as it travels
 const wx=-b.vy/R*.42+.10,wy=b.vx/R*.42+.16,[a,x,y,z]=q,hh=h/2;q=[a-(x*wx+y*wy)*hh,x+(a*wx-z*wy)*hh,y+(a*wy+z*wx)*hh,z+(x*wy-y*wx)*hh];const l=Math.hypot(...q);q=q.map(v=>v/l)}
function jelly(h){if(!gpu)for(let i=0;i<P.length;i++){const p=P[i],mote=i<NM;if(!mote&&p.l<=0)continue;
  const push=(px,py,vx,vy,r,s)=>{const dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);if(d<r){const z=(1-d/r)**2*s;p.vx+=vx*z*h;p.vy+=vy*z*h;if(d<R*1.04&&r>R*2){p.vx+=dx/(d+1)*900*h;p.vy+=dy/(d+1)*900*h}}};
  push(seen().x,seen().y,b.vx,b.vy,R*3,8);for(const f of fing.values())push(f.x,f.y,f.vx,f.vy,F*4,5);
  if(mote){const hx=M+p.hx*(W-2*M)+Math.sin(t*.3+p.k*40)*14,hy=M+p.hy*(H-2*M)+Math.cos(t*.23+p.k*70)*18;p.vx+=(hx-p.x)*5*h;p.vy+=(hy-p.y)*5*h}else p.l-=h;
  const d=Math.exp(-(mote?2:3)*h);p.vx*=d;p.vy*=d;p.x=clamp(p.x+p.vx*h,M+3,W-M-3);p.y=clamp(p.y+p.vy*h,M+3,H-M-3)}
 for(const w of wall)for(let s=0;s<3;s++){const z=h/3;for(let i=1;i<N-1;i++)w.w[i]+=((w.d[i-1]+w.d[i+1]-2*w.d[i])*4200-w.d[i]*380-w.w[i]*7)*z;for(let i=1;i<N-1;i++)w.d[i]=clamp(w.d[i]+w.w[i]*z,-22,17)}}

