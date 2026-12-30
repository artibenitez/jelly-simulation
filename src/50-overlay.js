// ---------- overlay: the lettering, drawn once and read by the picture: the first hint, the points, and the words that open and close a round
const FONT={};'A2,5,7,5,5 B6,5,6,5,6 C3,4,4,4,3 D6,5,5,5,6 E7,4,6,4,7 F7,4,6,4,4 G3,4,5,5,3 H5,5,7,5,5 I7,2,2,2,7 J1,1,1,5,2 K5,5,6,5,5 L4,4,4,4,7 M17,27,21,17,17 N9,13,11,9,9 O2,5,5,5,2 P6,5,6,4,4 Q2,5,5,7,3 R6,5,6,5,5 S3,4,2,1,6 T7,2,2,2,2 U5,5,5,5,7 V5,5,5,5,2 W17,17,21,21,10 X5,5,2,5,5 Y5,5,2,2,2 Z7,1,2,4,7 07,5,5,5,7 12,6,2,2,7 26,1,2,4,7 36,1,2,1,6 45,5,7,1,1 57,4,6,1,6 63,4,7,5,7 77,1,2,2,2 87,5,7,5,7 97,5,7,1,6 .0,0,0,0,2 :0,2,0,2,0 -0,0,7,0,0 +0,2,7,2,0'.split(' ').forEach(s=>FONT[s[0]]=s.slice(1).split(',').map(Number));
const gw=c=>c==='M'||c==='W'?5:c==='N'?4:3,wide=(s,z)=>[...s].reduce((a,c)=>a+gw(c)+1,-1)*z,dot=(x,y,w=1,h=1)=>hx.fillRect(Math.round(x),Math.round(y),w,h);
function type(s,x,y,z=1){for(const ch of s){(FONT[ch]||[]).forEach((r,j)=>{const w=gw(ch);for(let i=0;i<w;i++)if(r>>(w-1-i)&1)dot(x+i*z,y+j*z,z,z)});x+=(gw(ch)+1)*z}}
const ink=(ch,a)=>hx.fillStyle=`rgba(${ch==='w'?'255,0,0':ch==='o'?'0,255,0':'0,0,255'},${a})`;
let hintOn=1;
// blue: what hangs in the room (points; the opening where there is only WebGL). red: what is on the glass (the opening, the words of a round)
let written='';
const SAY={intro:['SIMULATION','INITIATED'],last:['SIMULATION','TERMINATED']}; // change them here; two lines, up to about eleven letters each
const saying=()=>gpu?SAY[ROUND.phase]:null,sayZ=()=>Math.max(2,Math.floor(Math.min((hw-8)/43,hh*.022))),sayY=()=>hw>hh*1.2?.21:ROUND.phase==='last'?.25:.34; // clear of the clock
// typed in half a second, still for most of one, and folded away before the phase ends
// the opening, on the glass too: the name, over the garden. The three things a hand can do are said where the marble is, on 3, 2, 1 (47-share.js); in the older engine, which has only the marble, under the name. It unfolds, does not dim the garden (typed: 3 says so to 70-webgpu.js), and goes as the light comes
const NAME='THE KOI GAUNTLET',HANDS='GRAB  SPIN  FLICK',opening=()=>hintOn>.02&&scoreOn<=.02&&(!gpu||inGarden()),openY=()=>hw>hh*1.2?.24:.27,nameZ=()=>Math.max(1,Math.floor(Math.min(hw*.80/wide(NAME,1),hh*.030)));
function words(){const s=saying();if(!s){if(!gpu||!opening())return null;const k=clamp(hintOn*1.15-.1,0,1),z=nameZ();return{typed:3,open:k*k*(3-2*k),box:[wide(NAME,z)/hw/2,wide(HANDS,Math.max(1,z-1))/hw/2,openY()],half:z*4.2/hh}}const a=ROUND.age,end=ROUND.phase==='intro'?INTRO:LAST_CALL,z=sayZ(),k=clamp((end-a)/.24,0,1);return{typed:clamp(a/.24,0,1)+clamp((a-.24)/.22,0,1),open:k*k*(3-2*k),box:[...s.map(l=>wide(l,z)/hw/2),sayY()],half:z*3.7/hh}}
// 3, 2, 1: each is born small at the far end, comes up to you, stands a moment, and goes past your head. n and how solid as one number; how deep it hangs
// how big one of its blocks is, 3 by 5 to a figure, and where the word of the lesson goes (47-share.js): into the dark between the foot of the figure as it stands and the marble where it lies, clear of both. y: its middle, h: its height, in points of the world. Where there is no room for a word, the figure is smaller; without a word it is as large as the room allows
const FOOT=2.5*EYE/(EYE+90),teaches=()=>!played&&!ROOM.wheel;
function lesson(){const m=project([W/2,H-M-R,REST]),h=clamp(H*.036*zoom,18,30)/zoom,gap=11/zoom,top=m.y-R*m.s-gap,c=Math.min(W*.215,H*.115,(top-h-gap-H/2)/FOOT);return{c,h,y:(H/2+c*FOOT+gap+top)/2}}
const figureSize=()=>teaches()?lesson().c:Math.min(W*.215,H*.115);
function countdown(){if(ROUND.phase!=='count'||!gpu)return[0,0];const k=clamp(ROUND.age%FIGURE/FIGURE,0,1),up=clamp(k/.55,0,1),go=clamp((k-.74)/.26,0,1),a=clamp(k/.10,0,1)*(1-go*go)*(1-hintOn);return[figure()+.98*a,calm?110:90+(BACK*.8-90)*(1-up)**3-400*go*go]}
// the clock on the back wall: the figures, how bright, and the alarm, two flashes a second from 5.00 down (one, and softer, for those who asked for less motion). On a wide screen the 3, 2, 1 would stand on it, so there it steps back until the 1 has gone by
function wallClock(){const p=ROUND.phase,n=Math.round(+clockText()*100),l=ROUND.left;if(p==='off'||!gpu)return{n:0,light:0,alarm:0};if(p==='intro')return{n,light:.42*clamp(ROUND.age/.4,0,1)*(1-hintOn),alarm:0};
 if(p==='over')return{n,light:0,alarm:0};if(p==='count')return{n,light:.42*(hw>hh*1.2?clamp(Math.max(1-ROUND.age/.2,(ROUND.age-COUNT+.26)/.26),0,1):1),alarm:0};if(p==='last')return{n,light:.85,alarm:.5};if(l>5)return{n,light:.42,alarm:0};
 const f=(.5+.5*Math.cos(6.28318*(5-l)*(calm?1:2)))**1.4,a=calm?.4+.25*f:.14+.86*f;return{n,light:.42+.63*a,alarm:a}}
function overlay(){const say=saying(),key=[hw,hh,hintOn>.02&&scoreOn<=.02?hintOn.toFixed(2):'',scoreOn>.02?board():'',say?say+ROUND.phase:''].join('|');if(key===written&&gpu)return;written=key;hx.globalCompositeOperation='source-over';hx.fillStyle='#000';hx.fillRect(0,0,hw,hh);hx.globalCompositeOperation='lighter';
 if(opening()&&!say){const z=nameZ(),y=Math.max(1,z-1),m=hh*openY(),c=gpu?'w':'b',d=gpu?z*4.2:z*5.5;ink(c,gpu?1:hintOn);type(NAME,Math.round((hw-wide(NAME,z))/2),Math.round(m-d-z*2.5),z);if(!gpu){ink(c,hintOn*.8);type(HANDS,Math.round((hw-wide(HANDS,y))/2),Math.round(m+d-y*2.5),y)}}
 // the points, for the hologram to read; the picture hangs them in the fluid
 if(scoreOn>.02){const s=board(),z=HOLO.z=Math.max(2,Math.floor(Math.min((hw-4)/(s.length*4),hh/7)));ink('b',1);type(s,Math.round((hw-wide(s,z))/2),Math.round(hh/2-z*2.5),z)}
 if(say){const z=sayZ();ink('w',1);say.forEach((l,i)=>type(l,Math.round((hw-wide(l,z))/2),Math.round(hh*sayY()+(i?1:-1)*z*3.7-z*2.5),z))}
}
