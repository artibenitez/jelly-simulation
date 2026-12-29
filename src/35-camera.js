
// ---------- camera: orbits the middle of the box. Unturned it is the plain old projection: the eye EYE in front of the glass
const cam={yaw:0,pitch:0,vy:0,vp:0,to:null,fit:1},YAW=.95,PITCH=.6,CZ=BACK/2,BACKOFF=5,GROW=.65;
let vw=null,vkey=[];
function view(){const{yaw,pitch}=cam;if(vw&&vkey[0]===yaw&&vkey[1]===pitch&&vkey[2]===W&&vkey[3]===H&&vkey[4]===cam.fit)return vw;vkey=[yaw,pitch,W,H,cam.fit];
 const a=Math.cos(yaw),s=Math.sin(yaw),e=Math.cos(pitch),p=Math.sin(pitch),fwd=[s*e,p,a*e],right=[a,0,-s],up=[-p*s,e,-p*a];
 // turning, the eye steps back while the lens zooms in, so the view flattens instead of leering; q goes 0 (today's lens) to 1
 const hx=W/2-M,hy=H/2-M,X=Math.min(W/2-2,hx*1.05),Y=Math.min(H/2-2,hy*1.05),t=s*s+p*p,q=cam.fit*t/(t+.1),back=BACKOFF*Math.max(1,hx/360,hy/360),D=(EYE+CZ)*(1+back*q),want=EYE*(1+back*q)*(1+GROW*q),need=[];
 // the zoom stops where a corner would leave the screen, and eases into that. n is how much too large, as a share
 for(const i of[-hx,hx])for(const j of[-hy,hy])for(const k of[-CZ,CZ]){const z=D+i*fwd[0]+j*fwd[1]+k*fwd[2];need.push(Math.log(want*Math.abs(i*right[0]+k*right[2])/z/X+1e-9),Math.log(want*Math.abs(i*up[0]+j*up[1]+k*up[2])/z/Y+1e-9))}
 const slack=-Math.log(Math.max(hx/X,hy/Y)),T=slack/5,E=slack*.4,top=Math.max(...need),n=top+T*Math.log(need.reduce((q,v)=>q+Math.exp((v-top)/T),0)),focal=want*Math.exp(n<=-E?0:n>=E?-n:-((n+E)**2)/(4*E));
 return vw={eye:[W/2-fwd[0]*D,H/2-fwd[1]*D,CZ-fwd[2]*D],right,up,fwd,focal,w:W,h:H}}
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// box to screen, and screen to a ray into the box
function project(p){const v=view(),d=[p[0]-v.eye[0],p[1]-v.eye[1],p[2]-v.eye[2]],s=v.focal/Math.max(1,dot3(d,v.fwd));return{x:W/2+dot3(d,v.right)*s,y:H/2+dot3(d,v.up)*s,s}}
function rayAt(sx,sy){const v=view(),x=sx-W/2,y=sy-H/2;return{o:v.eye,d:[0,1,2].map(i=>v.fwd[i]*v.focal+v.right[i]*x+v.up[i]*y)}}
const seen=()=>{const p=project([b.x,b.y,b.z]);return{x:p.x,y:p.y,r:R*p.s}};
// is this screen point on the drawn box? the ray is followed through it; distance to a rounded outline has one lowest point
function onBox(sx,sy){const{o,d}=rayAt(sx,sy);if(d[2]===0)return false;let a=-o[2]/d[2],c=(BACK-o[2])/d[2];if(a>c)[a,c]=[c,a];a=Math.max(a,0);if(c<a)return false;const rim=Math.min(R*.76,60); // the drawn corner radius
 const far=t=>{const x=Math.abs(o[0]+d[0]*t-W/2)-(W/2-M-rim),y=Math.abs(o[1]+d[1]*t-H/2)-(H/2-M-rim);return Math.hypot(Math.max(x,0),Math.max(y,0))+Math.min(Math.max(x,y),0)-rim};
 for(let i=0;i<40;i++){const l=a+(c-a)/3,r=c-(c-a)/3;if(far(l)<far(r))c=r;else a=l}return far((a+c)/2)<=0}
// turning. Free in the middle, softer and softer near the end stops: `loose` is the angle the fingers ask for, `soft` the one they get
const soft=(a,L)=>{const g=L*.18,k=L-g,m=Math.abs(a);return m<=k?a:Math.sign(a)*(k+g*Math.tanh(Math.min((m-k)/g,1.5)))};
const loose=(a,L)=>{const g=L*.18,k=L-g,m=Math.abs(a);return m<=k?a:Math.sign(a)*(k+g*Math.min(1.5,Math.atanh(Math.min(.999,(m-k)/g))))};
function turnBy(dx,dy){cam.to=null;cam.yaw=soft(loose(cam.yaw,YAW)+dx,YAW);cam.pitch=soft(loose(cam.pitch,PITCH)+dy,PITCH)}
const PERPT=1/CZ; // radians per point of finger travel: keeps the middle of the front glass under the fingers
function coast(h,held){if(held)return;
 if(cam.to){const n=Math.ceil(h*480),z=h/n;for(let i=0;i<n;i++){cam.vy+=((cam.to[0]-cam.yaw)*64-cam.vy*16)*z;cam.vp+=((cam.to[1]-cam.pitch)*64-cam.vp*16)*z;cam.yaw+=cam.vy*z;cam.pitch+=cam.vp*z}
  if(Math.abs(cam.vy)+Math.abs(cam.vp)+Math.abs(cam.to[0]-cam.yaw)+Math.abs(cam.to[1]-cam.pitch)<.002){[cam.yaw,cam.pitch]=cam.to;cam.to=null;cam.vy=cam.vp=0}return}
 if(!cam.vy&&!cam.vp)return;const k=calm?14:3.4,q=Math.exp(-k*h),g=(1-q)/k,y=cam.yaw,p=cam.pitch;turnBy(cam.vy*g,cam.vp*g);cam.vy*=q;cam.vp*=q;
 if(Math.abs(cam.vy)<.004||cam.yaw===y)cam.vy=0;if(Math.abs(cam.vp)<.004||cam.pitch===p)cam.vp=0}
