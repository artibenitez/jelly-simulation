// ---------- physics
// letting go is a throw: finger speed and then some, in the plane that faces you; let go standing still and it slams straight down into the jelly
function push3(u,v){const{right:r,up:p}=view();b.vx+=r[0]*u+p[0]*v;b.vy+=r[1]*u+p[1]*v;b.vz+=r[2]*u+p[2]*v;return Math.abs(r[2]*u+p[2]*v)}
function letGo([x,y]){const s=Math.hypot(x,y),g=s>60?Math.min(5000,s*1.7+350)/s:0,z=Math.max(b.vz,0)+420+Math.min(900,s*.4);b.vx=b.vy=b.vz=0;push3(x*g,y*g);
 b.fz=Math.abs(b.vz);b.vz+=z;if(b.z<R&&b.vz<0){if(b.z>0){hit('zg',softly(-b.vz),0,0);b.vz*=-.8}else{b.vz=z;b.fz=0}} // it meets the front glass; from outside, a throw cannot carry it off towards you
 if(!g){const a=Math.random()*6.28;b.vx=Math.cos(a)*260;b.vy=-380}}
Object.assign(b,{fz:0,in:true,out:false}); // fz: speed towards or away from the front that a throw gave it; in: wholly behind the front glass
// while the box turns, a held marble rides along so that it stays under its finger
let rode=null;
function carry(){const V=view(),O=rode;rode=V;if(!O||O===V||holder===null||O.w!==W||O.h!==H)return;const mid=[W/2,H/2,CZ],d=[b.x,b.y,b.z].map((x,i)=>x-O.eye[i]),a=dot3(d,O.fwd),k=a+dot3(mid.map((x,i)=>x-V.eye[i]),V.fwd)-dot3(mid.map((x,i)=>x-O.eye[i]),O.fwd),u=dot3(d,O.right)/a*k,v=dot3(d,O.up)/a*k;[b.x,b.y,b.z]=V.eye.map((x,i)=>x+V.fwd[i]*k+V.right[i]*u+V.up[i]*v)}
// one face of the box. A fresh hit rings and bounces; a held marble pressed against it is silent and still, so nothing buzzes when pinned
let touch=0,touching=0;
function face(i,kind,v,e,nx,ny){const bit=1<<i,was=holder!==null&&touch&bit;touching|=bit;if(was)return 0;hit(kind,kind==='zg'?softly(v):v,nx,ny);return v*e}
function softly(v){return 45+(v-45)*.327} // the front glass answers with half the force of a wall
function step(h,k){// fingers touch the glass; they act on the plane through the marble that faces the viewer. fu,fv: finger on that plane; bu(),bv(): marble
 const V=view(),{eye:E,right:r,up:p,fwd:w}=V,on=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z,bu=()=>on(r,b.x-E[0],b.y-E[1],b.z-E[2]),bv=()=>on(p,b.x-E[0],b.y-E[1],b.z-E[2]);
 const far=on(w,b.x-E[0],b.y-E[1],b.z-E[2]),un=far/V.focal;for(const f of fing.values()){const u=f.u=(f.px+(f.tx-f.px)*k-W/2)*un,v=f.v=(f.py+(f.ty-f.py)*k-H/2)*un;f.x=E[0]+w[0]*far+r[0]*u+p[0]*v;f.y=E[1]+w[1]*far+r[1]*u+p[1]*v;f.z=E[2]+w[2]*far+r[2]*u+p[2]*v}
 // depth. Held: the longer the hold, the further it comes out of the jelly, up to OUT, moving along the line of sight so it stays under the finger. Let go above the surface and it falls back in.
 const held=holder!==null&&fing.has(holder),was=b.z;touching=0;
 if(held){b.fz=0;b.lift=Math.min(1,b.lift+h/1.5);const e=b.lift*b.lift*(3-2*b.lift),to=REST+(OUT-REST)*e*(.4+.6*w[2]),a=((to-b.z)*90/w[2]-on(w,b.vx,b.vy,b.vz)*17)*h;b.vx+=w[0]*a;b.vy+=w[1]*a;b.vz+=w[2]*a}
 else{b.lift=0;if(b.z<0)b.vz+=2600*h;else{const calmly=1/(1+Math.hypot(b.vx,b.vy,b.fz)/260);b.vz+=((REST-b.z)*(1+1.6*calmly)-b.vz*(.35+2*calmly))*h}}
 b.vz=clamp(b.vz,-5200,5200);b.z+=b.vz*h;const ez=held?.35:.8+.13*Math.min(1,b.fz/800);
 if(was<0&&b.z>=0&&!held)hit('zf',b.vz,0,0);else if(!held&&b.z<0&&was>=0){b.z=0;b.vz=Math.abs(b.vz)*.7}
 if(held&&b.z<0&&!b.out){b.out=true;hit('zo',190,0,0)}else if(b.z>12)b.out=false;
 // the front glass is solid from inside once the marble is wholly in, unless a hand is lifting it out
 if(held||b.z>=R)b.in=b.z>=R;else if(b.in){b.z=R;if(b.vz<0)b.vz=face(4,'zg',-b.vz,ez,0,0)}
 if(b.z>BACK-R){b.z=BACK-R;if(b.vz>0)b.vz=-face(5,'zb',b.vz,ez,0,0)}
 if(held){const f=fing.get(holder);push3(((f.u+f.ou-bu())*1500-on(r,b.vx,b.vy,b.vz)*56)*h,((f.v+f.ov-bv())*1500-on(p,b.vx,b.vy,b.vz)*56)*h)}else b.vy+=(b.z<0?0:150)*h; // heavier than the jelly: it sinks slowly and lies on the bottom
 // the hand also pulls: jelly between finger and marble drags it along
 if(!held)for(const f of fing.values()){const d=Math.hypot(bu()-f.u,bv()-f.v),g=(R+F)*2.3;if(d<g&&d>R*.5){const k=(1-d/g)*(1-d/g),sp=Math.hypot(f.vx,f.vy);if(sp>20){const m=Math.min(1,k*26*h);b.fz+=push3((f.vx-on(r,b.vx,b.vy,b.vz))*m,(f.vy-on(p,b.vx,b.vy,b.vz))*m)}}}

 const sp=Math.hypot(b.vx,b.vy,b.fz),dr=Math.exp(-(b.z<0?.12:.16+34/(sp+70)+sp*.00005)*h);b.vx*=dr;b.vy*=dr;b.fz=Math.min(5200,b.fz*dr);if(sp>5200){b.vx*=5200/sp;b.vy*=5200/sp}b.x+=b.vx*h;b.y+=b.vy*h;
 for(const[id,f]of fing){if(id===holder||f.fresh)continue;let du=bu()-f.u,dv=bv()-f.v,d=Math.hypot(du,dv);const old=f.on;f.on=d<R+F;if(f.on){if(d<.01){du=0;dv=-1;d=1}const nu=du/d,nv=dv/d,rv=(on(r,b.vx,b.vy,b.vz)-f.vx)*nu+(on(p,b.vx,b.vy,b.vz)-f.vy)*nv,m=R+F-(d===1&&dv===-1?0:d);
  b.x+=(r[0]*nu+p[0]*nv)*m;b.y+=(r[1]*nu+p[1]*nv)*m;b.z+=(r[2]*nu+p[2]*nv)*m;if(rv<0){b.fz+=push3(-1.72*rv*nu,-1.72*rv*nv);if(!old)hit('stick',-rv,-r[0]*nu-p[0]*nv,-r[1]*nu-p[1]*nv)}}}
 b.z=clamp(b.z,held?OUT*1.6:b.in?R:-1e3,BACK-R);
 // in front of the glass there are no walls on the side you look from, so it can hang under the finger; falling back, this narrows to the opening
 const o=2*Math.max(0,-b.z)/w[2],ox=o*w[0],oy=o*w[1];
 const e=held?.35:.93,x0=M+R-Math.max(0,ox),x1=W-M-R-Math.min(0,ox),y0=M+R-Math.max(0,oy),y1=H-M-R-Math.min(0,oy);
 if(b.x<x0){b.x=x0;if(b.vx<0)b.vx=face(0,'wl',-b.vx,e,-1,0)}else if(b.x>x1){b.x=x1;if(b.vx>0)b.vx=-face(1,'wr',b.vx,e,1,0)}
 if(b.y<y0){b.y=y0;if(b.vy<0)b.vy=face(2,'wt',-b.vy,e,0,-1)}else if(b.y>y1){b.y=y1;if(b.vy>55)b.vy=-face(3,'wb',b.vy,e,0,1);else{b.vy=0;touching|=8}b.vx*=Math.exp(-(b.vy===0?1.4:.1)*h)}
 touch=touching;
 b.sv+=(-b.s*1100-b.sv*19)*h;b.s=clamp(b.s+b.sv*h,-.2,.13);
 // the marble turns as it travels
 const wx=-b.vy/R*.42+.10,wy=b.vx/R*.42+.16,[a,x,y,z]=q,hh=h/2;q=[a-(x*wx+y*wy)*hh,x+(a*wx-z*wy)*hh,y+(a*wy+z*wx)*hh,z+(x*wy-y*wx)*hh];const l=Math.hypot(...q);q=q.map(v=>v/l)}
function jelly(h){if(!gpu)for(let i=0;i<P.length;i++){const p=P[i],mote=i<NM;if(!mote&&p.l<=0)continue;
  const push=(px,py,vx,vy,r,s)=>{const dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);if(d<r){const z=(1-d/r)**2*s;p.vx+=vx*z*h;p.vy+=vy*z*h;if(d<R*1.04&&r>R*2){p.vx+=dx/(d+1)*900*h;p.vy+=dy/(d+1)*900*h}}};
  push(lie().x,lie().y,b.vx,b.vy,R*3,8);for(const f of fing.values())push(f.x,f.y,f.vx,f.vy,F*4,5);
  if(mote){const hx=M+p.hx*(W-2*M)+Math.sin(t*.3+p.k*40)*14,hy=M+p.hy*(H-2*M)+Math.cos(t*.23+p.k*70)*18;p.vx+=(hx-p.x)*5*h;p.vy+=(hy-p.y)*5*h}else p.l-=h;
  const d=Math.exp(-(mote?2:3)*h);p.vx*=d;p.vy*=d;p.x=clamp(p.x+p.vx*h,M+3,W-M-3);p.y=clamp(p.y+p.vy*h,M+3,H-M-3)}
 const ws=Math.max(1,Math.round(h*180)); // the same small step at any refresh rate
 for(const w of wall)for(let s=0;s<ws;s++){const z=h/ws;for(let i=1;i<N-1;i++)w.w[i]+=((w.d[i-1]+w.d[i+1]-2*w.d[i])*4200-w.d[i]*380-w.w[i]*7)*z;for(let i=1;i<N-1;i++)w.d[i]=clamp(w.d[i]+w.w[i]*z,-22,17)}}

