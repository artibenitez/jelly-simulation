// ---------- overlay: only the first hint; nothing else is written on the glass
const FONT={};'A2,5,7,5,5 B6,5,6,5,6 C3,4,4,4,3 D6,5,5,5,6 E7,4,6,4,7 F7,4,6,4,4 G3,4,5,5,3 H5,5,7,5,5 I7,2,2,2,7 J1,1,1,5,2 K5,5,6,5,5 L4,4,4,4,7 M17,27,21,17,17 N9,13,11,9,9 O2,5,5,5,2 P6,5,6,4,4 Q2,5,5,7,3 R6,5,6,5,5 S3,4,2,1,6 T7,2,2,2,2 U5,5,5,5,7 V5,5,5,5,2 W17,17,21,21,10 X5,5,2,5,5 Y5,5,2,2,2 Z7,1,2,4,7 07,5,5,5,7 12,6,2,2,7 26,1,2,4,7 36,1,2,1,6 45,5,7,1,1 57,4,6,1,6 63,4,7,5,7 77,1,2,2,2 87,5,7,5,7 97,5,7,1,6 .0,0,0,0,2 :0,2,0,2,0 -0,0,7,0,0 +0,2,7,2,0'.split(' ').forEach(s=>FONT[s[0]]=s.slice(1).split(',').map(Number));
const gw=c=>c==='M'||c==='W'?5:c==='N'?4:3,wide=(s,z)=>[...s].reduce((a,c)=>a+gw(c)+1,-1)*z,dot=(x,y,w=1,h=1)=>hx.fillRect(Math.round(x),Math.round(y),w,h);
function type(s,x,y,z=1){for(const ch of s){(FONT[ch]||[]).forEach((r,j)=>{const w=gw(ch);for(let i=0;i<w;i++)if(r>>(w-1-i)&1)dot(x+i*z,y+j*z,z,z)});x+=(gw(ch)+1)*z}}
const ink=(ch,a)=>hx.fillStyle=`rgba(${ch==='w'?'255,0,0':ch==='o'?'0,255,0':'0,0,255'},${a})`;
let hintOn=1;
let blank=false;
function overlay(){const quiet=hintOn<=.02&&scoreOn<=.02;if(quiet&&blank&&gpu)return;blank=quiet;hx.globalCompositeOperation='source-over';hx.fillStyle='#000';hx.fillRect(0,0,hw,hh);hx.globalCompositeOperation='lighter';
 const m=seen(),bx=m.x/hs,by=m.y/hs,r=m.r/hs,sp=Math.hypot(b.vx,b.vy);
 if(hintOn>.02&&scoreOn<=.02){const z=Math.max(2,Math.floor(Math.min(hw,hh*.55)/34));ink('b',hintOn);['HOLD','PULL','PUSH'].forEach((s,i)=>type(s,(hw-wide(s,z))/2,hh*.30+i*z*7.5,z))}
 // the points, for the hologram to read; the picture hangs them in the jelly
 if(scoreOn>.02){const s=board(),z=HOLO.z=Math.max(2,Math.floor(Math.min((hw-4)/(s.length*4),hh/7)));ink('b',1);type(s,Math.round((hw-wide(s,z))/2),Math.round(hh/2-z*2.5),z)}
}
