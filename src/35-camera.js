// ---------- camera: a window. The eye stands EYE in front of the middle of the glass and never moves; a point on the glass is a point on the screen
let vw=null;
function view(){return vw&&vw.w===W&&vw.h===H?vw:vw={eye:[W/2,H/2,-EYE],right:[1,0,0],up:[0,1,0],fwd:[0,0,1],focal:EYE,w:W,h:H}}
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// box to screen, and screen to a ray into the box
function project([x,y,z]){const s=EYE/Math.max(1,EYE+z);return{x:W/2+(x-W/2)*s,y:H/2+(y-H/2)*s,s}}
function rayAt(sx,sy){return{o:view().eye,d:[sx-W/2,sy-H/2,EYE]}}
const seen=()=>{const p=project([b.x,b.y,b.z]);return{x:p.x,y:p.y,r:R*p.s}};
