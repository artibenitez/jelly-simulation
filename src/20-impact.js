// ---------- impact: one curve drives everything
const force=v=>clamp((v-45)/2600,0,1)**.62;
const rip=[0,1,2,3].map(()=>({x:0,y:0,a:9,f:0}));let ripN=0;
// left or right in the ears: where the marble appears on the screen. Box unturned: exactly b.x across the width
const panOf=()=>{let x=b.x;if(typeof cam!=='undefined'&&(cam.yaw||cam.pitch)){const a=project([b.x,b.y,b.z]).x;if(isFinite(a))x=W/2+(a-W/2)*(EYE+b.z)/EYE}return clamp(x/W*2-1,-1,1)*.7};
function hit(kind,speed,nx,ny,n3=0){if(speed<45)return;const now=performance.now();if(now-(last[kind]||0)<45)return;last[kind]=now;
 const f=force(speed),z=kind[0]==='z',w=kind[0]==='w'||z,m=lie(),px=m.x+nx*m.r,py=m.y+ny*m.r;if(!z)b.a=Math.atan2(ny,nx);b.sv-=f*(calm?2:8);
 if(w&&!z){const i='lrtb'.indexOf(kind[1]),W1=wall[i],along=i<2?(py-M)/(H-2*M):(px-M)/(W-2*M),L=i<2?H:W;
  for(let n=1;n<N-1;n++){const d=Math.abs(n/(N-1)-along)*L;if(d<R*2.4)W1.w[n]+=f*(calm?90:560)*Math.cos(d/(R*2.4)*1.5708)**2}}
 // the same hit in the room itself: where, and which way the marble struck. In through the glass pushes the jelly inward; out of it draws the jelly after
 let at3={wx:b.x+nx*R,wy:b.y+ny*R,wz:b.z,nz:0,rx:nx,ry:ny};if(kind==='zb'||kind==='zg')at3={...at3,wz:kind==='zb'?BACK:0,nz:kind==='zb'?1:-1};
 else if(z){const{a,s}=gate,n=[0,0,0],w3=[b.x,b.y,b.z];n[a]=kind==='zo'?s:-s;w3[a]=glass(a,s);at3={wx:w3[0],wy:w3[1],wz:w3[2],rx:n[0],ry:n[1],nz:n[2]}}
 else if(kind==='rim')at3={wx:b.x+nx*R,wy:b.y+ny*R,wz:b.z+n3*R,rx:nx,ry:ny,nz:n3};
 else if(kind==='stick'){const V=view(),n=[0,1,2].map(i=>V.right[i]*nx+V.up[i]*ny);at3={wx:b.x+n[0]*R,wy:b.y+n[1]*R,wz:b.z+n[2]*R,rx:n[0],ry:n[1],nz:n[2]}} // a finger's normal is the screen's; walls speak box
 if(gpu)gpu.hits.push({x:px,y:py,f,nx,ny,n:Math.round(f*(w?46:18)),w,...at3});
 const c0=gpu?0:Math.round(f*(w?14:6));for(let i=0;i<c0;i++){const p=P[NM+ns++%NS],a=Math.atan2(-ny,-nx)+(Math.random()-.5)*(z?6.28:2.6),v=(60+Math.random()*520)*f;p.x=px;p.y=py;p.vx=Math.cos(a)*v+b.vx*.15;p.vy=Math.sin(a)*v+b.vy*.15;p.l=.6+Math.random()*.6;p.g=Math.random()<.25}
 if(w){if(!gpu)stir(px,py,0,0,R*1.5,f*.2,f*400,0);Object.assign(rip[ripN++%4],{x:px,y:py,a:0,f:calm?f*.3:f,...at3});}
 sound(kind,f,panOf(),clamp((b.z-REST)/Math.max(1,BACK-R-REST),0,1));if(navigator.vibrate)try{navigator.vibrate(Math.round(6+f*44))}catch(e){}}

