const $=i=>document.getElementById(i),c=$('c'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),M=12,N=64,F=24;
let gl=null,gpu=null; // one of these draws: WebGPU where the phone has it, WebGL otherwise
const BULGE=.10; // how far the front of the tube bulges: the picture is bent by it (70-webgpu.js, 60-webgl.js) and the finger bent back
const EYE=487; // depth of the viewer, in front of the glass
// game mode: hoops to score through, and a marble with more weight. Without it, the jelly and the marble alone. The box is the same
let game=true;try{const g=localStorage.getItem('marble-game');if(g)game=g==='on'}catch(e){}if(window.__game!==undefined)game=window.__game;
// the world: its shorter side is SIDE, its longer side follows the screen, and its depth is to the shorter side as it has always been, 1.81 to 1. The screen only zooms it (45-size.js): width, height and depth grow together
const SIDE=424,BACK=725,REST=140; // the back wall, and the depth where the marble lies
let W=0,H=0,R=31,born=false,t=0,holder=null,b={x:0,y:0,vx:0,vy:0,s:0,sv:0,a:0,z:REST,vz:0,lift:0},q=[1,0,0,0],fing=new Map(),last={},flash=0,glitch=0,swap=-9,pal=0,seed=1;
const wall=[0,1,2,3].map(()=>({d:new Float32Array(N),w:new Float32Array(N)}));
const PAL=[[[.40,.52,1],[.17,.20,.80]]]; // ultramarine and lavender; one palette, no colour jumps
let colA=[...PAL[0][0]],colB=[...PAL[0][1]];
// the marble's own colour, as a place on the colour circle (OKLCH hue, degrees). BLUE is where it was born and gives exactly the colours of the room
const BLUE=272;let tint=BLUE;try{const s=localStorage.getItem('marble-tint'),x=parseFloat(s);if(x>=0&&x<360)tint=x}catch(e){}
function oklch(L,C,h){const a=Math.cos(h*Math.PI/180),b=Math.sin(h*Math.PI/180),rgb=c=>{const l=(L+.3963377774*a*c+.2158037573*b*c)**3,m=(L-.1055613458*a*c-.0638541728*b*c)**3,s=(L-.0894841775*a*c-1.291485548*b*c)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]};
 let lo=0,hi=C;for(let i=0;i<14;i++){const c=(lo+hi)/2;if(rgb(c).every(x=>x>=0&&x<=1))lo=c;else hi=c}return rgb(lo).map(x=>{x=Math.min(1,Math.max(0,x));return x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055})}
// light and dark of one hue; yellows are drawn lighter, or they would look like olives
function shades(h){if(Math.abs(h-BLUE)<.5)return[[...PAL[0][0]],[...PAL[0][1]]];const y=Math.exp(-((((h-100+540)%360-180)/55)**2));return[oklch(.68+.18*y,.21,h),oklch(.44+.12*y,.20,h)]}
let [marA,marB]=shades(tint);
// motes drifting in the jelly, then sparks thrown off by hits
const NM=300,NS=220,P=[];for(let i=0;i<NM+NS;i++)P.push({x:0,y:0,hx:Math.random(),hy:Math.random(),vx:0,vy:0,l:i<NM?1:0,k:Math.random(),g:Math.random()<.07});
const pbuf=new Float32Array((NM+NS)*4);let ns=0;

